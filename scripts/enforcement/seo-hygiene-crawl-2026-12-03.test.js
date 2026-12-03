const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "../..");
const petGuide = fs.readFileSync(
  path.join(root, "src/guides/pet-friendly-anna-maria-island.html"),
  "utf8"
);
const propertiesCatalog = fs.readFileSync(path.join(root, "src/properties/index.njk"), "utf8");
const seoPages = JSON.parse(fs.readFileSync(path.join(root, "src/_data/seoPages.json"), "utf8"));
const ledger = JSON.parse(fs.readFileSync(path.join(root, "docs/status/page-ledger.json"), "utf8"));
const cities = new Set(
  require("../../src/_data/properties-fallback.json").map((property) => property.city)
);

test("pet-friendly AMI guide links the pet-stay URL with a trailing slash", () => {
  assert.equal(
    (petGuide.match(/href="(?:https:\/\/seascape-vacations\.com)?\/stays\/pet-friendly-vacation-rentals-bradenton\/"/g) || [])
      .length,
    2
  );
  assert.doesNotMatch(
    petGuide,
    /href="(?:https:\/\/seascape-vacations\.com)?\/stays\/pet-friendly-vacation-rentals-bradenton"/
  );
});

test("properties catalog title is distinct from the near-AMI stay title and names Bradenton/Sarasota", () => {
  const catalogTitleMatch = propertiesCatalog.match(/^pageTitle:\s*"([^"]+)"/m);
  assert.ok(catalogTitleMatch, "properties catalog must set pageTitle");
  const catalogTitle = catalogTitleMatch[1];
  assert.match(catalogTitle, /Bradenton/);
  assert.match(catalogTitle, /Sarasota/);
  assert.ok(catalogTitle.length <= 60, `catalog title is ${catalogTitle.length} chars`);

  const nearAmiStay = seoPages.vacationer.find(
    (page) => page.slug === "vacation-rentals-near-anna-maria-island"
  );
  assert.ok(nearAmiStay, "near-AMI stay page must exist in seoPages");
  const stayDocumentTitle = `${nearAmiStay.title} | Seascape Vacations`;
  assert.notEqual(catalogTitle, stayDocumentTitle);

  assert.deepEqual([...cities].sort(), ["Bradenton", "Sarasota"]);
  assert.ok(!cities.has("Anna Maria Island"));

  const entry = ledger.pages.find((page) => page.route === "/properties/");
  assert.ok(entry, "page-ledger.json must track the /properties/ title change");
  assert.deepEqual(entry.sources, ["src/properties/index.njk"]);
  assert.equal(entry.kind, "search-text");
});
