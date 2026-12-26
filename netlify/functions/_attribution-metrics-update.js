// Merge against the latest strongly read revision. A failed condition means
// another writer won, so recompute the mutation from that writer's snapshot.
async function updateAttributionMetrics(store, key, mutate) {
  if (typeof store?.getWithMetadata !== "function" || typeof store.set !== "function") {
    throw new Error("attribution_metrics_cas_unavailable");
  }
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const record = await store.getWithMetadata(key, { type: "text", consistency: "strong" });
    let existing = null;
    if (record) {
      if (!record.etag) throw new Error("attribution_metrics_missing_etag");
      existing = typeof record.data === "string" ? JSON.parse(record.data) : record.data;
      if (!existing || Array.isArray(existing) || !Array.isArray(existing.receipts)) {
        throw new Error("invalid_attribution_metrics");
      }
    }
    const result = mutate(existing);
    const write = await store.set(key, JSON.stringify(result.metrics), {
      contentType: "application/json; charset=utf-8",
      ...(record ? { onlyIfMatch: record.etag } : { onlyIfNew: true })
    });
    if (write?.modified === true) return result;
    if (write?.modified !== false) throw new Error("attribution_metrics_write_unconfirmed");
  }
  throw new Error("attribution_metrics_write_conflict");
}

module.exports = { updateAttributionMetrics };
