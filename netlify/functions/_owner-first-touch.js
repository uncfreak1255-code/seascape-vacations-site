"use strict";

const FIELDS = ["referrer", "utm_source", "utm_medium", "utm_campaign", "ref", "landing_path"];

const AI_HOSTS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "copilot.microsoft.com"
];
const AI_SOURCES = ["chatgpt", "perplexity", "claude", "gemini", "copilot", "ai_mode", "google_ai"];
const AI_MEDIA = ["ai", "ai-assistant", "assistant", "ai-referral"];
const ORGANIC_HOSTS = [
  "google.com",
  "google.co.uk",
  "google.ca",
  "google.com.au",
  "google.de",
  "google.fr",
  "bing.com",
  "duckduckgo.com",
  "yahoo.com"
];
const SOCIAL_HOSTS = [
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "tiktok.com",
  "pinterest.com",
  "reddit.com"
];
const SOCIAL_SOURCES = ["facebook", "instagram", "twitter", "x", "linkedin", "tiktok", "pinterest", "reddit", "social"];
const PAID_MEDIA = ["cpc", "ppc", "paid", "paidsearch", "paid_social", "paid-social", "display", "cpm", "cpl", "cpa"];
const LANDING_PATH_PREFIXES = [
  "/about-us/",
  "/cookies/",
  "/guest-support/",
  "/guides/",
  "/privacy/",
  "/properties/",
  "/property-management/",
  "/research/",
  "/reviews/",
  "/services/",
  "/stays/",
  "/terms/"
];

function token(value) {
  if (typeof value !== "string") return "";
  const text = value.trim().toLowerCase();
  // Check the whole input before keeping it. Never retain URLs, encoded contact
  // details, email addresses, phone numbers, controls or spreadsheet expressions.
  return text.length <= 100 && /^[a-z0-9][a-z0-9_.-]*$/.test(text) &&
    !/\d[\d\s().+-]{6,}\d/.test(text) ? text : "";
}

function refCode(value) {
  if (typeof value !== "string") return "";
  const text = value.trim().toLowerCase();
  return /^[a-z0-9]{4,12}$/.test(text) && !/\d[\d\s().+-]{6,}\d/.test(text) ? text : "";
}

function host(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 4096) return "";
  try {
    const input = value.trim();
    const url = new URL(input.includes(":") ? input : "https://" + input);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
    const hostname = token(url.hostname);
    if (!hostname || hostname === "seascape-vacations.com" || hostname.endsWith(".seascape-vacations.com")) return "";
    return hostname;
  } catch (_error) { return ""; }
}

function matchesHost(value, domains) {
  return domains.some((domain) => value === domain || value.endsWith("." + domain));
}

function landingPath(value) {
  if (typeof value !== "string") return "";
  let path = value.trim();
  if (!path || path.length > 200) return "";
  // Drop anything with a query, fragment, or contact-looking payload.
  if (/[?#@]/.test(path) || /\d[\d\s().+-]{6,}\d/.test(path)) return "";
  try {
    if (/^[a-z][a-z0-9+.-]*:/i.test(path)) {
      const parsed = new URL(path);
      if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password) return "";
      if (parsed.search || parsed.hash) return "";
      path = parsed.pathname;
    }
  } catch (_error) {
    return "";
  }
  if (!path.startsWith("/")) path = `/${path}`;
  if (path !== "/" && !path.endsWith("/")) path += "/";
  if (path === "/") return "/";
  if (!/^\/(?:[a-z0-9-]+\/)+$/.test(path)) return "";
  if (!LANDING_PATH_PREFIXES.some((prefix) => path.startsWith(prefix))) return "";
  return path;
}

function firstTouch(data) {
  // Missing legacy evidence differs from an explicitly blank session first touch.
  // Neither may be filled from delivery metadata or a later campaign/capture.
  if (!data || typeof data !== "object" || !FIELDS.some((key) => Object.hasOwn(data, key))) return undefined;
  const source = token(data.utm_source);
  return {
    referrer: host(data.referrer),
    utm_source: source,
    utm_medium: token(data.utm_medium),
    utm_campaign: token(data.utm_campaign),
    ref: refCode(data.ref),
    landing_path: landingPath(data.landing_path),
    ...(sourceRejected(data.utm_source, source) ? { sourceRejected: true } : {})
  };
}

function sourceRejected(value, sanitized) {
  return value != null && (typeof value !== "string" || value.trim() !== "") && !sanitized;
}

function sourceCategory(touch) {
  if (!touch || typeof touch !== "object") return "";
  const source = token(touch.utm_source);
  // An unsafe/unsupported nonempty value is not an explicitly blank touch.
  if (touch.sourceRejected === true || sourceRejected(touch.utm_source, source)) return "";
  const referrer = host(touch.referrer);
  // Check AI hosts first: Gemini is Google-owned but belongs to AI answer.
  const hostCategory = matchesHost(referrer, AI_HOSTS)
    ? "AI answer"
    : matchesHost(referrer, ["google.com", "google.co.uk", "google.ca", "google.com.au", "google.de", "google.fr"])
      ? "Google"
      : "";
  const sourceValue = source === "google" ? "Google"
    : ["chatgpt", "perplexity", "claude", "gemini", "copilot"].includes(source) ? "AI answer" : "";
  if (source) return sourceValue && (!hostCategory || hostCategory === sourceValue) ? sourceValue : "";
  return hostCategory;
}

function aiReferrer(touch) {
  if (!touch || typeof touch !== "object") return false;
  const referrer = host(touch.referrer);
  const source = token(touch.utm_source);
  const medium = token(touch.utm_medium);
  if (matchesHost(referrer, AI_HOSTS)) return true;
  if (AI_SOURCES.includes(source)) return true;
  if (AI_MEDIA.includes(medium)) return true;
  return false;
}

function receiptSourceCategory(touch) {
  if (!touch || typeof touch !== "object") return "";
  const source = token(touch.utm_source);
  if (touch.sourceRejected === true || sourceRejected(touch.utm_source, source)) return "";
  const medium = token(touch.utm_medium);
  const referrer = host(touch.referrer);

  if (PAID_MEDIA.includes(medium)) return "paid";
  if (aiReferrer(touch)) return "ai_assistant";
  // Explicit non-organic media win over a search referrer, matching conversion-tracking.js.
  if ((!medium || medium === "organic") && (
    matchesHost(referrer, ORGANIC_HOSTS) ||
    source === "google" ||
    medium === "organic"
  )) return "organic_search";
  if (matchesHost(referrer, SOCIAL_HOSTS) || SOCIAL_SOURCES.includes(source)) return "social";
  if (referrer || source || medium || token(touch.utm_campaign) || refCode(touch.ref)) return "referral";
  return "direct_unknown";
}

function receiptAttribution(data) {
  const touch = firstTouch(data);
  if (touch === undefined) return undefined;
  return {
    referrer: touch.referrer,
    utmSource: touch.utm_source,
    utmMedium: touch.utm_medium,
    utmCampaign: touch.utm_campaign,
    ref: touch.ref,
    landingPath: touch.landing_path,
    sourceCategory: receiptSourceCategory(touch),
    aiReferrer: aiReferrer(touch)
  };
}

module.exports = {
  firstTouch,
  sourceCategory,
  receiptSourceCategory,
  receiptAttribution,
  aiReferrer,
  landingPath,
  refCode,
  FIELDS
};
