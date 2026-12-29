const { updateAttributionMetrics } = require("./_attribution-metrics-update");
const { receiptAttribution } = require("./_owner-first-touch");
const OWNER_LEAD_FORM_NAME = "owner-revenue-teardown";
const OWNER_LEAD_STORE_NAME = "seascape-owner-leads";
const OWNER_LEAD_METRICS_KEY = "owner_lead_metrics_v1.json";
const MAX_RECEIPTS = 200;
const MAX_PROOF_LABEL_LENGTH = 64;
const OWNER_FUNNEL_EVENTS = new Set([
  "owner_primary_cta_click",
  "owner_form_start",
  "owner_form_submit"
]);
const HEARD_ABOUT_VALUES = new Set([
  "google",
  "google_maps",
  "chatgpt",
  "google_ai",
  "other_ai",
  "referral",
  "airbnb_vrbo",
  "social",
  "other"
]);
const RECEIPT_SOURCE_STRING_FIELDS = [
  "referrer",
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "ref",
  "landingPath",
  "sourceCategory",
  "heardAbout"
];

function normalizeText(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeProofLabel(value) {
  const normalized = normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "");

  return normalized.slice(0, MAX_PROOF_LABEL_LENGTH);
}

function normalizeOwnerFunnelEvent(value) {
  const eventName = normalizeText(value);
  if (!eventName) return "owner_form_submit";
  return OWNER_FUNNEL_EVENTS.has(eventName) ? eventName : "owner_form_submit";
}

function readSubmissionPayload(rawPayload) {
  if (!rawPayload || typeof rawPayload !== "object") return {};
  return rawPayload.payload && typeof rawPayload.payload === "object"
    ? rawPayload.payload
    : rawPayload;
}

function getFormName(payload) {
  return normalizeText(
    payload.form_name ||
      payload.formName ||
      payload.form?.name ||
      payload.name
  );
}

function getSubmissionId(payload) {
  const candidate =
    payload.id ||
    payload.submission_id ||
    payload.number ||
    payload.created_at;
  return normalizeText(String(candidate || ""));
}

function getCreatedAt(payload) {
  return normalizeText(payload.created_at || payload.createdAt || new Date().toISOString());
}

function normalizeHeardAbout(value) {
  const text = normalizeText(value).toLowerCase();
  return HEARD_ABOUT_VALUES.has(text) ? text : "";
}

function applyReceiptAttribution(receipt, data) {
  const attribution = receiptAttribution(data);
  // Legacy submissions without first-touch fields stay distinguishable from an
  // explicitly blank direct first touch (empty strings + direct_unknown).
  if (attribution === undefined) return receipt;

  Object.assign(receipt, attribution);
  const heardAbout = normalizeHeardAbout(data.heard_about || data.heardAbout);
  if (heardAbout) {
    receipt.heardAbout = heardAbout;
  }
  return receipt;
}

function copyReceiptSourceFields(receipt, safeReceipt) {
  for (const key of RECEIPT_SOURCE_STRING_FIELDS) {
    if (Object.hasOwn(receipt, key)) {
      safeReceipt[key] = typeof receipt[key] === "string" ? receipt[key] : "";
    }
  }
  if (Object.hasOwn(receipt, "aiReferrer")) {
    safeReceipt.aiReferrer = receipt.aiReferrer === true;
  }
  return safeReceipt;
}

function buildOwnerLeadReceipt(rawPayload) {
  const payload = readSubmissionPayload(rawPayload);
  if (getFormName(payload) !== OWNER_LEAD_FORM_NAME) return null;

  const data = payload.data && typeof payload.data === "object" ? payload.data : {};
  const submissionId = getSubmissionId(payload);
  if (!submissionId) return null;

  const proofLabel = normalizeProofLabel(data.proof_label || data.proofLabel);
  const eventName = normalizeOwnerFunnelEvent(data.event_name || data.eventName);
  const receipt = {
    submissionId,
    createdAt: getCreatedAt(payload),
    formName: OWNER_LEAD_FORM_NAME,
    eventName,
    pageSlug: normalizeText(data.page_slug) || "property-management",
    sourcePageSlug:
      normalizeText(data.source_page_slug) ||
      normalizeText(data.page_slug) ||
      "property-management",
    market: normalizeText(data.market) || "florida-gulf-coast",
    leadType: normalizeText(data.lead_type) || OWNER_LEAD_FORM_NAME
  };

  if (proofLabel) {
    receipt.proofLabel = proofLabel;
  }

  return applyReceiptAttribution(receipt, data);
}

