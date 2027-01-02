const test = require("node:test");
const assert = require("node:assert/strict");
const { handleGuestEmailCapture, CAPTURE_STATES } = require("../../netlify/functions/guest-email-capture");
const fc = require("fast-check");
const { GUEST_EMAIL_CAPTURE_METRICS_KEY } = require("../../netlify/functions/_guest-email-capture-metrics");
const { configureTestMailchimp } = require("./fixtures/guest-capture-env");
const { createMemoryStore } = require("./fixtures/guest-capture-store");
const { handleGuestCaptureRetries } = require("../../netlify/functions/guest-email-capture-retry");

function guestSubmission(id = "guest") {
  return {
    httpMethod: "POST",
    headers: { origin: "https://seascape-vacations.com" },
    body: JSON.stringify({
      name: "Synthetic Guest",
      email: id + "@example.com",
      pagePath: "/",
      placement: "popup",
      submissionId: "synthetic-signup-" + id,
      createdAt: "2026-05-12T12:00:00.000Z"
    })
  };
}

const success = { ok: true, status: 204 };
const limited = { ok: false, status: 429 };

function capture(t, tagResponse) {
  t.after(configureTestMailchimp());
  const store = createMemoryStore();
  const provider = async url => url.endsWith("/tags") ? tagResponse() : success;
  return {
    store,
    submit: () => handleGuestEmailCapture(guestSubmission(), null, store, provider),
    tick: () => handleGuestCaptureRetries({}, null, store, provider)
  };
}

for (const [failure, respond] of Object.entries({
  "lost response": () => { throw new Error("socket closed after acceptance"); },
  "truncated success": () => ({ ok: true, status: 200, text: async () => "{" }),
  "server error": () => ({ ok: false, status: 500 }),
  "gateway timeout": () => ({ ok: false, status: 504 })
})) {
  for (const queued of [false, true]) {
    test(`${queued ? "scheduled" : "initial"} tag delivery stops after ${failure}`, async t => {
      let accepted = 0;
      let rateLimited = queued;
      const { submit, tick } = capture(t, () => {
        if (rateLimited) {
          rateLimited = false;
          return limited;
        }
        accepted++;
        return respond();
      });
      const first = await submit();
      await Promise.all([tick(), tick()]);
      await tick();
      const replay = await submit();
      assert.equal(accepted, 1);
      assert.equal(first.statusCode, queued ? 202 : 503);
      assert.equal(replay.statusCode, 503);
      assert.equal(JSON.parse(replay.body).captureState, CAPTURE_STATES.MANUAL_ATTENTION);
    });
  }
}

test("blocked first batch cannot starve a later signup or exceed ten reads per tick", async t => {
  let now = 0;
  t.mock.method(Date, "now", () => now);
  let calls = 0;
  const { store, submit, tick } = capture(t, () => ++calls === 1 ? limited : success);
  for (let i = 0; i < 10; i++) {
    await store.set("guest_capture_state_v1/retry/000" + i + ".json", "{}");
  }
  assert.equal((await submit()).statusCode, 202);
  const read = t.mock.method(store, "getWithMetadata");
  for (let i = 0; i < 4; i++) {
    read.mock.resetCalls();
    await tick();
    assert.ok(read.mock.callCount() <= 10);
    now += 15 * 60 * 1000;
  }
  assert.equal(calls, 2);
  assert.equal((await submit()).statusCode, 200);
});

test("a legacy queued failure without evidence of rejection requires reconciliation", async t => {
  let calls = 0;
  const { store, submit, tick } = capture(t, () => ++calls === 1 ? limited : success);
  await submit();
  const [key] = [...store.values.keys()].filter(k => k.includes("/retry/"));
  const record = JSON.parse(store.values.get(key));
  delete record.tagRejectionStatus;
  await store.set(key, JSON.stringify(record));
  await tick();
  assert.equal(calls, 1);
  assert.equal(JSON.parse((await submit()).body).captureState, CAPTURE_STATES.MANUAL_ATTENTION);
});

test("a failed manual outcome write leaves the original claim closed", async t => {
  let calls = 0;
  const { store, submit, tick } = capture(t, () => {
    calls++;
    throw new Error("lost response");
  });
  const write = store.set.bind(store);
  store.set = async (key, value, options) => {
    if (JSON.parse(value).state === CAPTURE_STATES.MANUAL_ATTENTION) throw new Error("write failed");
    return write(key, value, options);
  };
  assert.equal((await submit()).statusCode, 503);
  await tick();
  assert.equal((await submit()).statusCode, 503);
  assert.equal(calls, 1);
});

test("independent signups survive overlapping duplicates and worker ticks", async t => {
  t.after(configureTestMailchimp());
  const actions = fc.array(fc.constantFrom("a", "b", "tick"), { maxLength: 18 });
  await fc.assert(fc.asyncProperty(actions, async schedule => {
    const store = createMemoryStore();
    const calls = [];
    const provider = async url => {
      calls.push(url);
      return success;
    };
    const run = id => id === "tick"
      ? handleGuestCaptureRetries({}, null, store, provider)
      : handleGuestEmailCapture(guestSubmission(id), null, store, provider);
    await Promise.all(["a", "b", ...schedule].map(run));
    await run("b");
    await run("a");
    assert.equal(calls.length, 6);
    assert.equal(new Set(calls).size, 6);
    assert.equal(JSON.parse(store.values.get(GUEST_EMAIL_CAPTURE_METRICS_KEY)).totalCaptures, 2);
  }), { seed: 1229, numRuns: 100 });
});
