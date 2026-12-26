const crypto = require("crypto");
const { updateAttributionMetrics } = require("./_attribution-metrics-update");

const GUEST_EMAIL_CAPTURE_FORM_NAME = "email_capture";
const GUEST_EMAIL_CAPTURE_STORE_NAME = "seascape-guest-email-captures";
const GUEST_EMAIL_CAPTURE_METRICS_KEY = "guest_email_capture_metrics_v1.json";
const MAILCHIMP_ENDPOINT = "https://seascape-vacations.us6.list-manage.com/subscribe/post";
const MAILCHIMP_QUERY = "u=48f234eebd9cb530fd2f217fe&id=95e5a594d1&f_id=008996e5f0";
const MAILCHIMP_EVENT_NAME = "guest_email_capture";
const MAX_RECEIPTS = 500;
const MAX_PROOF_LABEL_LENGTH = 64;
const MAX_MAILCHIMP_TAG_LENGTH = 100;
const MAX_MAILCHIMP_WARNING_LENGTH = 64;
const MAX_UTILITY_CONTEXT_LENGTH = 96;

function normalizeText(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeEmail(value) {
  const email = normalizeText(value).toLowerCase();
  return email && email.includes("@") ? email : "";
}

function normalizeToken(value, maxLength = MAX_MAILCHIMP_TAG_LENGTH) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength);
}

function normalizeMailchimpEventName(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 40);
}

function normalizeProofLabel(value) {
  const normalized = normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "");

  return normalized.slice(0, MAX_PROOF_LABEL_LENGTH);
}

function normalizeContextValue(value) {
  return normalizeText(value)
    .replace(/\s+/g, " ")
    .slice(0, MAX_UTILITY_CONTEXT_LENGTH);
}

function normalizeContextToken(value) {
  return normalizeToken(value, MAX_UTILITY_CONTEXT_LENGTH);
}

function normalizePath(value) {
  const input = normalizeText(value);
  if (!input) return "/";

  try {
    const parsed = new URL(input);
    return normalizePath(parsed.pathname);
  } catch (_error) {
    // Fall through for relative paths.
  }

  let path = input.startsWith("/") ? input : `/${input}`;
  if (path !== "/" && path.endsWith(".html")) {
    path = path.slice(0, -5);
  }
  if (path !== "/" && !path.endsWith("/")) {
    path += "/";
  }
  return path;
}

function slugFromPath(path) {
  const normalizedPath = normalizePath(path);
  if (normalizedPath === "/") return "home";

  return normalizedPath
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .pop() || "home";
}

function readPayload(rawPayload) {
  if (!rawPayload || typeof rawPayload !== "object") return {};
  return rawPayload.payload && typeof rawPayload.payload === "object"
    ? rawPayload.payload
    : rawPayload;
}

function buildSubmissionId(email, createdAt, pagePath, placement) {
  return crypto
    .createHash("sha1")
    .update([email, createdAt, pagePath, placement].join("|"))
    .digest("hex")
    .slice(0, 24);
}

function buildMailchimpSubscriberHash(email) {
  return crypto
    .createHash("md5")
    .update(normalizeEmail(email))
    .digest("hex");
}

function splitName(value) {
  const name = normalizeText(value);
  if (!name) {
    return {
      firstName: "",
      lastName: ""
    };
  }

  const [firstName, ...rest] = name.split(/\s+/);
  return {
    firstName,
    lastName: rest.join(" ")
  };
}

function deriveMailchimpServerPrefix(apiKey, explicitPrefix) {
  const normalizedPrefix = normalizeToken(explicitPrefix, 20);
  if (normalizedPrefix) {
    return normalizedPrefix;
  }

  const match = normalizeText(apiKey).match(/-([a-z0-9]+)$/i);
  return match ? normalizeToken(match[1], 20) : "";
}

function deriveMailchimpAudienceId(explicitAudienceId) {
  const audienceId = normalizeText(explicitAudienceId);
  if (audienceId) {
    return audienceId;
  }

  const params = new URLSearchParams(MAILCHIMP_QUERY);
  return normalizeText(params.get("id"));
}

function sanitizeMailchimpWarnings(warnings = []) {
  return [
    ...new Set(
      warnings
        .map((warning) => normalizeToken(warning, MAX_MAILCHIMP_WARNING_LENGTH))
        .filter(Boolean)
    )
  ];
}

