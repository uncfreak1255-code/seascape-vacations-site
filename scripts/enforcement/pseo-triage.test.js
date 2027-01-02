const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const seoPages = require("../../src/_data/seoPages.json");
const seoGovernance = require("../../src/_data/seoGovernance.js");

const rootDir = path.resolve(__dirname, "../..");
const triagePath = path.join(rootDir, "docs/portfolio/pseo-inventory-triage.md");
const redirectsPaths = ["src/_redirects", "scripts/redirects/retired-stays"].map((file) => path.join(rootDir, file));

function redirectMap() {
  const redirects = new Map();
  const source = redirectsPaths.map((file) => fs.readFileSync(file, "utf8")).join("\n");
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 3 && parts[2] === "301") {
      redirects.set(parts[0], parts[1]);
    }
  }
  return redirects;
}

test("pSEO triage inventory covers generated stay and owner pages", () => {
  const triage = fs.readFileSync(triagePath, "utf8");
  const stayRecords = seoPages.vacationer || [];
  const ownerRecords = seoPages.owner || [];
  const totalRecords = stayRecords.length + ownerRecords.length;

  assert.match(triage, new RegExp(`All generated pSEO records: ${totalRecords}\\b`));
  assert.match(triage, new RegExp(`Stay records: ${stayRecords.length}\\b`));
  assert.match(triage, new RegExp(`Owner records: ${ownerRecords.length}\\b`));

  for (const page of stayRecords) {
    assert.match(triage, new RegExp(`/stays/${page.slug}/`), `missing stay page ${page.slug}`);
  }

  for (const page of ownerRecords) {
    assert.match(
      triage,
      new RegExp(`/property-management/${page.slug}/`),
      `missing owner page ${page.slug}`,
    );
  }
});

test("pSEO triage inventory preserves noindex and redirect classifications", () => {
  const triage = fs.readFileSync(triagePath, "utf8");

  for (const slug of seoGovernance.staysNoindexSlugs) {
    assert.match(
      triage,
      new RegExp(`/stays/${slug}/ \\| noindex \\|`),
      `missing noindex classification for ${slug}`,
    );
  }

  for (const page of seoPages.vacationer.filter((record) => record.rehomeTo)) {
    assert.match(
      triage,
      new RegExp(`/stays/${page.slug}/ -> ${page.rehomeTo.replace(/\//g, "\\/")} \\| redirect \\|`),
      `missing redirect classification for ${page.slug}`,
    );
  }
});

test("retired generated stay redirects do not also build pSEO stay pages", () => {
  const retiredGeneratedStaySlugs = [
    "holmes-beach-vacation-rentals",
  ];
  const generatedStaySlugs = new Set((seoPages.vacationer || []).map((record) => record.slug));
  const redirects = redirectMap();

  for (const slug of retiredGeneratedStaySlugs) {
    assert.equal(
      generatedStaySlugs.has(slug),
      false,
      `${slug} has direct redirects and must not also render as a generated stay page`,
    );
    assert.equal(
      redirects.get(`/stays/${slug}`),
      "/stays/vacation-rentals-near-anna-maria-island/",
      `${slug} must keep a direct 301 to the near-AMI canonical`,
    );
    assert.equal(
      redirects.get(`/stays/${slug}/`),
      "/stays/vacation-rentals-near-anna-maria-island/",
      `${slug}/ must keep a direct 301 to the near-AMI canonical`,
    );
  }
});

test("pSEO triage inventory documents the measured branch gate", () => {
  const triage = fs.readFileSync(triagePath, "utf8");

  assert.match(triage, /Current decision source: `docs\/status\/next-batch\.md`/);
  assert.match(
    triage,
    /Current reread status: read the exact status from `docs\/status\/next-batch\.md`/
  );
  assert.match(triage, /do not open a new owner, stay, guide, GEO, or SEO expansion branch/);
  assert.match(triage, /Regression exception: a tracked winner or money-page regression uses/);
  assert.equal(
    triage.includes("Current reread status: `fresh but below threshold`"),
    false,
    "generated triage should not duplicate volatile reread status"
  );
});