function emptyMetrics() {
  return {
    totalSubmissions: 0,
    totalEvents: 0,
    bySourcePageSlug: {},
    funnelBySourcePageSlug: {},
    receipts: [],
    updatedAt: null
  };
}

function mergeOwnerLeadMetrics(existingMetrics, receipt) {
  const base = {
    ...emptyMetrics(),
    ...(existingMetrics || {}),
    bySourcePageSlug: { ...((existingMetrics && existingMetrics.bySourcePageSlug) || {}) },
    funnelBySourcePageSlug: { ...((existingMetrics && existingMetrics.funnelBySourcePageSlug) || {}) },
    receipts: Array.isArray(existingMetrics && existingMetrics.receipts)
      ? [...existingMetrics.receipts]
      : []
  };

  if (!receipt) return base;
  if (base.receipts.some((entry) => entry.submissionId === receipt.submissionId)) {
    return base;
  }

  base.receipts.push(receipt);
  base.receipts.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  if (base.receipts.length > MAX_RECEIPTS) {
    base.receipts = base.receipts.slice(-MAX_RECEIPTS);
  }

  base.totalEvents = base.receipts.length;
  base.totalSubmissions = base.receipts.filter((entry) => normalizeOwnerFunnelEvent(entry.eventName) === "owner_form_submit").length;
  base.bySourcePageSlug[receipt.sourcePageSlug] = base.receipts.filter((entry) => {
    return entry.sourcePageSlug === receipt.sourcePageSlug && normalizeOwnerFunnelEvent(entry.eventName) === "owner_form_submit";
  }).length;
  base.funnelBySourcePageSlug[receipt.sourcePageSlug] = {
    ...(base.funnelBySourcePageSlug[receipt.sourcePageSlug] || {}),
    [receipt.eventName]: ((base.funnelBySourcePageSlug[receipt.sourcePageSlug] || {})[receipt.eventName] || 0) + 1
  };
  base.updatedAt = new Date().toISOString();

  return base;
}

function relabelOwnerLeadReceipts(existingMetrics, submissionIds, proofLabel) {
  const base = {
    ...emptyMetrics(),
    ...(existingMetrics || {}),
    bySourcePageSlug: { ...((existingMetrics && existingMetrics.bySourcePageSlug) || {}) },
    funnelBySourcePageSlug: { ...((existingMetrics && existingMetrics.funnelBySourcePageSlug) || {}) },
    receipts: Array.isArray(existingMetrics && existingMetrics.receipts)
      ? [...existingMetrics.receipts]
      : []
  };

  const normalizedLabel = normalizeProofLabel(proofLabel);
  if (!normalizedLabel) {
    return { metrics: base, updatedCount: 0, updatedSubmissionIds: [] };
  }

  const wantedSubmissionIds = new Set(
    (Array.isArray(submissionIds) ? submissionIds : [])
      .map((value) => normalizeText(String(value || "")))
      .filter(Boolean)
  );

  if (wantedSubmissionIds.size === 0) {
    return { metrics: base, updatedCount: 0, updatedSubmissionIds: [] };
  }

  const updatedSubmissionIds = [];
  base.receipts = base.receipts.map((receipt) => {
    if (!wantedSubmissionIds.has(receipt.submissionId)) {
      return receipt;
    }

    if (normalizeProofLabel(receipt.proofLabel) === normalizedLabel) {
      updatedSubmissionIds.push(receipt.submissionId);
      return receipt;
    }

    updatedSubmissionIds.push(receipt.submissionId);
    return {
      ...receipt,
      proofLabel: normalizedLabel
    };
  });

  if (updatedSubmissionIds.length > 0) {
    base.updatedAt = new Date().toISOString();
  }

  return {
    metrics: base,
    updatedCount: updatedSubmissionIds.length,
    updatedSubmissionIds
  };
}