function buildGuestMailchimpTags(receipt) {
  if (!receipt || typeof receipt !== "object") return [];

  const candidateTags = [
    "guest-capture",
    `guest-capture-form-${receipt.formName || GUEST_EMAIL_CAPTURE_FORM_NAME}`,
    "guest-capture-source-site",
    `guest-capture-placement-${receipt.placement || "inline"}`,
    `guest-capture-market-${receipt.market || "florida-gulf-coast"}`,
    `guest-capture-page-${receipt.pageSlug || slugFromPath(receipt.pagePath || "/")}`
  ];

  if (receipt.guideSlug) {
    candidateTags.push(`guest-capture-guide-${receipt.guideSlug}`);
  } else if (receipt.sourcePageSlug && receipt.sourcePageSlug !== receipt.pageSlug) {
    candidateTags.push(`guest-capture-source-page-${receipt.sourcePageSlug}`);
  }

  if (receipt.utilityContext && receipt.utilityContext.sourceLabel) {
    candidateTags.push(`guest-capture-utility-${receipt.utilityContext.sourceLabel}`);
  }

  return [...new Set(candidateTags.map((tag) => normalizeToken(tag)).filter(Boolean))];
}

function buildGuestMailchimpEvent(receipt) {
  if (!receipt || typeof receipt !== "object") return null;

  const properties = {
    submissionId: receipt.submissionId || "",
    formName: receipt.formName || GUEST_EMAIL_CAPTURE_FORM_NAME,
    pagePath: receipt.pagePath || "/",
    pageSlug: receipt.pageSlug || slugFromPath(receipt.pagePath || "/"),
    guideSlug: receipt.guideSlug || "",
    sourcePageSlug: receipt.sourcePageSlug || receipt.pageSlug || "",
    market: receipt.market || "florida-gulf-coast",
    placement: receipt.placement || "inline",
    createdAt: receipt.createdAt || ""
  };

  if (receipt.utilityContext && typeof receipt.utilityContext === "object") {
    Object.assign(properties, {
      utilityMoment: receipt.utilityContext.moment || "",
      utilitySourceLabel: receipt.utilityContext.sourceLabel || "",
      requestedValue: receipt.utilityContext.requestedValue || "",
      guestIntent: receipt.utilityContext.guestIntent || "",
      deliveryChannel: receipt.utilityContext.deliveryChannel || "",
      consentBasis: receipt.utilityContext.consentBasis || ""
    });
  }

  return {
    name: MAILCHIMP_EVENT_NAME,
    properties
  };
}

function buildGuestEmailCaptureReceipt(rawPayload) {
  const payload = readPayload(rawPayload);
  const name = normalizeText(payload.name);
  const email = normalizeEmail(payload.email);
  if (!name || !email) return null;

  const createdAt = normalizeText(payload.createdAt || payload.created_at || new Date().toISOString());
  const pagePath = normalizePath(payload.pagePath || payload.page_path || "/");
  const placement = normalizeText(payload.placement) || "inline";
  const pageSlug = normalizeText(payload.pageSlug || payload.page_slug) || slugFromPath(pagePath);
  const guideSlug = normalizeText(payload.guideSlug || payload.guide_slug) || "";
  const sourcePageSlug =
    normalizeText(payload.sourcePageSlug || payload.source_page_slug) ||
    pageSlug;
  const proofLabel = normalizeProofLabel(payload.proofLabel || payload.proof_label);
  const utilityContext = {
    moment: normalizeContextToken(payload.utilityMoment || payload.utility_moment || payload.captureMoment || payload.capture_moment),
    sourceLabel: normalizeContextToken(payload.utilitySourceLabel || payload.utility_source_label || payload.sourceLabel || payload.source_label),
    requestedValue: normalizeContextValue(payload.requestedValue || payload.requested_value || payload.utilityValue || payload.utility_value),
    guestIntent: normalizeContextValue(payload.guestIntent || payload.guest_intent),
    deliveryChannel: normalizeContextToken(payload.deliveryChannel || payload.delivery_channel),
    consentBasis: normalizeContextToken(payload.consentBasis || payload.consent_basis)
  };

  const receipt = {
    submissionId:
      normalizeText(payload.submissionId || payload.submission_id || payload.id) ||
      buildSubmissionId(email, createdAt, pagePath, placement),
    createdAt,
    formName: GUEST_EMAIL_CAPTURE_FORM_NAME,
    pagePath,
    pageSlug,
    guideSlug,
    sourcePageSlug,
    market: normalizeText(payload.market) || "florida-gulf-coast",
    placement
  };

  if (proofLabel) {
    receipt.proofLabel = proofLabel;
  }
  if (Object.values(utilityContext).some(Boolean)) {
    receipt.utilityContext = utilityContext;
  }

  return receipt;
}

