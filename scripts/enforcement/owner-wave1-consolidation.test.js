const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..", "..");
const seoPages = require(path.join(root, "src/_data/seoPages.json"));
const retiredSlugs = [
  "vacation-rental-cleaning-services-florida",
  "vacation-rental-maintenance-florida",
  "vacation-rental-marketing-florida",
  "vacation-rental-guest-screening",
  "maximize-vacation-rental-income-florida",
  "increase-vacation-rental-bookings",
];

test("Owner Wave 1 retires six generated owner records", () => {
  for (const slug of retiredSlugs) {
    assert.equal(seoPages.owner.some((entry) => entry.slug === slug), false, `${slug} should be retired`);
  }
});

test("Owner Wave 1 records one-hop redirects and its ledger receipt", () => {
  const redirects = fs.readFileSync(path.join(root, "src/_redirects"), "utf8");
  const ledger = require(path.join(root, "docs/status/page-ledger.json"));
  const consolidations = require(path.join(root, "docs/status", ledger.consolidations));
  const wave = consolidations.consolidations.find((entry) => entry.wave === "Owner Wave 1");

  assert.ok(wave);
  assert.deepEqual(wave.routes, retiredSlugs.map((slug) => `/property-management/${slug}/`));
  for (const route of wave.routes) {
    assert.match(redirects, new RegExp(`^${route.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\s+/property-management/\\s+301$`, "m"));
  }
});
