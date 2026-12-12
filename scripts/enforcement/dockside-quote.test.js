const test = require("node:test");
const assert = require("node:assert/strict");
const { quote } = require("../booking/dockside-quote");
const trip = { arrive: "2030-06-21", depart: "2030-06-28", guests: "11" };
const event = { httpMethod: "GET", queryStringParameters: trip };

test("price the fixed home with its booking markup and return only the total", async () => {
  const calls = [];
  const result = await quote(event, async (path, body) => {
    calls.push([path, body]);
    if (!body) return { bookingEngineMarkup: 1.09, privateNotes: "private" };
    return { totalPrice: body.markup === 1.09 ? 7393.01 : 6855.54, privateNotes: "private" };
  });
  assert.deepEqual(calls, [["/v1/listings/206016", undefined],
    ["/v1/listings/206016/calendar/priceDetails", { startingDate: trip.arrive, endingDate: trip.depart,
      numberOfGuests: 11, version: 2, markup: 1.09 }]]);
  assert.deepEqual(JSON.parse(result.body), { total: 7393.01 });
});

test("invalid trips and writes cannot reach Hostaway", async () => {
  let count = 0;
  const request = async () => { count++; };
  for (const bad of [{guests:"13"}, {guests:"0"}, {guests:"1.1"}, {arrive:"2030-02-30"},
    {depart:trip.arrive}, {arrive:"2020-05-01"}, {markup:"1"}]) {
    assert.equal((await quote({...event,queryStringParameters:{...trip,...bad}}, request)).statusCode,400);
  }
  assert.equal((await quote({...event,httpMethod:"POST"},request)).statusCode,405);
  assert.equal(count,0);
});

test("never publish an unmarked price, invalid total or upstream error", async () => {
  for (const request of [async () => ({totalPrice:6855.54}),
    async () => ({bookingEngineMarkup:1.09,totalPrice:0}), async () => { throw Error("private"); }]) {
    const result = await quote(event, request);
    assert.equal(result.statusCode,503);
    assert.deepEqual(JSON.parse(result.body),{});
  }
});

test("warm calls reuse only the markup and back off on a rate limit", async t => {
  const { handler: run } = require("../booking/dockside-quote");
  const store = memoryBudget();
  const handler = event => run(event, store);
  const previous = process.env.HOSTAWAY_ACCESS_TOKEN;
  process.env.HOSTAWAY_ACCESS_TOKEN = "test-only";
  t.after(() => {
    if (previous === undefined) delete process.env.HOSTAWAY_ACCESS_TOKEN;
    else process.env.HOSTAWAY_ACCESS_TOKEN = previous;
  });
  let now = Date.now(), reads = 0, prices = 0;
  t.mock.method(Date, "now", () => now);
  t.mock.method(global, "fetch", async (url, init) => {
    if (init.method === "GET") return Response.json({ result:{ bookingEngineMarkup: ++reads === 1 ? 1.09 : 1.12 } });
    prices++;
    if (prices === 4) return new Response(null,{ status:429, headers:{"retry-after":"30"} });
    return Response.json({ result:{ totalPrice: JSON.parse(init.body).markup * 1000 } });
  });
  const burst = await Promise.all([handler(event),
    handler({...event,queryStringParameters:{...trip,guests:"10"}}),
    ...Array.from({length:28}, () => handler(event))]);
  assert.equal(burst.filter(r => r.statusCode === 200).length,2);
  assert.equal(burst[1].statusCode,200);
  assert.equal(reads,1);
  assert.equal(prices,2);
  now += 60001;
  assert.equal(JSON.parse((await handler(event)).body).total,1120);
  now += 1000;
  assert.equal((await handler(event)).statusCode,503);
  now += 15000;
  assert.equal((await handler(event)).statusCode,503);
  assert.equal(prices,4);
  now += 16000;
  for (let i=0; i<12; i++) assert.equal((await handler(event)).statusCode,200);
  assert.equal((await handler(event)).statusCode,503);
  now += 10001;
  assert.equal((await handler(event)).statusCode,200);
});

test("no alternate function URL bypasses the quote route limit", async () => {
  const { default: run, config } = await import("../../netlify/functions/dockside-quote.mjs");
  assert.deepEqual(config.rateLimit, {windowLimit:12, windowSize:60, aggregateBy:["ip","domain"]});
  const response = await run(new Request("https://example.com/.netlify/functions/dockside-quote"));
  assert.equal(response.status,404);
});

function memoryBudget() {
  let record = null, version = 0;
  return {
    async getWithMetadata() { return structuredClone(record); },
    async setJSON(key, data, options) {
      if (record ? options.onlyIfMatch !== record.etag : !options.onlyIfNew) return { modified: false };
      record = { data, etag: String(++version) };
      return { modified: true };
    }
  };
}

test("concurrent instances share the same traffic window and throttle pause", async () => {
  const { changeBudget } = require("../booking/dockside-quote");
  const store = memoryBudget();
  const now = 20000;
  for (let i=0; i<19; i++) assert.equal(await changeBudget(store,now),true);
  const burst = await Promise.all(Array.from({length:25}, () => changeBudget(store,now)));
  assert.equal(burst.filter(Boolean).length,1);
  assert.equal(await changeBudget(store,now+14999),false);
  assert.equal(await changeBudget(store,now+15000),true);
  await changeBudget(store,now+15000,now+60000);
  assert.equal(await changeBudget(store,now+59000),false);
  assert.equal(await changeBudget(store,now+60000),true);
});
