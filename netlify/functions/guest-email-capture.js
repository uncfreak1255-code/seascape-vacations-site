const crypto = require("crypto");
const { connectLambda, getStore } = require("@netlify/blobs");
const {
  GUEST_EMAIL_CAPTURE_STORE_NAME,
  buildGuestEmailCaptureReceipt,
  buildGuestMailchimpTags,
  buildMailchimpSubscriberHash,
  getGuestEmailCaptureBlobsConfig,
  mergeGuestEmailCaptureMetrics,
  updateGuestEmailCaptureMetrics,
  withMailchimpDelivery,
} = require("./_guest-email-capture-metrics");
const { screenGuestCapture } = require("./_guest-capture-screen");
const { buildMailchimpConfig, requestMailchimpJson, submitToMailchimp } = require("./_guest-capture-mailchimp");
const { MANUAL_ATTENTION, claimInitialGuestDelivery, finishInitialGuestDelivery } = require("./_guest-initial-delivery");

const CAPTURE_STATES = Object.freeze({
  TAGGED: "guest_capture_tag_applied",
  RETRY_QUEUED: "retry_queued",
  MANUAL_ATTENTION,
  VISIBLE_FAILURE: "visible_failure",
  REJECTED: "rejected"
});
const GUEST_CAPTURE_STATE_KEY_PREFIX = "guest_capture_state_v1";
const MAX_TAG_RETRY_ATTEMPTS = 3;

function resolveWritableStore(event, candidateStore) {
  if (candidateStore && typeof candidateStore.get === "function" && typeof candidateStore.set === "function") {
    return candidateStore;
  }

  const explicitConfig = getGuestEmailCaptureBlobsConfig();
  if (explicitConfig) {
    return getStore(explicitConfig);
  }

  connectLambda(event);
  return getStore(GUEST_EMAIL_CAPTURE_STORE_NAME);
}

function parseRequestBody(event) {
  try {
    return JSON.parse(event.body || "{}");
  } catch (_error) {
    return null;
  }
}

function buildGuestCaptureLogContext(payload) {
  return {
    hasPagePath: Boolean(payload && typeof payload.pagePath === "string" && payload.pagePath.trim()),
    hasPlacement: Boolean(payload && typeof payload.placement === "string" && payload.placement.trim()),
    hasSourcePageSlug: Boolean(payload && typeof payload.sourcePageSlug === "string" && payload.sourcePageSlug.trim()),
    hasName: Boolean(payload && typeof payload.name === "string" && payload.name.trim()),
    hasEmail: Boolean(payload && typeof payload.email === "string" && payload.email.trim())
  };
}

function deliveryHasGuestCaptureTag(delivery) {
  const tags = Array.isArray(delivery && delivery.tags) ? delivery.tags : [];
  const warnings = Array.isArray(delivery && delivery.warnings) ? delivery.warnings : [];
  return (
    delivery &&
    delivery.mode === "marketing_api" &&
    tags.includes("guest-capture") &&
    !warnings.includes("mailchimp_tags_sync_failed")
  );
}

function buildGuestCaptureQueueId(email, submissionId) {
  return crypto
    .createHash("sha256")
    .update(`${buildMailchimpSubscriberHash(email)}|${String(submissionId || "")}`)
    .digest("hex");
}

function buildGuestCaptureStateKey(email, submissionId) {
  return `${GUEST_CAPTURE_STATE_KEY_PREFIX}/retry/${buildGuestCaptureQueueId(email, submissionId)}.json`;
}

function buildGuestCaptureManualStateKey(email, submissionId) {
  return `${GUEST_CAPTURE_STATE_KEY_PREFIX}/manual/${buildGuestCaptureQueueId(email, submissionId)}.json`;
}

async function readGuestCaptureState(store, key) {
  if (!store) return null;

  try {
    const value = await store.get(key, { type: "json", consistency: "strong" });
    if (value == null) return null;
    const state = typeof value === "string" ? JSON.parse(value) : value;
    if (typeof state?.state !== "string") throw new Error("invalid_guest_capture_state");
    return state;
  } catch (error) {
    console.error("guest_capture_state_read_failed", {
      key,
      message: error && error.message ? error.message : String(error)
    });
    throw error;
  }
}

async function writeGuestCaptureState(store, key, state) {
  if (!store) {
    throw new Error("guest_capture_state_store_unavailable");
  }

  const result = await store.set(key, JSON.stringify(state), {
    contentType: "application/json; charset=utf-8", onlyIfNew: true
  });
  if (result?.modified === false) throw new Error("guest_capture_state_conflict");
}

