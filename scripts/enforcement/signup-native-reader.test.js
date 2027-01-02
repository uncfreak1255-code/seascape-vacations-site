const test = require("node:test");
const assert = require("node:assert/strict");

const url = "https://example.test/.netlify/functions/guest-email-capture-metrics";

test("netlify/functions/guest-email-capture-metrics.mjs authenticates before using native strong reads", async t => {
  const credential = "synthetic-reader-test";
  const original = globalThis.netlifyBlobsContext;
  const previous = process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN;
  t.after(() => {
    if (original === undefined) delete globalThis.netlifyBlobsContext;
    else globalThis.netlifyBlobsContext = original;
    if (previous === undefined) delete process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN;
    else process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN = previous;
  });
  process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN = credential;
  assert.equal(typeof (await import("../../netlify/functions/guest-email-capture-metrics.mjs")).default, "function");
  const handler = (await import("../../netlify/functions/guest-email-capture-metrics.mjs")).default;
  const calls = [];
  t.mock.method(console, "warn", () => {});
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async address => {
    const target = new URL(address);
    calls.push(target);
    return Response.json(target.pathname.includes("rejections")
      ? { total: 2 } : { totalCaptures: 1, receipts: [{ submissionId: "synthetic" }] });
  });
  const context = strong => Buffer.from(JSON.stringify({
    siteID: "test-site", token: "synthetic", edgeURL: "https://cached.example.test",
    ...(strong ? { uncachedEdgeURL: "https://strong.example.test" } : {})
  })).toString("base64");
  globalThis.netlifyBlobsContext = context(true);
  assert.equal((await handler(new Request(url))).status, 401);
  assert.equal((await handler(new Request(url, { method: "POST" }))).status, 405);
  assert.equal(calls.length, 0);
  const headers = { Authorization: "Bearer " + credential };
  for (const request of [new Request(url, { headers }), new Request(url + "?token=" + credential)]) {
    const start = calls.length;
    const response = await handler(request);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.totalCaptures, 1);
    assert.equal(body.receipts[0].submissionId, "synthetic");
    const reads = calls.slice(start).filter(u => !u.pathname.includes("rejections"));
    assert.deepEqual(reads.map(u => u.hostname), ["strong.example.test"]);
  }
  globalThis.netlifyBlobsContext = context(false);
  const failed = await handler(new Request(url, { headers }));
  assert.equal(failed.status, 502);
  assert.equal((await failed.json()).reason, "consistency_unavailable");
});
