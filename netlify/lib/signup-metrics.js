const {
  GUEST_EMAIL_CAPTURE_STORE_NAME,
  formatGuestEmailCaptureSummary,
  getGuestEmailCaptureBlobsConfig,
  readAuthToken,
  readGuestEmailCaptureMetrics
} = require("../functions/_guest-email-capture-metrics");
const { readGuestCaptureRejections } = require("../functions/_guest-capture-rejection-metrics");

const GUEST_EMAIL_CAPTURE_METRICS_TOKEN =
  process.env.GUEST_EMAIL_CAPTURE_METRICS_TOKEN ||
  process.env.OWNER_LEAD_METRICS_TOKEN;

function resolveReadableStore(event, candidateStore, sdk) {
  if (candidateStore && typeof candidateStore.get === "function") {
    return candidateStore;
  }

  const { connectLambda, getStore } = sdk;
  const explicitConfig = getGuestEmailCaptureBlobsConfig();
  if (explicitConfig) {
    return getStore(explicitConfig);
  }

  // Native requests get the SDK's full context, including the uncached URL.
  // Only a legacy invocation provides a Lambda payload to reconnect.
  if (event.blobs && !globalThis.netlifyBlobsContext) connectLambda(event);
  return getStore(GUEST_EMAIL_CAPTURE_STORE_NAME);
}

async function handleGuestEmailCaptureMetricsRequest(event, _context, injectedStore, sdk = require("@netlify/blobs")) {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  if (!GUEST_EMAIL_CAPTURE_METRICS_TOKEN) {
    console.error("guest_capture_metrics_token_missing");
    return { statusCode: 503, body: "Guest email capture metrics token not configured" };
  }

  const authToken = readAuthToken(event);
  if (authToken !== GUEST_EMAIL_CAPTURE_METRICS_TOKEN) {
    console.warn("guest_capture_metrics_unauthorized", {
      hasAuthToken: Boolean(authToken)
    });
    return { statusCode: 401, body: "Unauthorized" };
  }

  try {
    const store = resolveReadableStore(event, injectedStore, sdk);
    const [metrics, rejections] = await Promise.all([
      readGuestEmailCaptureMetrics(store),
      readGuestCaptureRejections(store)
    ]);
    // The formatter defaults missing data to zero. Only report a verified count.
    if (!Number.isSafeInteger(metrics?.totalCaptures) || metrics.totalCaptures < metrics.receipts.length) {
      throw new Error("invalid_guest_capture_count");
    }
    return {
      statusCode: 200,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        ...formatGuestEmailCaptureSummary(metrics),
        rejections: rejections.readFailed ? { readFailed: true, total: null } : rejections
      })
    };
  } catch (error) {
    // Avoid logging upstream messages, which can contain signed URLs or tokens.
    console.error("guest_capture_metrics_read_failed", {
      category: error?.name === "BlobsConsistencyError" ? "consistency_unavailable" : "source_unavailable"
    });
    return {
      statusCode: 502,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        error: "guest_capture_metrics_unavailable",
        reason: error?.name === "BlobsConsistencyError" ? "consistency_unavailable" : "source_unavailable"
      })
    };
  }
}

exports.handleGuestEmailCaptureMetricsRequest = handleGuestEmailCaptureMetricsRequest;
