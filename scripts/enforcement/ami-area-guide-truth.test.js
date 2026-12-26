"use strict";

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..", "..");
const source = fs.readFileSync(
  path.join(root, "src", "guides", "anna-maria-island-area-guide", "index.html"),
  "utf8"
);
const llms = fs.readFileSync(path.join(root, "src", "llms.txt"), "utf8");
const fallback = require("../../src/_data/properties-fallback.json");
const { readPageLedger } = require("./page-ledger");
const ledger = readPageLedger();

const TITLE = "Anna Maria Island Vacation Rentals | Nearby Pool Homes";

function assertTruthfulAmiSnippet(title, description) {
  if (!title) {
    throw new Error("title is required");
  }
  if (!description) {
    throw new Error("meta description is required");
  }
  assert.doesNotMatch(title, /luxury beach homes/i);
  assert.doesNotMatch(title, /on-island/i);
  assert.match(title, /^Anna Maria Island/i);
  assert.match(title, /nearby pool homes/i);
  assert.match(description, /mainland Bradenton/i);
  assert.match(description, /near Anna Maria Island/i);
  assert.doesNotMatch(description, /luxury beach homes/i);
  assert.doesNotMatch(description, /\d+\s*%/);
}

function assertNoFeeSavingBlurb(text) {
  if (!text) {
    throw new Error("llms blurb is required");
  }
  assert.doesNotMatch(text, /lower-fee|lower fee|save \d|platform fees/i);
  assert.match(text, /local team/i);
  assert.match(text, /complete checkout total/i);
  assert.match(text, /There is no fixed saving/);
}

test("AMI area-guide snippet names nearby pool homes, not luxury beach homes", () => {
  const title = source.match(/<title>([^<]*)<\/title>/);
  const description = source.match(/<meta name="description" content="([^"]*)">/);
  const ogTitle = source.match(/property="og:title" content="([^"]*)"/);
  const twitterTitle = source.match(/name="twitter:title" content="([^"]*)"/);
  const h1 = source.match(/<h1 class="area-hero-title">([\s\S]*?)<\/h1>/);
  assert.ok(title, "title tag is present");
  assert.ok(description, "meta description is present");
  assert.ok(ogTitle, "og:title is present");
  assert.ok(twitterTitle, "twitter:title is present");
  assert.ok(h1, "H1 is present");

  assert.equal(title[1], TITLE);
  assert.equal(ogTitle[1], TITLE);
  assert.equal(twitterTitle[1], TITLE);
  assert.match(h1[1], /Anna Maria Island/);
  assert.match(h1[1], /Nearby Pool Homes/);
  assertTruthfulAmiSnippet(title[1], description[1]);
  assert.ok(title[1].length <= 60, `title is ${title[1].length} characters`);
  assert.ok(description[1].length <= 160, `meta description is ${description[1].length} characters`);
  assert.ok(description[1].length >= 120, `meta description is ${description[1].length} characters`);

  const cities = new Set(fallback.map((item) => item.city));
  assert.ok(cities.has("Bradenton"));
  assert.ok(cities.has("Sarasota"));
  assert.equal(cities.has("Anna Maria Island"), false);
});

test("AMI area guide drops the unsourced stats strip and keeps the CTA sentinel", () => {
  assert.doesNotMatch(source, /US Beach Destination/);
  assert.doesNotMatch(source, /Daily[\s\S]{0,40}Dolphin Sightings/);
  assert.doesNotMatch(source, /Global Shelling/);
  assert.doesNotMatch(source, /Cond[eé] Nast Winner/);
  assert.match(source, /<div class="quick-stats" aria-hidden="true"><\/div>/);
});

test("AMI area guide body links book-direct and a stays page", () => {
  assert.match(
    source,
    /href="\/guides\/booking-direct-vacation-rentals\/">book direct<\/a>/
  );
  assert.match(source, /href="\/stays\/anna-maria-island-vacation-rentals\/"/);
  assert.match(source, /compare the complete checkout total/);
});

test("llms.txt AMI book-direct blurb matches the no-fixed-saving framing", () => {
  const block = llms.split("## Book Direct")[1]?.split("## Property Management")[0] || "";
  const line = block
    .split("\n")
    .find((row) => row.includes("/stays/book-direct-anna-maria-island/"));
  assert.ok(line, "AMI book-direct stays line is present");
  assertFeeSavingBlurbFailsEmpty();
  assertNoFeeSavingBlurb(line);
});

test("AMI area guide has a ranking-intended page-ledger entry", () => {
  const entry = ledger.pages.find((page) => page.route === "/guides/anna-maria-island-area-guide/");
  assert.ok(entry, "page-ledger.json must include the AMI area-guide route");
  assert.deepEqual(entry.sources, ["src/guides/anna-maria-island-area-guide/index.html"]);
  assert.equal(entry.pr, 1106);
  assert.equal(entry.shipped, null);
  assert.equal(entry.targetQuery, "anna maria island vacation rentals");
  assert.equal(entry.brief, "docs/briefs/2026-11-ami-area-guide-truth.md");
  assert.equal(entry.kind, "search-text");
  assert.match(entry.baseline, /1 click/);
  assert.match(entry.baseline, /1,831 impressions/);
  assert.match(entry.baseline, /position 9\.7/);
  assert.match(entry.note, /worse than 14\.7/);
});

