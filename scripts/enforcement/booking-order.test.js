const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compileFunction } = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../src/assets/js/guest.js"), "utf8");

// Execute the actual request and edit handlers. Replace only their environment:
// network replies are deferred, and renders record the state instead of updating the DOM.
function harness(code) {
  function between(start, end) {
    const from = code.indexOf(start);
    const to = code.indexOf(end, from);
    assert.ok(from >= 0 && to > from, `Recheck guest.js boundaries: ${start} to ${end}`);
    return code.slice(from, to);
  }
  return compileFunction(`
    let stayRequest = 0, stayResult = null;
    const trip = {}, pageRoot = { dataset: { propertyPage: "blue-house" } };
    const form = { dataset: { bookingUrl: "fixture" } };
    const arrive = { value: "" }, depart = { value: "" }, badDates = "invalid";
    const clearValidity = () => {};
    const showOpen = () => renderBooking("open");
    ${between("function stayMessage(", "function updateQuestion(")}
    ${between("function datesEdited(", "arrive.addEventListener('input',datesEdited)")}
    return {
      start(day) {
        trip.arrive = "2026-11-0" + day;
        trip.depart = "2026-11-14";
        return requestStayCheck();
      },
      edit: datesEdited,
      cache: () => stayResult?.dates
    };
  `, ["fetch", "renderBooking"]);
}

const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]];
const replies = ["open", "booked", "failed"];

async function explore(create) {
  let count = 0;
  for (const order of orders) for (const edited of [false, true]) {
    for (const a of replies) for (const b of replies) for (const c of replies) {
      const outcomes = [a, b, c];
      const trace = `responses ${outcomes}, finish ${order}, cleared=${edited}`;
      const requests = [];
      const renders = [];
      const app = create(() => {
        const reply = Promise.withResolvers();
        requests.push(reply);
        return reply.promise;
      }, state => renders.push(state));
      const promises = [1, 2, 3].map(day => app.start(day));
      assert.equal(requests.length, 3, trace);
      const expected = ["pending", "pending", "pending"];
      if (edited) {
        app.edit();
        expected.push("invalid");
      }
      let cache;
      for (const id of order) {
        const result = outcomes[id];
        if (result === "failed") requests[id].reject(new Error("offline"));
        else requests[id].resolve({ ok: true, json: () => ({
          ok: true, homes: [{ slug: "blue-house", bookable: result === "open" }]
        }) });
        await promises[id];
        if (!edited && id === 2) {
          expected.push(result);
          if (result !== "failed") cache = "2026-11-03|2026-11-14";
        }
        assert.deepEqual(renders, expected, trace);
        assert.equal(app.cache(), cache, trace);
      }
      count++;
    }
  }
  return count;
}

test("only the current date request may render or populate the cache across 324 schedules", async () => {
  assert.equal(await explore(harness(source)), 324);
});

test("removing either response guard or edit invalidation produces a counterexample", async () => {
  const guard = "if(request!==stayRequest)return null;";
  const edits = source.indexOf("function datesEdited(");
  const invalidate = "stayRequest+=1;";
  for (const [at, token] of [[source.indexOf(guard), guard], [source.lastIndexOf(guard), guard],
    [source.indexOf(invalidate, edits), invalidate]]) {
    assert.ok(at >= 0);
    const broken = source.slice(0, at) + source.slice(at + token.length);
    await assert.rejects(explore(harness(broken)), { code: "ERR_ASSERTION", message: /responses .*finish/ });
  }
});
