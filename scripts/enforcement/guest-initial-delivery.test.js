const test = require("node:test");
const assert = require("node:assert/strict");
const { handleGuestEmailCapture, CAPTURE_STATES } = require("../../netlify/functions/guest-email-capture");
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
