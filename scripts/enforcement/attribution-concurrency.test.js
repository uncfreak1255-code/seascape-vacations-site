const test = require("node:test");
const assert = require("node:assert/strict");
const owner = require("../../netlify/functions/_owner-lead-metrics");
const guest = require("../../netlify/functions/_guest-email-capture-metrics");
const { memoryStore } = require("./owner-phone-lead-fixture");

function overlapNextTwoReads(store, key) {
  const read = store.getWithMetadata.bind(store);
  let count = 0, release;
  const bothRead = new Promise(resolve => { release = resolve; });
  store.getWithMetadata = async (requested, options) => {
    const snapshot = await read(requested, options);
    if (requested === key && count < 2) {
      count += 1;
      if (count === 2) release();
      await bothRead;
    }
    return snapshot;
  };
}

for (const kind of ["owner", "guest"]) {
  test(`${kind} attribution preserves concurrent submissions and proof labels`, async () => {
    const key = kind === "owner" ? owner.OWNER_LEAD_METRICS_KEY : guest.GUEST_EMAIL_CAPTURE_METRICS_KEY;
    const update = kind === "owner" ? owner.updateOwnerLeadMetrics : guest.updateGuestEmailCaptureMetrics;
    const merge = kind === "owner" ? owner.mergeOwnerLeadMetrics : guest.mergeGuestEmailCaptureMetrics;
    const relabel = kind === "owner" ? owner.relabelOwnerLeadReceipts : guest.relabelGuestEmailCaptureReceipts;
    const store = memoryStore();
    const receipt = id => ({ submissionId: id, createdAt: "2026-05-12T12:00:00.000Z",
      eventName: "owner_form_submit", sourcePageSlug: "home", pagePath: "/", placement: "popup" });
    const add = id => update(store, existing => ({ metrics: merge(existing, receipt(id)) }));

    overlapNextTwoReads(store, key);
    await Promise.all([add("one"), add("two")]);
    overlapNextTwoReads(store, key);
    await Promise.all([add("three"), update(store, existing => relabel(existing, ["one"], "proof"))]);
    const metrics = JSON.parse(await store.get(key));
    assert.deepEqual(metrics.receipts.map(row => row.submissionId).sort(), ["one", "three", "two"]);
    assert.equal(metrics.receipts.find(row => row.submissionId === "one").proofLabel, "proof");
    assert.equal(kind === "owner" ? metrics.totalSubmissions : metrics.totalCaptures, 3);
  });
}

test("attribution rejects unreadable or unversioned existing records and bounded conflicts", async () => {
  const update = owner.updateOwnerLeadMetrics;
  const mutate = () => ({ metrics: { receipts: [] } });
  for (const record of [{ data: "broken", etag: "v1" }, { data: '{"receipts":[]}' }]) {
    let writes = 0;
    await assert.rejects(update({ async getWithMetadata() { return record; }, async set() { writes++; } }, mutate));
    assert.equal(writes, 0);
  }
  let writes = 0;
  await assert.rejects(update({ async getWithMetadata() { return null; },
    async set(_key, _value, options) { assert.equal(options.onlyIfNew, true); writes++; return { modified: false }; }
  }, mutate), /write_conflict/);
  assert.equal(writes, 8);
});
