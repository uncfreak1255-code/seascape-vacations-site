const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { guestFirstName } = require("../guest-name");

const projectRoot = path.resolve(__dirname, "../..");
const properties = require("../../src/_data/properties-fallback.json");
const seoPages = require("../../src/_data/seoPages.json");

// Made-up names only: this repository is public, so tests never carry a real guest's name.
test("guest names keep the first name only, in normal case", () => {
  assert.equal(guestFirstName("Jamie Example"), "Jamie");
  assert.equal(guestFirstName("ANNA LEE SAMPLE"), "Anna");
  assert.equal(guestFirstName("  robin  Placeholder "), "Robin");
  assert.equal(guestFirstName("mary-jo o'neil"), "Mary-Jo");
  assert.equal(guestFirstName("McDonald Smith"), "McDonald");
  assert.equal(guestFirstName("DeShawn Lee"), "DeShawn");
  assert.equal(guestFirstName(""), "Guest");
  assert.equal(guestFirstName(undefined), "Guest");
});

// This repository is public, so the committed review data holds the first name only, written
// exactly as the site shows it. A guest's surname must never be committed, even if a template
// would hide it.
test("committed review data carries first names only", () => {
  const withSurname = [];
  for (const home of properties) {
    for (const review of home.guestFacts?.reviews || []) {
      const author = String(review.author || "");
      if (/\s/.test(author.trim()) || author !== guestFirstName(author)) withSurname.push(`${home.slug}: review dated ${review.date}`);
    }
  }
  assert.deepEqual(withSurname, [], "store each review author as guestFirstName(author)");
});

// seoPages.json still holds three full names on one stay page. Changing that file needs a search
// brief (scripts/enforcement/search-brief-gate.js), so it is tracked in issue #1271. This ceiling
// only goes down: lower it when those names are fixed, and never raise it.
const SEO_PAGE_FULL_NAME_CEILING = 3;

test("search page review data does not gain more full names", () => {
  let fullNames = 0;
  for (const group of Object.values(seoPages)) {
    for (const page of Array.isArray(group) ? group : []) {
      for (const review of page.reviewProof || []) {
        const author = String(review.name || review.author || "");
        if (/\s/.test(author.trim())) fullNames += 1;
      }
    }
  }
  assert.ok(fullNames <= SEO_PAGE_FULL_NAME_CEILING, `seoPages.json review names with a surname: ${fullNames}`);
});

test("home page, reviews page and home pages show one-word guest names", () => {
  // Each page set must show at least one name, so a changed class or markup cannot pass by matching nothing.
  const pageSets = [
    [["index.html"], /<figure><blockquote>[\s\S]*?<\/blockquote><figcaption>([^<·]*?)\s*·/g],
    [["reviews/index.html"], /class="g-reviews-name">([^<]*)</g],
    [properties.map((home) => `properties/${home.slug}/index.html`), /class="g-review-name">([^<]*)</g]
  ];
  for (const [pages, pattern] of pageSets) {
    let shown = 0;
    for (const page of pages) {
      const file = path.join(projectRoot, "_site", page);
      assert.ok(fs.existsSync(file), `${page} must be built first`);
      const html = fs.readFileSync(file, "utf8");
      for (const match of html.matchAll(pattern)) {
        shown += 1;
        assert.equal(/\s/.test(match[1].trim()), false, `${page} shows a guest name with a surname`);
      }
    }
    assert.ok(shown > 0, `no guest names found on ${pages[0]}${pages.length > 1 ? " and the other home pages" : ""}; the check's pattern may be stale`);
  }
});