function withMailchimpDelivery(receipt, delivery = {}) {
  if (!receipt || typeof receipt !== "object") return receipt;

  const mode = normalizeToken(delivery.mode, 40);
  const tags = Array.isArray(delivery.tags)
    ? [...new Set(delivery.tags.map((tag) => normalizeToken(tag)).filter(Boolean))]
    : [];
  const warnings = sanitizeMailchimpWarnings(delivery.warnings);
  const eventName = normalizeMailchimpEventName(delivery.eventName);

  if (!mode && tags.length === 0 && warnings.length === 0 && !eventName) {
    return receipt;
  }

  return {
    ...receipt,
    mailchimp: {
      ...(mode ? { mode } : {}),
      ...(eventName ? { eventName } : {}),
      ...(tags.length > 0 ? { tags } : {}),
      ...(warnings.length > 0 ? { warnings } : {})
    }
  };
}

function emptyMetrics() {
  return {
    totalCaptures: 0,
    byPagePath: {},
    byPlacement: {},
    receipts: [],
    updatedAt: null
  };
}

function mergeGuestEmailCaptureMetrics(existingMetrics, receipt, { replay = false } = {}) {
  const base = {
    ...emptyMetrics(),
    ...(existingMetrics || {}),
    byPagePath: { ...((existingMetrics && existingMetrics.byPagePath) || {}) },
    byPlacement: { ...((existingMetrics && existingMetrics.byPlacement) || {}) },
    receipts: Array.isArray(existingMetrics && existingMetrics.receipts)
      ? [...existingMetrics.receipts]
      : []
  };

  if (!receipt) return base;
  if (base.receipts.some((entry) => entry.submissionId === receipt.submissionId)) {
    return base;
  }

  const receipts = [...base.receipts, receipt];
  receipts.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  const retentionStart = Math.max(0, receipts.length - MAX_RECEIPTS);
  // An equal-time replay at the cutoff could rotate counted receipts back in.
  if (replay && retentionStart > 0 &&
      receipt.createdAt.localeCompare(receipts[retentionStart - 1].createdAt) <= 0) {
    return base;
  }
  base.receipts = receipts.slice(retentionStart);

  base.totalCaptures = base.receipts.length;
  base.byPagePath[receipt.pagePath] = (base.byPagePath[receipt.pagePath] || 0) + 1;
  base.byPlacement[receipt.placement] = (base.byPlacement[receipt.placement] || 0) + 1;
  base.updatedAt = new Date().toISOString();

  return base;
}