function buildGuestCaptureState({ state, payload, receipt, attempts, reason }) {
  const config = buildMailchimpConfig();
  return {
    version: 1,
    state,
    queueId: buildGuestCaptureQueueId(payload.email, receipt.submissionId),
    submissionId: receipt.submissionId,
    subscriberHash: buildMailchimpSubscriberHash(payload.email),
    audienceId: config ? config.audienceId : null,
    tags: buildGuestMailchimpTags(receipt),
    attempts,
    maxAttempts: MAX_TAG_RETRY_ATTEMPTS,
    reason,
    updatedAt: new Date().toISOString()
  };
}

function buildCaptureResponseBody({
  stored,
  tagged,
  captureState,
  retryAttempts,
  receipt,
  deliveryMode,
  reason,
  totalCaptures
}) {
  const body = {
    stored: Boolean(stored),
    tagged: Boolean(tagged),
    captureState,
    pagePath: receipt.pagePath,
    placement: receipt.placement,
    deliveryMode: deliveryMode || null
  };
  if (typeof totalCaptures === "number") {
    body.totalCaptures = totalCaptures;
  }
  if (reason) {
    body.reason = reason;
  }
  if (typeof retryAttempts === "number") {
    body.retryAttempts = retryAttempts;
  }
  return body;
}

async function persistGuestCaptureMetrics(store, receipt, options) {
  try {
    if (!store) throw new Error("guest_capture_metrics_store_unavailable");
    const { metrics: nextMetrics } = await updateGuestEmailCaptureMetrics(store, existingMetrics => ({
      metrics: mergeGuestEmailCaptureMetrics(existingMetrics, receipt, options)
    }));
    return { stored: true, totalCaptures: nextMetrics.totalCaptures };
  } catch (error) {
    console.error("guest_capture_metrics_write_failed", {
      submissionId: receipt.submissionId,
      message: error && error.message ? error.message : String(error)
    });
    return { stored: false, totalCaptures: undefined };
  }
}

async function reportManualAttention(store, receipt, manualState) {
  const manualReceipt = withMailchimpDelivery(receipt, {
    mode: "marketing_api",
    warnings: [manualState.reason || "mailchimp_tags_sync_failed"],
    tags: [],
    eventName: null
  });
  const metrics = await persistGuestCaptureMetrics(store, manualReceipt);
  return {
    statusCode: 503,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(
      buildCaptureResponseBody({
        stored: metrics.stored,
        tagged: false,
        captureState: CAPTURE_STATES.MANUAL_ATTENTION,
        retryAttempts: Number(manualState.attempts) || MAX_TAG_RETRY_ATTEMPTS,
        receipt,
        deliveryMode: "marketing_api",
        reason: manualState.reason || "mailchimp_tags_sync_failed",
        totalCaptures: metrics.totalCaptures
      })
    )
  };
}

function unavailableDeliveryResponse(receipt) {
  return {
    statusCode: 503,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(buildCaptureResponseBody({
      stored: false, tagged: false, captureState: CAPTURE_STATES.VISIBLE_FAILURE,
      receipt, reason: "delivery_state_unavailable"
    }))
  };
}

