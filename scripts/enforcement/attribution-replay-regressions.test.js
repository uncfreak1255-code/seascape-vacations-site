const test = require("node:test");
const assert = require("node:assert/strict");
const { readOwnerLeadMetrics, OWNER_LEAD_FORM_NAME } = require("../../netlify/functions/_owner-lead-metrics");
const { readGuestEmailCaptureMetrics, GUEST_EMAIL_CAPTURE_METRICS_KEY } = require("../../netlify/functions/_guest-email-capture-metrics");
const { handleSubmissionCreated } = require("../../netlify/functions/submission-created");
const { handleGuestEmailCapture, CAPTURE_STATES, buildGuestCaptureQueueId, GUEST_CAPTURE_STATE_KEY_PREFIX } = require("../../netlify/functions/guest-email-capture");
const { setDomainResolver } = require("../../netlify/functions/_guest-capture-domain-check");
const { memoryStore } = require("./owner-phone-lead-fixture");

test("attribution reads distinguish absent, recoverable and unreadable blobs", async () => {
  for (const read of [readOwnerLeadMetrics, readGuestEmailCaptureMetrics]) {
    assert.equal(await read({ async get() { return null; } }), null);
    const saved = { receipts: [{ submissionId: "existing" }] };
    assert.deepEqual(await read({ async get(_key, options) {
      if (options.type === "json") throw new SyntaxError("json unavailable");
      return JSON.stringify(saved);
    } }), saved);
    await assert.rejects(read({ async get() { throw new Error("read failed"); } }), /read failed/);
    await assert.rejects(read({ async get() { return "{broken"; } }));
  }
});

test("owner metrics read failure never overwrites the stored attribution", async t => {
  t.mock.method(console, "error", () => {});
  let writes = 0;
  const response = await handleSubmissionCreated({ body: JSON.stringify({ payload: {
    id: "new-owner", form_name: OWNER_LEAD_FORM_NAME, data: { event_name: "owner_form_start" }
  } }) }, undefined, {
    async get() { throw new Error("read failed"); },
    async set() { writes += 1; }
  });
  assert.equal(JSON.parse(response.body).stored, false);
  assert.equal(writes, 0);
});

test("guest replay repairs metrics without reposting the Mailchimp event", async t => {
  setDomainResolver({ async resolveMx() { return [{ exchange: "mail.example.test", priority: 10 }]; } });
  t.after(() => setDomainResolver());
  const previous = Object.fromEntries(["MAILCHIMP_API_KEY", "MAILCHIMP_AUDIENCE_ID", "MAILCHIMP_AUDIENCE_IDS", "MAILCHIMP_SERVER_PREFIX"].map(k => [k, process.env[k]]));
  process.env.MAILCHIMP_API_KEY = "synthetic-us6";
  process.env.MAILCHIMP_AUDIENCE_ID = "synthetic-audience";
  delete process.env.MAILCHIMP_AUDIENCE_IDS;
  delete process.env.MAILCHIMP_SERVER_PREFIX;
  t.after(() => { for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  } });
  t.mock.method(console, "error", () => {});
  const store = memoryStore();
  const originalGet = store.getWithMetadata.bind(store);
  let failMetrics = true;
  store.getWithMetadata = async (key, options) => {
    if (key === GUEST_EMAIL_CAPTURE_METRICS_KEY && failMetrics) throw new Error("metrics unavailable");
    return originalGet(key, options);
  };
  const calls = [];
  const transport = async (url, options) => {
    calls.push([String(url), options.method]);
    return { ok: true, status: 204 };
  };
  const event = { httpMethod: "POST", headers: { origin: "https://seascape-vacations.com" }, body: JSON.stringify({
    name: "Synthetic Guest", email: "guest@example.com", pagePath: "/", placement: "popup", createdAt: "2026-05-12T12:00:00.000Z"
  }) };
  const first = await handleGuestEmailCapture(event, undefined, store, transport);
  assert.equal(JSON.parse(first.body).stored, false);
  assert.equal(JSON.parse(first.body).captureState, CAPTURE_STATES.TAGGED);
  assert.equal(store.values.has(GUEST_EMAIL_CAPTURE_METRICS_KEY), false);
  failMetrics = false;
  const replay = await handleGuestEmailCapture(event, undefined, store, transport);
  assert.equal(JSON.parse(replay.body).stored, true);
  assert.equal(calls.length, 3);
  assert.equal(calls.filter(([url]) => url.endsWith("/events")).length, 1);
  const metrics = JSON.parse(store.values.get(GUEST_EMAIL_CAPTURE_METRICS_KEY));
  assert.equal(metrics.totalCaptures, 1);
  assert.equal(metrics.receipts[0].mailchimp.tags.includes("guest-capture"), true);
});

test("expired tagged guest replays do not increment attribution counts", async t => {
  setDomainResolver({ async resolveMx() { return [{ exchange: "mail.example.test", priority: 10 }]; } });
  t.after(() => setDomainResolver());
  const store = memoryStore();
  const email = "guest@example.com";
  const metrics = {
    totalCaptures: 500,
    byPagePath: { "/": 501 },
    byPlacement: { popup: 501 },
    receipts: Array.from({ length: 500 }, (_, index) => ({
      submissionId: `synthetic-new-${index}`,
      createdAt: new Date(Date.UTC(2026, 5, 1, 0, index)).toISOString(),
      pagePath: "/", placement: "popup"
    })),
    updatedAt: "2026-06-02T00:00:00.000Z"
  };
  await store.set(GUEST_EMAIL_CAPTURE_METRICS_KEY, JSON.stringify(metrics));
  let providerCalls = 0;
  const transport = async () => {
    providerCalls += 1;
    throw new Error("Unexpected provider call during tagged replay");
  };
  const expiredReceipts = [
    { submissionId: "synthetic-older", createdAt: "2026-05-12T12:00:00.000Z" },
    { submissionId: "synthetic-cutoff", createdAt: metrics.receipts[0].createdAt },
    { submissionId: "synthetic-z-cutoff", createdAt: metrics.receipts[0].createdAt }
  ];
  for (const { submissionId, createdAt } of expiredReceipts) {
    const stateKey = `${GUEST_CAPTURE_STATE_KEY_PREFIX}/tagged/${buildGuestCaptureQueueId(email, submissionId)}.json`;
    await store.set(stateKey, JSON.stringify({ state: CAPTURE_STATES.TAGGED, tags: ["guest-capture"] }));
    const event = {
      httpMethod: "POST",
      headers: { origin: "https://seascape-vacations.com" },
      body: JSON.stringify({ name: "Synthetic Guest", email, submissionId, pagePath: "/", placement: "popup", createdAt })
    };
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await handleGuestEmailCapture(event, undefined, store, transport);
      assert.equal(response.statusCode, 200);
      assert.equal(JSON.parse(response.body).captureState, CAPTURE_STATES.TAGGED);
    }
  }
  assert.equal(providerCalls, 0);
  assert.deepEqual(await store.get(GUEST_EMAIL_CAPTURE_METRICS_KEY, { type: "json" }), metrics);
});
