const { connectLambda, getStore } = require("@netlify/blobs");
const {
  GUEST_EMAIL_CAPTURE_STORE_NAME,
  getGuestEmailCaptureBlobsConfig
} = require("./_guest-email-capture-metrics");
const {
  CAPTURE_STATES,
  GUEST_CAPTURE_STATE_KEY_PREFIX,
  MAX_TAG_RETRY_ATTEMPTS,
  buildMailchimpConfig,
  requestMailchimpJson
} = require("./guest-email-capture");

const MAX_RETRY_BATCH_SIZE = 10;
const RETRY_RUNNING = "retry_running";
const RETRY_LEASE_MS = 120000;

function resolveRetryStore(event, candidateStore) {
  if (
    candidateStore &&
    typeof candidateStore.get === "function" &&
    typeof candidateStore.set === "function" &&
    typeof candidateStore.delete === "function" &&
    typeof candidateStore.list === "function"
  ) {
    return candidateStore;
  }

  const explicitConfig = getGuestEmailCaptureBlobsConfig();
  if (explicitConfig) return getStore(explicitConfig);

  connectLambda(event);
  return getStore(GUEST_EMAIL_CAPTURE_STORE_NAME);
}

function parseRetryState(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch (_error) {
    return null;
  }
}

async function persistRetryState(store, entry, state) {
  if (!entry.etag) throw new Error("guest_capture_retry_missing_etag");
  const result = await store.set(entry.key, JSON.stringify(state), {
    contentType: "application/json; charset=utf-8", onlyIfMatch: entry.etag
  });
  if (!result || !result.modified || !result.etag) {
    throw new Error("guest_capture_retry_state_conflict");
  }
  return { key: entry.key, etag: result.etag };
}

async function archiveTerminalState(store, key, state) {
  const directory = state.state === CAPTURE_STATES.TAGGED ? "tagged" : "manual";
  const terminalKey = `${GUEST_CAPTURE_STATE_KEY_PREFIX}/${directory}/${state.queueId}.json`;
  await store.set(terminalKey, JSON.stringify(state), {
    contentType: "application/json; charset=utf-8"
  });
  await store.delete(key);
}

async function processGuestCaptureRetryRecord(store, entry, injectedFetch) {
  // The listing etag can be stale. Claim the strongly-read revision before any
  // provider call; missing CAS support is an error, never an unconditional send.
  if (typeof store.getWithMetadata !== "function") throw new Error("guest_capture_retry_missing_cas");
  const record = await store.getWithMetadata(entry.key, { type: "json", consistency: "strong" });
  if (!record) return { state: "skipped", key: entry.key };
  let state = parseRetryState(record.data);
  if (!state) return { state: "skipped", key: entry.key };
  let revision = { key: entry.key, etag: record.etag };
  if ([CAPTURE_STATES.TAGGED, CAPTURE_STATES.MANUAL_ATTENTION].includes(state.state)) {
    await archiveTerminalState(store, entry.key, state);
    return { state: state.state, key: entry.key };
  }
  if (state.state === RETRY_RUNNING) {
    const age = Date.now() - Date.parse(state.updatedAt);
    if (Number.isFinite(age) && age >= 0 && age < RETRY_LEASE_MS) return { state: "skipped", key: entry.key };
    // A worker may have died after the provider accepted. Never replay that
    // ambiguous attempt; retain an explicit manual outcome instead.
    state = { ...state, state: CAPTURE_STATES.MANUAL_ATTENTION, reason: "retry_delivery_unknown", updatedAt: new Date().toISOString() };
    await persistRetryState(store, revision, state);
    await archiveTerminalState(store, entry.key, state);
    return { state: state.state, key: entry.key };
  }
  if (state.state !== CAPTURE_STATES.RETRY_QUEUED) return { state: "skipped", key: entry.key };

  const config = buildMailchimpConfig();
  const attempts = Math.max(0, Number(state.attempts) || 0) + 1;
  const base = { ...state, attempts, maxAttempts: MAX_TAG_RETRY_ATTEMPTS, updatedAt: new Date().toISOString() };
  // Older queue rows did not distinguish a rejected request from a lost reply.
  if (state.tagRejectionStatus !== 429) {
    const manual = { ...state, state: CAPTURE_STATES.MANUAL_ATTENTION, reason: "retry_delivery_unknown", updatedAt: base.updatedAt };
    await persistRetryState(store, revision, manual);
    await archiveTerminalState(store, entry.key, manual);
    console.error("guest_capture_retry_manual_attention", { key: entry.key, reason: manual.reason });
    return { state: manual.state, key: entry.key };
  }
  if (!config || !state.queueId || !state.audienceId || state.audienceId !== config.audienceId ||
      !state.subscriberHash || !Array.isArray(state.tags) || !state.tags.length || attempts > MAX_TAG_RETRY_ATTEMPTS) {
    const next = { ...base, state: CAPTURE_STATES.MANUAL_ATTENTION, reason: "retry_config_invalid" };
    await persistRetryState(store, revision, next);
    await archiveTerminalState(store, entry.key, next);
    return { state: next.state, key: entry.key };
  }
  try {
    revision = await persistRetryState(store, revision, { ...base, state: RETRY_RUNNING });
  } catch (error) {
    if (error.message === "guest_capture_retry_state_conflict") return { state: "skipped", key: entry.key };
    throw error;
  }
  let next;
  try {
    await requestMailchimpJson(config,
      `/lists/${encodeURIComponent(config.audienceId)}/members/${state.subscriberHash}/tags`,
      "POST", { tags: state.tags.map(name => ({ name, status: "active" })) }, injectedFetch);
    next = { ...base, state: CAPTURE_STATES.TAGGED, reason: "tag_retry_succeeded" };
  } catch (error) {
    const ambiguous = error?.status !== 429;
    next = { ...base, state: ambiguous || attempts >= MAX_TAG_RETRY_ATTEMPTS ? CAPTURE_STATES.MANUAL_ATTENTION : CAPTURE_STATES.RETRY_QUEUED,
      reason: ambiguous ? "retry_delivery_unknown" : "mailchimp_tags_sync_failed" };
  }
  // Storage failures must not be caught as provider failures. Commit the outcome
  // in the claimed record first; archive/cleanup can be retried without sending.
  await persistRetryState(store, revision, next);
  if (next.state !== CAPTURE_STATES.RETRY_QUEUED) await archiveTerminalState(store, entry.key, next);
  if (next.state === CAPTURE_STATES.MANUAL_ATTENTION) {
    console.error("guest_capture_retry_manual_attention", { key: entry.key, attempts, reason: next.reason });
  }
  return { state: next.state, key: entry.key };
}