async function handleGuestEmailCapture(event, _context, injectedStore, injectedFetch) {
  if (event.httpMethod !== "POST") {
    console.warn("guest_capture_method_not_allowed", {
      httpMethod: event && event.httpMethod ? event.httpMethod : "unknown"
    });
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const payload = parseRequestBody(event);
  if (!payload) {
    console.warn("guest_capture_invalid_json", {
      bodyLength: typeof event.body === "string" ? event.body.length : 0
    });
    return {
      statusCode: 400,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ error: "invalid_json" })
    };
  }

  const receipt = buildGuestEmailCaptureReceipt(payload);
  if (!receipt) {
    console.warn("guest_capture_invalid_payload", buildGuestCaptureLogContext(payload));
    return {
      statusCode: 400,
      body: JSON.stringify({ stored: false, reason: "invalid_payload" })
    };
  }

  const rejection = await screenGuestCapture({
    event, payload, receipt, injectedStore, resolveWritableStore,
    logContext: buildGuestCaptureLogContext(payload), rejectedState: CAPTURE_STATES.REJECTED
  });
  if (rejection) return rejection;

  let store = null;
  try {
    store = resolveWritableStore(event, injectedStore);
  } catch (error) {
    console.error("guest_capture_store_unavailable", {
      submissionId: receipt.submissionId,
      message: error && error.message ? error.message : String(error)
    });
  }

  const manualStateKey = buildGuestCaptureManualStateKey(payload.email, receipt.submissionId);
  const stateKey = buildGuestCaptureStateKey(payload.email, receipt.submissionId);
  const taggedKey = `${GUEST_CAPTURE_STATE_KEY_PREFIX}/tagged/${buildGuestCaptureQueueId(payload.email, receipt.submissionId)}.json`;
  const config = buildMailchimpConfig();
  let priorState, manualState, taggedState;
  try {
    priorState = await readGuestCaptureState(store, stateKey);
    manualState = priorState?.state === MANUAL_ATTENTION ? priorState : await readGuestCaptureState(store, manualStateKey);
    taggedState = priorState?.state === CAPTURE_STATES.TAGGED ? priorState : await readGuestCaptureState(store, taggedKey);
  } catch {
    if (config) return unavailableDeliveryResponse(receipt);
  }
  if (taggedState?.state === CAPTURE_STATES.TAGGED) {
    const deliveredReceipt = withMailchimpDelivery(receipt, taggedState.delivery || {
      mode: "marketing_api", tags: taggedState.tags || []
    });
    const metrics = await persistGuestCaptureMetrics(store, deliveredReceipt, { replay: true });
    return {
      statusCode: 200, headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(buildCaptureResponseBody({ stored: metrics.stored, tagged: true,
        captureState: CAPTURE_STATES.TAGGED, receipt, deliveryMode: "marketing_api", totalCaptures: metrics.totalCaptures }))
    };
  }
  const attention = [manualState, taggedState].find((state) => state?.state === MANUAL_ATTENTION);
  if (attention) {
    return reportManualAttention(store, receipt, attention);
  }

  if (priorState && [CAPTURE_STATES.RETRY_QUEUED, "retry_running"].includes(priorState.state)) {
    const queuedReceipt = withMailchimpDelivery(receipt, {
      mode: "marketing_api",
      warnings: [priorState.reason || "mailchimp_tags_sync_failed"],
      tags: [],
      eventName: null
    });
    const metrics = await persistGuestCaptureMetrics(store, queuedReceipt);
    return {
      statusCode: 202,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(
        buildCaptureResponseBody({
          stored: metrics.stored,
          tagged: false,
          captureState: CAPTURE_STATES.RETRY_QUEUED,
          retryAttempts: Number(priorState.attempts) || 1,
          receipt,
          deliveryMode: "marketing_api",
          reason: priorState.reason || "mailchimp_tags_sync_failed",
          totalCaptures: metrics.totalCaptures
        })
      )
    };
  }

  let delivery;
  let captureState = CAPTURE_STATES.TAGGED;
  let retryAttempts;
  let incompleteReason = null;
  let claim;
  if (config) {
    try {
      claim = await claimInitialGuestDelivery(store, taggedKey);
    } catch (error) {
      console.error("guest_capture_delivery_claim_failed", { submissionId: receipt.submissionId, message: error.message });
    }
    if (claim?.state === MANUAL_ATTENTION) {
      console.error("guest_capture_initial_manual_attention", { submissionId: receipt.submissionId, reason: claim.reason });
      return reportManualAttention(store, receipt, claim);
    }
    if (!claim) return unavailableDeliveryResponse(receipt);
  }

  try {
    delivery = await submitToMailchimp(payload, receipt, injectedFetch, config);
  } catch (error) {
    if (claim) {
      // The submit helper only throws before it attempts the tags or event.
      try {
        await finishInitialGuestDelivery(store, taggedKey, claim.etag);
      } catch (stateError) {
        console.error("guest_capture_delivery_retry_state_failed", {
          submissionId: receipt.submissionId, message: stateError.message
        });
      }
    }
    const reason =
      (error && error.code) ||
      (error && error.message) ||
      "marketing_api_submit_failed";
    console.error("guest_capture_mailchimp_incomplete", {
      reason,
      message: error && error.message ? error.message : String(error)
    });
    return {
      statusCode: 502,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(
        buildCaptureResponseBody({
          stored: false,
          tagged: false,
          captureState: CAPTURE_STATES.VISIBLE_FAILURE,
          receipt,
          deliveryMode: null,
          reason
        })
      )
    };
  }

  if (!deliveryHasGuestCaptureTag(delivery)) {
    if (delivery.tagRejectionStatus !== 429) {
      const outcome = buildGuestCaptureState({
        state: MANUAL_ATTENTION, payload, receipt, attempts: 1, reason: "tag_delivery_unknown"
      });
      try {
        await finishInitialGuestDelivery(store, taggedKey, claim.etag, outcome);
      } catch {
        // Keep the claim closed even if writing the manual outcome failed.
        console.error("guest_capture_unknown_tag_write_failed", { submissionId: receipt.submissionId });
        return unavailableDeliveryResponse(receipt);
      }
      console.error("guest_capture_initial_manual_attention", { submissionId: receipt.submissionId, reason: outcome.reason });
      return reportManualAttention(store, receipt, outcome);
    }
    retryAttempts = 1;
    incompleteReason = "mailchimp_tags_sync_failed";
    captureState = CAPTURE_STATES.RETRY_QUEUED;

    try {
      await writeGuestCaptureState(
        store,
        stateKey,
        {
          ...buildGuestCaptureState({ state: captureState, payload, receipt, attempts: retryAttempts, reason: incompleteReason }),
          tagRejectionStatus: delivery.tagRejectionStatus
        }
      );
    } catch (error) {
      console.error("guest_capture_retry_persistence_failed", {
        submissionId: receipt.submissionId,
        message: error && error.message ? error.message : String(error)
      });
      return {
        statusCode: 503,
        headers: { "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify(
          buildCaptureResponseBody({
            stored: false,
            tagged: false,
            captureState: CAPTURE_STATES.VISIBLE_FAILURE,
            retryAttempts,
            receipt,
            deliveryMode: delivery.mode,
            reason: "retry_persistence_failed"
          })
        )
      };
    }
  }

  const tagged = deliveryHasGuestCaptureTag(delivery);
  const storedReceipt = withMailchimpDelivery(receipt, delivery);

  if (tagged) {
    try {
      await finishInitialGuestDelivery(store, taggedKey, claim.etag, {
        ...buildGuestCaptureState({ state: CAPTURE_STATES.TAGGED, payload, receipt, attempts: 1, reason: "tag_applied" }),
        delivery: storedReceipt.mailchimp
      });
    } catch (error) {
      // The provider already accepted the request. Preserve the successful response.
      console.error("guest_capture_tagged_state_write_failed", {
        submissionId: receipt.submissionId,
        message: error && error.message ? error.message : String(error)
      });
    }
  }

  const metrics = await persistGuestCaptureMetrics(store, storedReceipt);
  const metricsStored = metrics.stored;
  const totalCaptures = metrics.totalCaptures;

  if (captureState === CAPTURE_STATES.RETRY_QUEUED) {
    console.error("guest_capture_tagging_incomplete", {
      submissionId: storedReceipt.submissionId,
      reason: incompleteReason,
      stored: metricsStored
    });
    return {
      statusCode: 202,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(
        buildCaptureResponseBody({
          stored: metricsStored,
          tagged: false,
          captureState,
          retryAttempts,
          receipt: storedReceipt,
          deliveryMode: delivery.mode,
          reason: incompleteReason,
          totalCaptures
        })
      )
    };
  }


  return {
    statusCode: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(
      buildCaptureResponseBody({
        stored: metricsStored,
        tagged: true,
        captureState: CAPTURE_STATES.TAGGED,
        receipt: storedReceipt,
        deliveryMode: delivery.mode,
        totalCaptures
      })
    )
  };
}

async function handler(event, context) {
  return handleGuestEmailCapture(event, context);
}

exports.buildMailchimpConfig = buildMailchimpConfig;
exports.CAPTURE_STATES = CAPTURE_STATES;
exports.GUEST_CAPTURE_STATE_KEY_PREFIX = GUEST_CAPTURE_STATE_KEY_PREFIX;
exports.MAX_TAG_RETRY_ATTEMPTS = MAX_TAG_RETRY_ATTEMPTS;
exports.buildGuestCaptureQueueId = buildGuestCaptureQueueId;
exports.buildGuestCaptureManualStateKey = buildGuestCaptureManualStateKey;
exports.buildGuestCaptureStateKey = buildGuestCaptureStateKey;
exports.requestMailchimpJson = requestMailchimpJson;
exports.submitToMailchimp = submitToMailchimp;
exports.handleGuestEmailCapture = handleGuestEmailCapture;
exports.handler = handler;
