const INITIAL_RUNNING = "initial_delivery_running";
const INITIAL_RETRYABLE = "initial_delivery_retryable";
const MANUAL_ATTENTION = "manual_attention_required";
const INITIAL_DELIVERY_LEASE_MS = 120_000;

const jsonOptions = { contentType: "application/json; charset=utf-8" };

async function claimInitialGuestDelivery(store, key) {
  if (typeof store?.getWithMetadata !== "function") {
    throw new Error("guest_capture_delivery_store_unavailable");
  }

  const existing = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
  const state = existing?.data?.state;
  if (state === MANUAL_ATTENTION) return existing.data;
  if (state === INITIAL_RUNNING && existing.etag) {
    const age = Date.now() - Date.parse(existing.data.updatedAt);
    if (Number.isFinite(age) && age < INITIAL_DELIVERY_LEASE_MS) return null;
    // An expired worker may already have contacted the provider. Keep the
    // claim closed and make the uncertainty visible to the existing manual lane.
    const outcome = { state: MANUAL_ATTENTION, attempts: 1, reason: "initial_delivery_unknown", updatedAt: new Date().toISOString() };
    await finishInitialGuestDelivery(store, key, existing.etag, outcome);
    return outcome;
  }
  if (existing && (state !== INITIAL_RETRYABLE || !existing.etag)) return null;

  const result = await store.set(key, JSON.stringify({ state: INITIAL_RUNNING, updatedAt: new Date().toISOString() }), {
    ...jsonOptions,
    ...(existing ? { onlyIfMatch: existing.etag } : { onlyIfNew: true })
  });
  if (result?.modified === false) return null;
  if (!result?.modified || !result.etag) throw new Error("guest_capture_delivery_claim_unconfirmed");
  return { etag: result.etag };
}

async function finishInitialGuestDelivery(store, key, etag, outcome) {
  // Only the original claim holder can publish its outcome or allow a retry.
  const result = await store.set(key, JSON.stringify(outcome || { state: INITIAL_RETRYABLE }), {
    ...jsonOptions, onlyIfMatch: etag
  });
  if (!result?.modified) throw new Error("guest_capture_delivery_state_conflict");
}

module.exports = { MANUAL_ATTENTION, claimInitialGuestDelivery, finishInitialGuestDelivery };