function formatOwnerLeadSummary(metrics) {
  const safeMetrics = {
    ...emptyMetrics(),
    ...(metrics || {}),
    bySourcePageSlug: { ...((metrics && metrics.bySourcePageSlug) || {}) },
    funnelBySourcePageSlug: { ...((metrics && metrics.funnelBySourcePageSlug) || {}) },
    receipts: Array.isArray(metrics && metrics.receipts) ? metrics.receipts : []
  };

  return {
    totalSubmissions: safeMetrics.totalSubmissions,
    totalEvents: safeMetrics.totalEvents || safeMetrics.receipts.length,
    bySourcePageSlug: safeMetrics.bySourcePageSlug,
    funnelBySourcePageSlug: safeMetrics.funnelBySourcePageSlug,
    receipts: safeMetrics.receipts.map((receipt) => {
      const safeReceipt = {
        submissionId: receipt.submissionId,
        createdAt: receipt.createdAt,
        eventName: normalizeOwnerFunnelEvent(receipt.eventName),
        pageSlug: receipt.pageSlug,
        sourcePageSlug: receipt.sourcePageSlug,
        market: receipt.market,
        leadType: receipt.leadType
      };

      if (normalizeProofLabel(receipt.proofLabel)) {
        safeReceipt.proofLabel = normalizeProofLabel(receipt.proofLabel);
      }

      return copyReceiptSourceFields(receipt, safeReceipt);
    })
  };
}

function readAuthToken(event) {
  const authorization = normalizeText(event?.headers?.authorization || event?.headers?.Authorization);
  if (authorization.toLowerCase().startsWith("bearer ")) {
    return authorization.slice(7).trim();
  }

  return normalizeText(event?.queryStringParameters?.token);
}

function getOwnerLeadBlobsConfig() {
  const siteID = normalizeText(process.env.OWNER_LEAD_BLOBS_SITE_ID || process.env.NETLIFY_SITE_ID);
  const token = normalizeText(process.env.OWNER_LEAD_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN);
  if (!siteID || !token) return null;

  return {
    name: OWNER_LEAD_STORE_NAME,
    siteID,
    token
  };
}

function parseStoredMetrics(value) {
  if (!value) return null;

  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch (_error) {
      return null;
    }
  }

  if (typeof value === "object") {
    return value;
  }

  return null;
}

async function readOwnerLeadMetrics(store) {
  let jsonError;
  try {
    const value = await store.get(OWNER_LEAD_METRICS_KEY, { type: "json", consistency: "strong" });
    if (value === null || value === undefined) return null;
    const metrics = parseStoredMetrics(value);
    if (!metrics || Array.isArray(metrics) || !Array.isArray(metrics.receipts)) throw new Error("invalid_owner_lead_metrics");
    return metrics;
  } catch (error) {
    jsonError = error;
  }

  try {
    const metrics = parseStoredMetrics(await store.get(OWNER_LEAD_METRICS_KEY, { type: "text", consistency: "strong" }));
    if (metrics && !Array.isArray(metrics) && Array.isArray(metrics.receipts)) return metrics;
  } catch (_error) {
    // A failed fallback cannot establish that the blob is absent.
  }
  throw jsonError;
}

async function updateOwnerLeadMetrics(store, mutate) {
  return updateAttributionMetrics(store, OWNER_LEAD_METRICS_KEY, mutate);
}

module.exports = {
  OWNER_LEAD_FORM_NAME,
  OWNER_LEAD_STORE_NAME,
  OWNER_LEAD_METRICS_KEY,
  buildOwnerLeadReceipt,
  mergeOwnerLeadMetrics,
  relabelOwnerLeadReceipts,
  formatOwnerLeadSummary,
  readAuthToken,
  getOwnerLeadBlobsConfig,
  parseStoredMetrics,
  readOwnerLeadMetrics,
  updateOwnerLeadMetrics
};
