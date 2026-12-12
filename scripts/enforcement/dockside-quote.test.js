const test = require("node:test");
const assert = require("node:assert/strict");
const { quote } = require("../../netlify/functions/dockside-quote");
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
