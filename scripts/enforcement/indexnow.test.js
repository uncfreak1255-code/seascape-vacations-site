"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  DEFAULT_HOST,
  DEFAULT_KEY,
  MAX_URLS_PER_REQUEST,
  batchUrls,
  buildPayload,
  chooseSubmissionUrls,
  keyLocationFor,
  normalizePublishPath,
  parseSitemapUrls,
  selectUrlsByLastmod,
  submitBatches
} = require("../../plugins/indexnow/lib");
const { runIndexNow } = require("../../plugins/indexnow/runner");

const projectRoot = path.resolve(__dirname, "..", "..");
const keyFile = path.join(projectRoot, "src", `${DEFAULT_KEY}.txt`);

test("IndexNow key file is present and matches the public key", () => {
  assert.equal(fs.existsSync(keyFile), true, "key file must live under src/ for the build");
  assert.equal(fs.readFileSync(keyFile, "utf8").trim(), DEFAULT_KEY);
  assert.match(DEFAULT_KEY, /^[a-zA-Z0-9-]{8,128}$/);
});

test("parseSitemapUrls reads loc and lastmod pairs", () => {
  const xml = `<?xml version="1.0"?>
  <urlset>
    <url><loc>https://seascape-vacations.com/stays/</loc><lastmod>2026-12-29</lastmod></url>
    <url><loc>https://seascape-vacations.com/properties/</loc></url>
  </urlset>`;
  assert.deepEqual(parseSitemapUrls(xml), [
    { loc: "https://seascape-vacations.com/stays/", lastmod: "2026-12-29" },
    { loc: "https://seascape-vacations.com/properties/", lastmod: null }
  ]);
});

test("selectUrlsByLastmod keeps only URLs inside the two-day window", () => {
  const now = Date.parse("2026-12-30T12:00:00.000Z");
  const urls = selectUrlsByLastmod(
    [
      { loc: "https://seascape-vacations.com/a/", lastmod: "2026-12-29" },
      { loc: "https://seascape-vacations.com/b/", lastmod: "2026-12-20" },
      { loc: "https://seascape-vacations.com/c/", lastmod: null },
      { loc: "https://seascape-vacations.com/d/", lastmod: "2026-12-31" }
    ],
    { now }
  );
  assert.deepEqual(urls, ["https://seascape-vacations.com/a/"]);
});

test("changed paths merge with recent lastmod URLs for data-driven pages", () => {
  const sitemapEntries = [
    { loc: "https://seascape-vacations.com/about-us/", lastmod: "2026-01-01" },
    {
      loc: "https://seascape-vacations.com/property-management/vacation-rental-management-fees-florida/",
      lastmod: "2026-12-29"
    },
    { loc: "https://seascape-vacations.com/stays/", lastmod: "2026-12-20" }
  ];
  const selected = chooseSubmissionUrls({
    sitemapEntries,
    changedPaths: ["src/about-us/index.njk", "src/_data/seoPages.json"],
    now: Date.parse("2026-12-30T12:00:00.000Z")
  });
  assert.equal(selected.strategy, "changed-paths-and-lastmod-window");
  assert.deepEqual(selected.urls, [
    "https://seascape-vacations.com/about-us/",
    "https://seascape-vacations.com/property-management/vacation-rental-management-fees-florida/"
  ]);
});

test("mapped-only changes still submit when no sitemap lastmod is recent", () => {
  const selected = chooseSubmissionUrls({
    sitemapEntries: [
      { loc: "https://seascape-vacations.com/about-us/", lastmod: "2026-01-01" },
      { loc: "https://seascape-vacations.com/stays/", lastmod: "2026-12-20" }
    ],
    changedPaths: ["src/about-us/index.njk"],
    now: Date.parse("2026-12-30T12:00:00.000Z")
  });
  assert.equal(selected.strategy, "changed-paths");
  assert.deepEqual(selected.urls, ["https://seascape-vacations.com/about-us/"]);
});

test("batchUrls respects the IndexNow 10000 cap", () => {
  const urls = Array.from({ length: MAX_URLS_PER_REQUEST + 25 }, (_, i) => `https://example.com/${i}/`);
  const batches = batchUrls(urls, 1000);
  assert.equal(batches.length, 10);
  assert.equal(batches.reduce((sum, batch) => sum + batch.length, 0), MAX_URLS_PER_REQUEST);
});

test("buildPayload includes the public key location", () => {
  const payload = buildPayload({ urlList: ["https://seascape-vacations.com/"] });
  assert.equal(payload.host, DEFAULT_HOST);
  assert.equal(payload.key, DEFAULT_KEY);
  assert.equal(payload.keyLocation, keyLocationFor());
  assert.deepEqual(payload.urlList, ["https://seascape-vacations.com/"]);
});

test("submitBatches posts JSON and never throws on transport errors", async () => {
  const calls = [];
  const result = await submitBatches({
    urlList: ["https://seascape-vacations.com/stays/", "https://seascape-vacations.com/properties/"],
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return { status: 200 };
    },
    logger: { log() {} }
  });
  assert.equal(result.submitted, 2);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.indexnow.org/indexnow");
  assert.equal(JSON.parse(calls[0].options.body).key, DEFAULT_KEY);

  const soft = await submitBatches({
    urlList: ["https://seascape-vacations.com/"],
    fetchImpl: async () => {
      throw new Error("network down");
    },
    logger: { log() {} }
  });
  assert.equal(soft.ok, true);
  assert.deepEqual(soft.statuses, ["error"]);
});

test("runIndexNow skips non-production and fails soft without a sitemap", async () => {
  const logs = [];
  const logger = { log: (message) => logs.push(message) };
  const skipped = await runIndexNow({
    context: "deploy-preview",
    publishDir: "/tmp",
    logger
  });
  assert.equal(skipped.skipped, true);
  assert.match(logs.join("\n"), /skip: context/);

  const missing = await runIndexNow({
    context: "production",
    publishDir: path.join(projectRoot, "does-not-exist"),
    logger
  });
  assert.equal(missing.reason, "missing-sitemap");
});

test("normalizePublishPath maps source and publish HTML to canonical URLs", () => {
  assert.equal(normalizePublishPath("src/stays/index.njk"), "/stays/");
  assert.equal(normalizePublishPath("_site/property-management/vacation-rental-management-fees-florida/index.html"), "/property-management/vacation-rental-management-fees-florida/");
  assert.equal(normalizePublishPath("src/llms.txt"), null);
});