function relabelGuestEmailCaptureReceipts(existingMetrics, submissionIds, proofLabel) {
  const base = {
    ...emptyMetrics(),
    ...(existingMetrics || {}),
    byPagePath: { ...((existingMetrics && existingMetrics.byPagePath) || {}) },
    byPlacement: { ...((existingMetrics && existingMetrics.byPlacement) || {}) },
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

function formatGuestEmailCaptureSummary(metrics) {
  const safeMetrics = {
    ...emptyMetrics(),
    ...(metrics || {}),
    byPagePath: { ...((metrics && metrics.byPagePath) || {}) },
    byPlacement: { ...((metrics && metrics.byPlacement) || {}) },
    receipts: Array.isArray(metrics && metrics.receipts) ? metrics.receipts : []
  };

  return {
    totalCaptures: safeMetrics.totalCaptures,
    byPagePath: safeMetrics.byPagePath,
    byPlacement: safeMetrics.byPlacement,
    receipts: safeMetrics.receipts.map((receipt) => {
      const safeReceipt = {
        submissionId: receipt.submissionId,
        createdAt: receipt.createdAt,
        pagePath: receipt.pagePath,
        pageSlug: receipt.pageSlug,
        guideSlug: receipt.guideSlug,
        sourcePageSlug: receipt.sourcePageSlug,
        market: receipt.market,
        placement: receipt.placement
      };

      if (normalizeProofLabel(receipt.proofLabel)) {
        safeReceipt.proofLabel = normalizeProofLabel(receipt.proofLabel);
      }
      if (receipt.utilityContext && typeof receipt.utilityContext === "object") {
        const utilityContext = {
          moment: normalizeContextToken(receipt.utilityContext.moment),
          sourceLabel: normalizeContextToken(receipt.utilityContext.sourceLabel),
          requestedValue: normalizeContextValue(receipt.utilityContext.requestedValue),
          guestIntent: normalizeContextValue(receipt.utilityContext.guestIntent),
          deliveryChannel: normalizeContextToken(receipt.utilityContext.deliveryChannel),
          consentBasis: normalizeContextToken(receipt.utilityContext.consentBasis)
        };
        if (Object.values(utilityContext).some(Boolean)) {
          safeReceipt.utilityContext = utilityContext;
        }
      }

      if (receipt.mailchimp && typeof receipt.mailchimp === "object") {
        const mailchimp = {};
        const mode = normalizeToken(receipt.mailchimp.mode, 40);
        const eventName = normalizeMailchimpEventName(receipt.mailchimp.eventName);
        const tags = Array.isArray(receipt.mailchimp.tags)
          ? [...new Set(receipt.mailchimp.tags.map((tag) => normalizeToken(tag)).filter(Boolean))]
          : [];
        const warnings = sanitizeMailchimpWarnings(receipt.mailchimp.warnings);

        if (mode) {
          mailchimp.mode = mode;
        }
        if (eventName) {
          mailchimp.eventName = eventName;
        }
        if (tags.length > 0) {
          mailchimp.tags = tags;
        }
        if (warnings.length > 0) {
          mailchimp.warnings = warnings;
        }

        if (Object.keys(mailchimp).length > 0) {
          safeReceipt.mailchimp = mailchimp;
        }
      }

      return safeReceipt;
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

function getGuestEmailCaptureBlobsConfig() {
  const siteID = normalizeText(
    process.env.GUEST_EMAIL_CAPTURE_BLOBS_SITE_ID || process.env.NETLIFY_SITE_ID
  );
  const token = normalizeText(
    process.env.GUEST_EMAIL_CAPTURE_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN
  );
  if (!siteID || !token) return null;

  return {
    name: GUEST_EMAIL_CAPTURE_STORE_NAME,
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

async function readGuestEmailCaptureMetrics(store) {
  let jsonError;
  try {
    const value = await store.get(GUEST_EMAIL_CAPTURE_METRICS_KEY, { type: "json", consistency: "strong" });
    if (value === null || value === undefined) return null;
    const metrics = parseStoredMetrics(value);
    if (!metrics || Array.isArray(metrics) || !Array.isArray(metrics.receipts)) throw new Error("invalid_guest_capture_metrics");
    return metrics;
  } catch (error) {
    jsonError = error;
  }

  try {
    const metrics = parseStoredMetrics(await store.get(GUEST_EMAIL_CAPTURE_METRICS_KEY, { type: "text", consistency: "strong" }));
    if (metrics && !Array.isArray(metrics) && Array.isArray(metrics.receipts)) return metrics;
  } catch (_error) {
    // A failed fallback cannot establish that the blob is absent.
  }
  throw jsonError;
}

async function updateGuestEmailCaptureMetrics(store, mutate) {
  return updateAttributionMetrics(store, GUEST_EMAIL_CAPTURE_METRICS_KEY, mutate);
}

module.exports = {
  GUEST_EMAIL_CAPTURE_FORM_NAME,
  GUEST_EMAIL_CAPTURE_STORE_NAME,
  GUEST_EMAIL_CAPTURE_METRICS_KEY,
  MAILCHIMP_ENDPOINT,
  MAILCHIMP_EVENT_NAME,
  MAILCHIMP_QUERY,
  buildGuestEmailCaptureReceipt,
  buildGuestMailchimpEvent,
  buildGuestMailchimpTags,
  buildMailchimpSubscriberHash,
  deriveMailchimpAudienceId,
  deriveMailchimpServerPrefix,
  mergeGuestEmailCaptureMetrics,
  sanitizeMailchimpWarnings,
  splitName,
  withMailchimpDelivery,
  relabelGuestEmailCaptureReceipts,
  formatGuestEmailCaptureSummary,
  readAuthToken,
  getGuestEmailCaptureBlobsConfig,
  parseStoredMetrics,
  readGuestEmailCaptureMetrics,
  updateGuestEmailCaptureMetrics
};
