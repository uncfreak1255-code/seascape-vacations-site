const test = require("node:test");
const assert = require("node:assert/strict");
const { getStore } = require("@netlify/blobs");

process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN = "synthetic-test-token";
const { handleGuestEmailCaptureMetricsRequest } = require("../../netlify/functions/guest-email-capture-metrics");
const event = { httpMethod: "GET", headers: { authorization: "Bearer synthetic-test-token" } };

test("legacy edge contexts report unavailable strong reads without returning stale data", async t => {
  t.mock.method(console, "error", () => {});
  let requests = 0;
  const store = getStore("synthetic-store", {
    siteID: "synthetic-site",
    token: "synthetic-token",
    edgeURL: "https://example.test",
    async fetch() {
      requests += 1;
      return new Response(JSON.stringify({ totalCaptures: 1, receipts: [] }), { status: 200 });
    }
  });
  const response = await handleGuestEmailCaptureMetricsRequest(event, undefined, store);
  assert.equal(response.statusCode, 502);
  assert.deepEqual(JSON.parse(response.body), {
    error: "guest_capture_metrics_unavailable", reason: "consistency_unavailable"
  });
  assert.equal(requests, 1); // Only the independent rejection counter may be read.
});

test("source errors remain failures and do not expose upstream messages", async t => {
  t.mock.method(console, "error", () => {});
  const store = { async get() { throw new Error("sensitive upstream details"); } };
  const response = await handleGuestEmailCaptureMetricsRequest(event, undefined, store);
  assert.equal(response.statusCode, 502);
  assert.deepEqual(JSON.parse(response.body), {
    error: "guest_capture_metrics_unavailable", reason: "source_unavailable"
  });
});

test("only a stored empty signup record reports zero", async t => {
  t.mock.method(console, "error", () => {});
  const read = metrics => handleGuestEmailCaptureMetricsRequest(event, undefined, {
    async get(key) { return key.includes("rejections") ? null : metrics; }
  });
  for (const record of [null, undefined, { receipts: [] }, { totalCaptures: -1, receipts: [] },
    { totalCaptures: 0, receipts: [{ submissionId: "existing" }] }]) {
    const response = await read(record);
    assert.equal(response.statusCode, 502);
    assert.deepEqual(JSON.parse(response.body), {
      error: "guest_capture_metrics_unavailable", reason: "source_unavailable"
    });
  }
  const empty = await read({ totalCaptures: 0, receipts: [] });
  assert.equal(empty.statusCode, 200);
  assert.equal(JSON.parse(empty.body).totalCaptures, 0);
});

test("a strong-read control returns the stored receipt", async () => {
  const store = { async get(key) {
    return key.includes("rejections") ? null : { totalCaptures: 1, receipts: [{ submissionId: "synthetic" }] };
  } };
  const response = await handleGuestEmailCaptureMetricsRequest(event, undefined, store);
  assert.equal(response.statusCode, 200);
  assert.equal(JSON.parse(response.body).receipts[0].submissionId, "synthetic");
  assert.equal(JSON.parse(response.body).rejections.total, 0);
});

test("a failed rejection read leaves its total unknown and preserves healthy signups", async () => {
  const store = { async get(key) {
    if (key.includes("rejections")) throw new Error("sensitive diagnostic failure");
    return { totalCaptures: 1, receipts: [{ submissionId: "synthetic" }] };
  } };
  const response = await handleGuestEmailCaptureMetricsRequest(event, undefined, store);
  assert.equal(response.statusCode, 200);
  const payload = JSON.parse(response.body);
  assert.equal(payload.receipts[0].submissionId, "synthetic");
  assert.deepEqual(payload.rejections, { readFailed: true, total: null });
  assert.doesNotMatch(response.body, /sensitive diagnostic failure/);
});

test("native SDK context wins on cold and warm requests, while legacy events reconnect per request", async t => {
  for (const key of ["GUEST_EMAIL_CAPTURE_BLOBS_SITE_ID", "NETLIFY_SITE_ID", "GUEST_EMAIL_CAPTURE_BLOBS_TOKEN", "NETLIFY_AUTH_TOKEN"]) {
    process.env[key] = "";
  }
  const previous = globalThis.netlifyBlobsContext;
  t.after(() => {
    if (previous === undefined) delete globalThis.netlifyBlobsContext;
    else globalThis.netlifyBlobsContext = previous;
  });
  t.mock.method(console, "error", () => {});
  const urls = [];
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(String(url));
    return new Response(JSON.stringify({ totalCaptures: 1, receipts: [{ submissionId: "synthetic" }] }), { status: 200 });
  });
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64");
  const lambda = siteID => ({
    ...event,
    headers: { ...event.headers, "x-nf-site-id": siteID },
    blobs: encode({ url: "https://legacy.example.test", token: "synthetic" })
  });
  for (const siteID of ["native-one", "native-two"]) {
    globalThis.netlifyBlobsContext = encode({
      siteID, token: "synthetic", edgeURL: "https://cached.example.test",
      uncachedEdgeURL: "https://strong.example.test"
    });
    const request = siteID === "native-one" ? event : lambda("legacy-other");
    const response = await handleGuestEmailCaptureMetricsRequest(request);
    assert.equal(response.statusCode, 200);
    assert.ok(urls.some(url => url.startsWith("https://strong.example.test/" + siteID + "/")));
  }
  delete globalThis.netlifyBlobsContext;
  for (const siteID of ["legacy-one", "legacy-two"]) {
    const start = urls.length;
    const response = await handleGuestEmailCaptureMetricsRequest(lambda(siteID));
    assert.equal(response.statusCode, 502);
    await new Promise(resolve => setImmediate(resolve));
    assert.ok(urls.slice(start).some(url => url.startsWith("https://legacy.example.test/" + siteID + "/")));
  }
  assert.ok(urls.every(url => !url.includes("legacy-other")));
});