async function handleGuestCaptureRetries(event, _context, injectedStore, injectedFetch) {
  const store = resolveRetryStore(event, injectedStore);
  const listing = await store.list({ prefix: `${GUEST_CAPTURE_STATE_KEY_PREFIX}/retry/` });
  // Rotate bounded batches each scheduled quarter hour so a blocked first
  // batch cannot indefinitely hide later records in a stable listing.
  const blobs = Array.isArray(listing && listing.blobs) ? [...listing.blobs] : [];
  blobs.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const batches = Math.max(1, Math.ceil(blobs.length / MAX_RETRY_BATCH_SIZE));
  const start = (Math.floor(Date.now() / (15 * 60 * 1000)) % batches) * MAX_RETRY_BATCH_SIZE;
  const entries = blobs.slice(start, start + MAX_RETRY_BATCH_SIZE);
  const settled = await Promise.allSettled(
    entries.map((entry) => processGuestCaptureRetryRecord(store, entry, injectedFetch))
  );
  const results = settled
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);
  const failures = settled.filter((result) => result.status === "rejected");

  if (failures.length > 0) {
    console.error("guest_capture_retry_worker_failed", {
      failed: failures.length,
      processed: entries.length
    });
  }

  return {
    statusCode: failures.length > 0 ? 500 : 200,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      processed: entries.length,
      tagged: results.filter((result) => result.state === CAPTURE_STATES.TAGGED).length,
      retryQueued: results.filter((result) => result.state === CAPTURE_STATES.RETRY_QUEUED).length,
      manualAttention: results.filter((result) => result.state === CAPTURE_STATES.MANUAL_ATTENTION).length,
      skipped: results.filter((result) => result.state === "skipped").length,
      failures: failures.length
    })
  };
}

async function handler(event, context) {
  // netlify.toml declares this as a scheduled function, so Netlify does not
  // expose it as a public function route.
  return handleGuestCaptureRetries(event, context);
}

exports.MAX_RETRY_BATCH_SIZE = MAX_RETRY_BATCH_SIZE;
exports.handleGuestCaptureRetries = handleGuestCaptureRetries;
exports.processGuestCaptureRetryRecord = processGuestCaptureRetryRecord;
exports.handler = handler;
