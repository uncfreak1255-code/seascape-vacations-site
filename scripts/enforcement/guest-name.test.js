const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { guestFirstName } = require("../guest-name");

const projectRoot = path.resolve(__dirname, "../..");
const properties = require("../../src/_data/properties-fallback.json");

test("guest names keep the first name only, in normal case", () => {
  assert.equal(guestFirstName("Tracy Bunce"), "Tracy");
  assert.equal(guestFirstName("ANN MARIE GIUDICE"), "Ann");
  assert.equal(guestFirstName("  bryce  Mewhorter "), "Bryce");
  assert.equal(guestFirstName("mary-jo o'neil"), "Mary-Jo");
  assert.equal(guestFirstName("McDonald Smith"), "McDonald");
  assert.equal(guestFirstName("DeShawn Lee"), "DeShawn");
  assert.equal(guestFirstName(""), "Guest");
  assert.equal(guestFirstName(undefined), "Guest");
});

// The home page review strip and the stay pages still show the source name: changing those
// search-driven templates needs a search brief first (scripts/enforcement/search-brief-gate.js).
test("home pages, the reviews page and their structured data show first names only", () => {
  const fullNames = [];
  for (const home of properties) for (const review of home.guestFacts?.reviews || []) if (/\s/.test(review.author.trim())) fullNames.push(review.author);
  assert.ok(fullNames.length >= 12, "the review data should still carry the source names");
  const pages = ["reviews/index.html", ...properties.map((home) => `properties/${home.slug}/index.html`)];
  for (const page of pages) {
    const file = path.join(projectRoot, "_site", page);
    assert.ok(fs.existsSync(file), `${page} must be built first`);
    const html = fs.readFileSync(file, "utf8").toLowerCase();
    for (const name of fullNames) assert.equal(html.includes(name.toLowerCase()), false, `${page} publishes the full name ${name}`);
  }
});