test("AMI area guide uses the v4 page stylesheet and keeps the locked H1 markup", () => {
  const css = fs.readFileSync(path.join(root, "src", "css", "ami-area-guide.css"), "utf8");
  assert.match(source, /<h1 class="area-hero-title">Anna Maria Island<br>Nearby Pool Homes<\/h1>/);
  assert.match(source, /class="guest-site guest-shell ami-area-guide"/);
  assert.match(source, /href="\/css\/ami-area-guide\.css"/);
  assert.doesNotMatch(source, /fonts\.googleapis/);
  assert.doesNotMatch(source, /Playfair Display|Poppins/);
  assert.doesNotMatch(source, /#C9A962|#F5EED6|#FAF7EE|#F7E7CE|#F6F3EB/i);
  assertNoCream(css);
  assert.match(css, /var\(--g-sans\)/);
  assert.match(
    fs.readFileSync(path.join(root, "src", "css", "guest-fonts.css"), "utf8"),
    /--g-sans:"Plus Jakarta Sans"/
  );
  assert.match(css, /border-radius:16px/);
  assert.match(css, /\.area-hero\{[^}]*padding:0/);
  assert.doesNotMatch(css, /border-left:\s*\d+px\s+solid/);
  assertV4Restyle(source, css);
  assertAmiPolish(css);
  assertRestyleContractFailsEmpty();
});

test("empty snippet strings fail the AMI truth contract", () => {
  assert.throws(
    () => assertTruthfulAmiSnippet("", "Compare mainland Bradenton vacation homes near Anna Maria Island."),
    /title is required/
  );
  assert.throws(
    () => assertTruthfulAmiSnippet(TITLE, ""),
    /meta description is required/
  );
  assert.throws(
    () =>
      assertTruthfulAmiSnippet(
        "Anna Maria Island Vacation Rentals | Luxury Beach Homes",
        "Book luxury beach homes."
      ),
    /luxury beach homes/i
  );
});

function assertNoCream(css) {
  if (!css) throw new Error("guide css is required");
  assert.doesNotMatch(css, /champagne|#f7e7ce|#f5eed6|#faf7ee|#f6f3eb|#ebe4cc/i);
}

function assertV4Restyle(html, css) {
  if (!html) throw new Error("guide source is required");
  if (!css) throw new Error("guide css is required");
  assertNoCream(css);
}

function assertAmiPolish(css) {
  if (!css) throw new Error("guide css is required");
  assert.match(css, /clamp\(44px,5vw,72px\)\/1\.08/);
  assert.match(css, /\.section\{padding:60px 40px/);
  assert.match(css, /\.section\{padding:36px 20px\}/);
  assert.match(css, /hero-cta\{[^}]*border-radius:4px/);
  assert.match(css, /@media\(hover:hover\) and \(pointer:fine\)/);
  assert.match(css, /@media\(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)/);
  assert.match(css, /transform:scale\(var\(--g-press-scale,\.97\)\)/);
  assert.match(css, /transform:scale\(1\.03\)/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
  assert.match(
    css,
    /@media\(max-width:768px\)\{[\s\S]*?\.area-hero\{[^}]*height:auto;min-height:min\(52svh,440px\)/
  );
  assert.doesNotMatch(css, /transition:\s*all/);
  assert.doesNotMatch(css, /#d6eb85|#c9a962|#f7e7ce|#f5eed6|#faf7ee|#f6f3eb|#ebe4cc/i);
}

function assertRestyleContractFailsEmpty() {
  assert.throws(() => assertV4Restyle("", "x"), /guide source is required/);
  assert.throws(() => assertV4Restyle("x", ""), /guide css is required/);
  assert.throws(() => assertNoCream(""), /guide css is required/);
  assert.throws(() => assertNoCream(".x{background:#f7e7ce}"), /champagne|#f7e7ce/i);
  assert.throws(() => assertAmiPolish(""), /guide css is required/);
  assert.throws(() => assertAmiPolish(".x{color:red}"), /44px,5vw,72px/);
  assert.throws(
    () =>
      assertAmiPolish(
        ".x{font:600 clamp(44px,5vw,72px)/1.08}.section{padding:60px 40px}.section{padding:36px 20px}hero-cta{border-radius:4px}@media(hover:hover) and (pointer:fine){}@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){transform:scale(1.03)}transform:scale(var(--g-press-scale,.97))@media(prefers-reduced-motion:reduce){}@media(max-width:768px){.area-hero{height:min(52svh,440px)}}"
      ),
    /height:auto/
  );
}

function assertFeeSavingBlurbFailsEmpty() {
  assert.throws(() => assertNoFeeSavingBlurb(""), /llms blurb is required/);
  assert.throws(
    () => assertNoFeeSavingBlurb("Pool homes with lower-fee direct-booking paths instead of marketplace checkout"),
    /lower-fee|lower fee/i
  );
}
