"use strict";

const DEFAULT_ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_HOST = "seascape-vacations.com";
const DEFAULT_KEY = "e2d90a819ed5456a8cd4a51bfebaf8d1";
const MAX_URLS_PER_REQUEST = 10000;
const LASTMOD_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

function keyLocationFor(host = DEFAULT_HOST, key = DEFAULT_KEY) {
  return `https://${host}/${key}.txt`;
}

function parseSitemapUrls(xml) {
  const entries = [];
  const blocks = String(xml || "").match(/<url>[\s\S]*?<\/url>/gi) || [];
  for (const block of blocks) {
    const locMatch = block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i);
    if (!locMatch) continue;
    const lastmodMatch = block.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/i);
    entries.push({
      loc: locMatch[1].trim(),
      lastmod: lastmodMatch ? lastmodMatch[1].trim() : null
    });
  }
  return entries;
}

function parseLastmodMs(value) {
  if (!value) return null;
  // Date-only lastmod values are calendar days in UTC.
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00.000Z` : value;
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? null : time;
}

function selectUrlsByLastmod(entries, { now = Date.now(), windowMs = LASTMOD_WINDOW_MS } = {}) {
  return entries
    .filter((entry) => {
      const lastmodMs = parseLastmodMs(entry.lastmod);
      if (lastmodMs === null) return false;
      const age = now - lastmodMs;
      return age >= 0 && age <= windowMs;
    })
    .map((entry) => entry.loc);
}

function selectChangedUrls(entries, changedPaths, { host = DEFAULT_HOST } = {}) {
  if (!Array.isArray(changedPaths) || changedPaths.length === 0) return [];
  const wanted = new Set();
  for (const rawPath of changedPaths) {
    const pathname = normalizePublishPath(rawPath);
    if (!pathname) continue;
    wanted.add(`https://${host}${pathname}`);
  }
  return entries.map((entry) => entry.loc).filter((loc) => wanted.has(loc));
}

function normalizePublishPath(filePath) {
  const normalized = String(filePath || "").replace(/\\/g, "/").replace(/^\.?\//, "");
  if (!normalized || normalized.includes("..")) return null;

  let relative = normalized;
  if (relative.startsWith("_site/")) relative = relative.slice("_site/".length);
  if (relative.startsWith("src/")) relative = relative.slice("src/".length);

  if (!relative || relative.endsWith(".txt") || relative.endsWith(".xml") || relative.endsWith(".json")) {
    return null;
  }

  if (relative.endsWith("/index.html") || relative.endsWith("/index.njk") || relative.endsWith("/index.md")) {
    relative = relative.replace(/\/index\.(html|njk|md)$/i, "/");
  } else if (relative.endsWith(".html") || relative.endsWith(".njk") || relative.endsWith(".md")) {
    relative = relative.replace(/\.(html|njk|md)$/i, "/");
  } else if (!relative.endsWith("/")) {
    relative = `${relative}/`;
  }

  if (!relative.startsWith("/")) relative = `/${relative}`;
  return relative.replace(/\/{2,}/g, "/");
}

function chooseSubmissionUrls({ sitemapEntries, changedPaths, now = Date.now(), host = DEFAULT_HOST } = {}) {
  // Path mapping cannot see routes generated from src/_data/*.json, so always
  // union mapped page URLs with sitemap lastmod-window URLs.
  const changed = selectChangedUrls(sitemapEntries || [], changedPaths, { host });
  const recent = selectUrlsByLastmod(sitemapEntries || [], { now });
  const urls = uniquePreserveOrder([...changed, ...recent]);
  let strategy = "none";
  if (changed.length > 0 && recent.length > 0) strategy = "changed-paths-and-lastmod-window";
  else if (changed.length > 0) strategy = "changed-paths";
  else if (recent.length > 0) strategy = "lastmod-window";
  return { urls, strategy };
}

function uniquePreserveOrder(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

function batchUrls(urls, limit = MAX_URLS_PER_REQUEST) {
  const capped = Math.max(1, Math.min(Number(limit) || MAX_URLS_PER_REQUEST, MAX_URLS_PER_REQUEST));
  const list = Array.isArray(urls) ? urls.slice(0, MAX_URLS_PER_REQUEST) : [];
  const batches = [];
  for (let i = 0; i < list.length; i += capped) {
    batches.push(list.slice(i, i + capped));
  }
  return batches;
}

function buildPayload({ host = DEFAULT_HOST, key = DEFAULT_KEY, urlList }) {
  return {
    host,
    key,
    keyLocation: keyLocationFor(host, key),
    urlList: Array.isArray(urlList) ? urlList : []
  };
}

async function submitBatches({
  urlList,
  host = DEFAULT_HOST,
  key = DEFAULT_KEY,
  endpoint = DEFAULT_ENDPOINT,
  fetchImpl = globalThis.fetch,
  logger = console
} = {}) {
  const batches = batchUrls(urlList);
  if (batches.length === 0) {
    logger.log("[indexnow] nothing to submit");
    return { ok: true, submitted: 0, batches: 0, statuses: [] };
  }

  const statuses = [];
  let submitted = 0;
  for (const [index, batch] of batches.entries()) {
    const payload = buildPayload({ host, key, urlList: batch });
    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const status = response && typeof response.status === "number" ? response.status : "unknown";
      statuses.push(status);
      submitted += batch.length;
      logger.log(`[indexnow] batch ${index + 1}/${batches.length}: ${batch.length} urls -> HTTP ${status}`);
    } catch (error) {
      statuses.push("error");
      logger.log(`[indexnow] batch ${index + 1}/${batches.length} failed soft: ${error.message}`);
    }
  }

  return { ok: true, submitted, batches: batches.length, statuses };
}

module.exports = {
  DEFAULT_ENDPOINT,
  DEFAULT_HOST,
  DEFAULT_KEY,
  LASTMOD_WINDOW_MS,
  MAX_URLS_PER_REQUEST,
  batchUrls,
  buildPayload,
  chooseSubmissionUrls,
  keyLocationFor,
  normalizePublishPath,
  parseLastmodMs,
  parseSitemapUrls,
  selectChangedUrls,
  selectUrlsByLastmod,
  submitBatches,
  uniquePreserveOrder
};
