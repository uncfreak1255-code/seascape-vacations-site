const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const fallbackProperties = require("../../src/_data/properties-fallback.json");
const { normalizeProperties } = require("../../src/_data/properties");
const staysPages = require("../../src/_data/staysPages");
const { requireBuiltFile } = require("./fail-closed");

const siteRoot = path.join(__dirname, "../../_site");

function extractJsonLdObjects(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((match) => {
      const parsed = JSON.parse(match[1]);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
}

function decimalPlaces(value) {
  const [, fraction = ""] = String(value).split(".");
  return fraction.length;
}

// Google's VacationRental rich result rejects a listing without coordinates, and
// one bad ListItem fails the whole /stays/ page, so every published home needs them.
test("every published home has schema coordinates and a postal code", () => {
  for (const property of normalizeProperties(fallbackProperties)) {
    assert.ok(Number.isFinite(property.latitude), `${property.slug} needs a schema latitude`);
    assert.ok(Number.isFinite(property.longitude), `${property.slug} needs a schema longitude`);
    assert.match(property.postalCode, /^\d{5}$/, `${property.slug} needs a schema postal code`);
  }
});

// Public pages are area-level only: never publish a house's exact Hostaway point.
test("every home's schema coordinates stay area-level (at most two decimals)", () => {
  const properties = normalizeProperties(fallbackProperties);
  assert.ok(properties.length >= 8, "expected every published home");
  for (const property of properties) {
    assert.ok(decimalPlaces(property.latitude) <= 2, `${property.slug} latitude ${property.latitude} must be rounded to about 1 km`);
    assert.ok(decimalPlaces(property.longitude) <= 2, `${property.slug} longitude ${property.longitude} must be rounded to about 1 km`);
  }
  for (const entry of fallbackProperties) {
    for (const key of ["latitude", "longitude"]) {
      if (entry[key] === undefined || entry[key] === null) continue;
      assert.ok(decimalPlaces(entry[key]) <= 2, `properties-fallback.json ${entry.slug} ${key} must be rounded to about 1 km`);
    }
  }
});

test("every home listed in a built stays ItemList carries coordinates and a postal code", async () => {
  const pages = (await staysPages()).filter((page) => Array.isArray(page.matchingProperties) && page.matchingProperties.length);
  assert.ok(pages.length, "expected stays pages with listed homes");
  let checked = 0;
  for (const page of pages) {
    const builtPath = requireBuiltFile(
      path.join(siteRoot, "stays", page.slug, "index.html"),
      "property-schema-geo.test.js"
    );
    const html = fs.readFileSync(builtPath, "utf8");
    // Google requires 5+ decimal places; check the raw literal because JSON.parse drops trailing zeros.
    assert.doesNotMatch(html, /"(latitude|longitude)":\s*-?\d+(\.\d{0,4})?[,\s}]/, `/stays/${page.slug}/ has a coordinate under 5 decimals`);
    const itemList = extractJsonLdObjects(html).find((item) => item["@type"] === "ItemList");
    if (!itemList) continue;
    for (const { item } of itemList.itemListElement) {
      checked += 1;
      assert.ok(Number.isFinite(item.latitude), `/stays/${page.slug}/ ${item.name} is missing latitude`);
      assert.ok(Number.isFinite(item.longitude), `/stays/${page.slug}/ ${item.name} is missing longitude`);
      assert.match(String(item.address?.postalCode || ""), /^\d{5}$/, `/stays/${page.slug}/ ${item.name} is missing postalCode`);
    }
  }
  assert.ok(checked > 0, "no built stays ItemList was checked; run npm run build first");
});

test("every property page writes VacationRental coordinates with at least five decimals", () => {
  for (const property of fallbackProperties) {
    const html = fs.readFileSync(path.join(siteRoot, "properties", property.slug, "index.html"), "utf8");
    // Raw literal, because JSON.parse drops the trailing zeros of a padded area-level point.
    assert.match(html, /"latitude":-?\d+\.\d{5,}[,}]/, `${property.slug} latitude needs 5+ decimals`);
    assert.match(html, /"longitude":-?\d+\.\d{5,}[,}]/, `${property.slug} longitude needs 5+ decimals`);
  }
});
