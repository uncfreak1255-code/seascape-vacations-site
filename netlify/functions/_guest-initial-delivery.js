const INITIAL_RUNNING = "initial_delivery_running";
const INITIAL_RETRYABLE = "initial_delivery_retryable";

const jsonOptions = { contentType: "application/json; charset=utf-8" };

async function claimInitialGuestDelivery(store, key) {
  if (typeof store?.getWithMetadata !== "function") {
    throw new Error("guest_capture_delivery_store_unavailable");
  }

  const existing = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
  if (existing && (existing.data?.state !== INITIAL_RETRYABLE || !existing.etag)) return null;

  const result = await store.set(key, JSON.stringify({ state: INITIAL_RUNNING }), {
    ...jsonOptions,
    ...(existing ? { onlyIfMatch: existing.etag } : { onlyIfNew: true })
  });
  if (result?.modified === false) return null;
  if (!result?.modified || !result.etag) throw new Error("guest_capture_delivery_claim_unconfirmed");
  return result.etag;
}

async function finishInitialGuestDelivery(store, key, etag, outcome) {
  // Only the original claim holder can publish its outcome or allow a retry.
  const result = await store.set(key, JSON.stringify(outcome || { state: INITIAL_RETRYABLE }), {
    ...jsonOptions, onlyIfMatch: etag
  });
  if (!result?.modified) throw new Error("guest_capture_delivery_state_conflict");
}

module.exports = { claimInitialGuestDelivery, finishInitialGuestDelivery };
