const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("Rainy Day uses selected C's shared Waterline activity frame", () => {
  const source = read("src/guides/rainy-day-activities-bradenton-sarasota.html");
  assert.match(source, /\{% extends "layouts\/guide-activity\.njk" %\}/,
    "the selected article must leave its legacy standalone design");
  const layout = read("src/_includes/layouts/guide-activity.njk");
  assert.match(layout, /guest-shell planning-guide activity-guide/,
    "the full page must keep Waterline design floors");
  assert.match(layout, /partials\/guest-header\.njk/);
  assert.match(layout, /partials\/guest-footer\.njk/);
  assert.match(layout, /partials\/analytics-ga4\.njk/);
  assert.doesNotMatch(source, /<style\b|\bstyle=|__prototype|preview-switcher/);
  assert.ok(source.indexOf("{% block guideComparison %}") < source.indexOf("{% block guideArticle %}"),
    "C keeps its full comparison available before the long article");
  assert.match(source, /partials\/guide-stay-here\.njk/,
    "the real property box must survive the raw-template prototype");
  for (const key of ['short', 'afternoon', 'home']) {
    assert.ok(source.includes(`data-plan="${key}"`));
    assert.ok(source.includes(`data-plan-panel="${key}"`));
  }
  assert.match(source, /data-placement="sticky_book_bar"/);
  assert.match(source, /data-placement="bottom_cta"/);
});

test("Rainy Day Where to stay box pairs The Coastal and Sarasota Luxe on a white v4 canvas", () => {
  const built = read("_site/guides/rainy-day-activities-bradenton-sarasota/index.html");
  assert.match(built, /class="guide-stay-here guide-stay-here--pair"/);
  assert.match(built, /data-guide-stay-here="coastal-stay,sarasota-luxe"/);
  assert.match(built, /data-guide-stay-here-card="coastal-stay"/);
  assert.match(built, /data-guide-stay-here-card="sarasota-luxe"/);
  assert.match(built, /href="\/properties\/coastal-stay\/#check-availability"/);
  assert.match(built, /href="\/properties\/sarasota-luxe\/#check-availability"/);
  assert.match(built, /src="\/images\/homes\/coastal-stay\/08\.webp"/);
  assert.match(built, /src="\/images\/homes\/sarasota-luxe\/03\.webp"/);
  assert.match(built, /aside\.guide-stay-here--pair\{[^}]*background:#FFFFFF/);

  const boxMatch = built.match(/<aside class="guide-stay-here guide-stay-here--pair"[\s\S]*?<\/aside>/);
  assert.ok(boxMatch, "pair Where to stay box should render");
  assert.doesNotMatch(boxMatch[0], /walkable|walking distance|walk to downtown|steps from/i);
  assert.doesNotMatch(boxMatch[0], /\d+\s*%|management fee|minimum fee/i);
  assert.match(boxMatch[0], /screened lanai/i);
  assert.match(boxMatch[0], /downtown Sarasota/i);

  const shellingBuilt = read("_site/guides/shelling-guide-florida/index.html");
  assert.doesNotMatch(shellingBuilt, /guide-stay-here--pair/);
  assert.match(shellingBuilt, /data-guide-stay-here="river-house"/);
});

test("Rainy Day page-ledger entry records frozen 2026-11-30 baseline and 4w/12w re-checks", () => {
  const ledger = JSON.parse(read("docs/status/page-ledger.json"));
  const entry = ledger.pages.find((page) => page.route === "/guides/rainy-day-activities-bradenton-sarasota/");
  assert.ok(entry, "page-ledger.json must track /guides/rainy-day-activities-bradenton-sarasota/");
  assert.equal(entry.verdictDue, "2026-12-28");
  assert.equal(entry.finalVerdictDue, "2027-02-22");
  assert.match(entry.baseline, /80 clicks/);
  assert.match(entry.baseline, /position 8/i);
  assert.match(entry.baseline, /17 clicks/);
  assert.equal(entry.verdict, null);
});
