const test = require("node:test");
const assert = require("node:assert/strict");
const { handleGuestEmailCapture, CAPTURE_STATES, buildGuestCaptureQueueId } = require("../../netlify/functions/guest-email-capture");
const { GUEST_EMAIL_CAPTURE_METRICS_KEY } = require("../../netlify/functions/_guest-email-capture-metrics");
const { configureTestMailchimp } = require("./fixtures/guest-capture-env");
const { createMemoryStore } = require("./fixtures/guest-capture-store");

function guestSubmission() {
  return {
    httpMethod: "POST",
    headers: { origin: "https://seascape-vacations.com" },
    body: JSON.stringify({
      name: "Synthetic Guest",
      email: "guest@example.com",
      pagePath: "/",
      placement: "popup",
      submissionId: "synthetic-same-signup",
      createdAt: "2026-05-12T12:00:00.000Z"
    })
  };
}

test("concurrent redelivery sends one initial signup and one provider event", { timeout: 5000 }, async t => {
  t.after(configureTestMailchimp());
  const started = Promise.withResolvers();
  const resume = Promise.withResolvers();
  const calls = [];
  const store = createMemoryStore();
  const submit = () => handleGuestEmailCapture(guestSubmission(), undefined, store, async (url, options) => {
    calls.push([String(url), options.method]);
    if (calls.length === 1) {
      started.resolve();
      await resume.promise;
    }
    return { ok: true, status: 204 };
  });
  const original = submit();
  await started.promise;
  try {
    const overlap = await submit();
    assert.equal(overlap.statusCode, 503);
    assert.equal(calls.length, 1);
  } finally {
    resume.resolve();
  }

  const complete = await original;
  assert.equal(complete.statusCode, 200);
  assert.equal(JSON.parse(complete.body).stored, true);
  assert.equal(JSON.parse((await submit()).body).captureState, CAPTURE_STATES.TAGGED);
  assert.equal(calls.length, 3);
  assert.equal(calls.filter(([url, method]) => method === "POST" && url.endsWith("/events")).length, 1);
});

test("a failure before posting tags or the event can be retried", async t => {
  t.after(configureTestMailchimp());
  t.mock.method(console, "error", () => {});
  const calls = [];
  const store = createMemoryStore();
  const submit = () => handleGuestEmailCapture(guestSubmission(), undefined, store, async (url, options) => {
    calls.push(options.method);
    return calls.length === 1 ? { ok: false, status: 502 } : { ok: true, status: 204 };
  });
  assert.equal((await submit()).statusCode, 502);
  assert.equal((await submit()).statusCode, 200);
  assert.deepEqual(calls, ["PUT", "PUT", "POST", "POST"]);
});

test("a failed outcome write preserves the claim and prevents a second provider event", async t => {
  t.after(configureTestMailchimp());
  t.mock.method(console, "error", () => {});
  const calls = [];
  const store = createMemoryStore();
  const set = store.set.bind(store);
  store.set = (key, value, conditions) => {
    if (key.includes("/tagged/") && conditions.onlyIfMatch) throw new Error("synthetic result write failure");
    return set(key, value, conditions);
  };
  const submit = () => handleGuestEmailCapture(guestSubmission(), undefined, store, async (url, options) => {
    calls.push(options.method);
    return { ok: true, status: 204 };
  });
  assert.equal((await submit()).statusCode, 200);
  assert.equal((await submit()).statusCode, 503);
  assert.deepEqual(calls, ["PUT", "POST", "POST"]);
});

test("an orphaned claim becomes durable manual attention without replaying delivery", async t => {
  t.after(configureTestMailchimp());
  const log = t.mock.method(console, "error", () => {});
  const store = createMemoryStore();
  const queueId = buildGuestCaptureQueueId("guest@example.com", "synthetic-same-signup");
  const key = `guest_capture_state_v1/tagged/${queueId}.json`;
  await store.set(key, JSON.stringify({
    state: "initial_delivery_running",
    updatedAt: new Date(Date.now() - 180_000).toISOString()
  }));
  const transport = t.mock.fn(async () => ({ ok: true, status: 204 }));
  for (let replay = 0; replay < 2; replay += 1) {
    const response = await handleGuestEmailCapture(guestSubmission(), undefined, store, transport);
    assert.equal(response.statusCode, 503);
    const outcome = JSON.parse(response.body);
    assert.equal(outcome.captureState, CAPTURE_STATES.MANUAL_ATTENTION);
    assert.equal(outcome.reason, "initial_delivery_unknown");
    assert.equal(outcome.stored, true);
  }
  assert.equal(transport.mock.callCount(), 0);
  assert.equal(log.mock.callCount(), 1);
  assert.equal(JSON.parse(store.values.get(key)).state, CAPTURE_STATES.MANUAL_ATTENTION);
  const metrics = JSON.parse(store.values.get(GUEST_EMAIL_CAPTURE_METRICS_KEY));
  assert.deepEqual(metrics.receipts[0].mailchimp.warnings, ["initial-delivery-unknown"]);
});

test("an unreadable legacy retry record blocks a new provider attempt", async t => {
  t.after(configureTestMailchimp());
  t.mock.method(console, "error", () => {});
  const store = createMemoryStore();
  const get = store.get.bind(store);
  store.get = async (key) => {
    if (key.includes("/retry/")) throw new Error("retry record unavailable");
    return get(key);
  };
  const transport = t.mock.fn(async () => ({ ok: true, status: 204 }));
  const response = await handleGuestEmailCapture(guestSubmission(), undefined, store, transport);
  assert.equal(response.statusCode, 503);
  assert.equal(JSON.parse(response.body).reason, "delivery_state_unavailable");
  assert.equal(transport.mock.callCount(), 0);
});
