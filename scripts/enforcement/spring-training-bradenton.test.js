const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const { assertNoHandTypedStayFacts, assertStayCapacityBindings } = require("../../src/_data/stayFacts");
const seoPages = require("../../src/_data/seoPages.json");
const catalog = require("../../src/_data/properties-fallback.json");

const SLUG = "spring-training-vacation-rentals-bradenton";
const DATES = [
  ["February 19, 2027", "Toronto Blue Jays"],
  ["February 20, 2027", "Detroit Tigers"],
  ["February 23, 2027", "Atlanta Braves"],
  ["February 24, 2027", "Boston Red Sox"],
  ["February 26, 2027", "Baltimore Orioles"],
  ["February 28, 2027", "Philadelphia Phillies"],
  ["March 3, 2027", "Atlanta Braves"],
  ["March 4, 2027", "Toronto Blue Jays"],
  ["March 7, 2027", "Minnesota Twins"],
  ["March 9, 2027", "Baltimore Orioles"],
  ["March 12, 2027", "Boston Red Sox"],
  ["March 13, 2027", "New York Yankees"],
  ["March 15, 2027", "Philadelphia Phillies"],
  ["March 17, 2027", "Tampa Bay Rays"],
  ["March 20, 2027", "Baltimore Orioles"]
];

function page() {
  const found = seoPages.vacationer.find((entry) => entry.slug === SLUG);
  assert.ok(found, `${SLUG} must exist in seoPages.vacationer`);
  return found;
}

function strings(value, found = []) {
  if (typeof value === "string") {
    found.push(value);
    return found;
  }
  if (Array.isArray(value)) {
    value.forEach((entry) => strings(entry, found));
    return found;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((entry) => strings(entry, found));
  }
  return found;
}

test("spring training stay page lists the 2027 LECOM slate without a drive time", () => {
  const stay = page();
  const copy = strings(stay).join("\n");

  assert.equal(stay.destination, "bradenton");
  assert.deepEqual(stay.matchingProperties, [
    "the-oasis",
    "dockside-dreams",
    "river-house",
    "blue-house",
    "relaxing-oasis",
    "coastal-stay",
    "bradenton-pool-home"
  ]);
  for (const slug of stay.matchingProperties) {
    const home = catalog.find((property) => property.slug === slug);
    assert.equal(home.city, "Bradenton", `${slug} must stay a Bradenton home`);
  }
  assert.equal(stay.matchingProperties.includes("sarasota-luxe"), false);

  assert.match(copy, /15 games/);
  assert.match(copy, /February 19, 2027 through March 20, 2027/);
  assert.match(copy, /not on Anna Maria Island/);
  assert.match(copy, /do not publish a drive time/i);
  assert.match(copy, /do not publish a distance/i);
  assert.match(copy, /Sarasota Luxe is in Sarasota/);
  assert.match(copy, /href="\/stays\/large-group-vacation-rentals-bradenton\/"/);
  assert.match(copy, /href="\/stays\/heated-pool-vacation-rentals-bradenton\/"/);
  assert.match(copy, /href="\/properties\/the-oasis\/#booking"/);
  assert.doesNotMatch(copy, /\{pool-heat:policy\}/);
  assert.doesNotMatch(copy, /\$40|\$280/);
  assert.doesNotMatch(copy, /\d+(?:\.\d+)?\s*(?:miles|minutes)\b/i);
  assert.doesNotMatch(copy, /[—–;]/);

  for (const [date, opponent] of DATES) {
    assert.match(copy, new RegExp(date.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(copy, new RegExp(opponent.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.equal((copy.match(/<li>/g) || []).length, 15);

  assert.doesNotThrow(() => assertNoHandTypedStayFacts(stay));
  assert.doesNotThrow(() => assertStayCapacityBindings(stay, catalog));
});

test("spring training ledger and prediction name the new route", () => {
  const root = path.resolve(__dirname, "../..");
  const ledger = JSON.parse(fs.readFileSync(path.join(root, "docs/status/page-ledger.json"), "utf8"));
  const predictions = JSON.parse(fs.readFileSync(path.join(root, "docs/status/page-ledger-predictions.json"), "utf8"));
  const route = `/stays/${SLUG}/`;
  const row = ledger.pages.find((entry) => entry.route === route);
  assert.ok(row, "page ledger must track the new stay");
  assert.equal(row.kind, "new-page");
  assert.equal(row.shipped, null);
  assert.equal(row.brief, "docs/briefs/2026-12-bradenton-spring-training-pirates.md");
  const prediction = predictions.predictions.find((entry) => entry.route === route);
  assert.ok(prediction, "predictions file must name the new stay");
  assert.equal(prediction.metric, "property-view-and-booking-clicks");
  assert.equal(prediction.earlyReadSeen, false);
});
