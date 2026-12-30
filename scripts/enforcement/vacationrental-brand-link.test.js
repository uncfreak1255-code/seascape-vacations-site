const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const site = require("../../src/_data/site.json");
const fallbackProperties = require("../../src/_data/properties-fallback.json");
const staysPages = require("../../src/_data/staysPages");
const { extractJsonLdObjects } = require("./rendered-route-contract");
const { requireBuiltFile } = require("./fail-closed");

const ORG_ID = `${site.url}/#organization`;
const siteRoot = path.join(projectRoot, "_site");

function readBuilt(...parts) {
  return fs.readFileSync(path.join(siteRoot, ...parts), "utf8");
}

function assertBrandLinksOrganization(rental, label) {
  assert.equal(rental["@type"], "VacationRental", `${label} must stay typed as VacationRental`);
  assert.ok(rental["@id"] && String(rental["@id"]).endsWith("#rental"), `${label} must keep the #rental @id`);
  assert.equal(
    rental.brand && rental.brand["@id"],
    ORG_ID,
    `${label} brand.@id must equal the Organization @id (${ORG_ID})`
  );
  assert.equal("aggregateRating" in rental, false, `${label} must not invent aggregateRating`);
  assert.equal("reviewCount" in rental, false, `${label} must not invent reviewCount`);
}

test("source templates link VacationRental brand to the Organization @id", () => {
  const propertySchema = fs.readFileSync(
    path.join(projectRoot, "src/_includes/partials/property-schema.njk"),
    "utf8"
  );
  const stayItemList = fs.readFileSync(
    path.join(projectRoot, "src/_includes/partials/stay-itemlist-jsonld.njk"),
    "utf8"
  );

  assert.match(propertySchema, /"brand":\{"@id":"\{\{ site\.url \}\}\/#organization"\}/);
  assert.match(stayItemList, /"brand": \{"@id": "\{\{ site\.url \}\}\/#organization"\}/);
  assert.match(propertySchema, /#rental"/);
  assert.match(stayItemList, /#rental"/);
});

test("every built property page VacationRental brand points at Organization and parses cleanly", () => {
  assert.ok(fallbackProperties.length > 0, "expected published properties");

  for (const property of fallbackProperties) {
    const relativePath = `properties/${property.slug}/index.html`;
    const html = readBuilt("properties", property.slug, "index.html");
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(blocks.length > 0, `${relativePath} must emit JSON-LD`);

    for (const [, raw] of blocks) {
      assert.doesNotThrow(() => JSON.parse(raw), `${relativePath} JSON-LD must parse`);
    }

    const rentals = extractJsonLdObjects(html).filter((node) => node["@type"] === "VacationRental");
    assert.equal(rentals.length, 1, `${relativePath} must emit exactly one VacationRental`);
    assert.equal(rentals[0]["@id"], `${site.url}/properties/${property.slug}/#rental`);
    assertBrandLinksOrganization(rentals[0], relativePath);
  }
});

test("every built stays ItemList VacationRental brand points at Organization and parses cleanly", async () => {
  const pages = (await staysPages()).filter(
    (page) => Array.isArray(page.matchingProperties) && page.matchingProperties.length > 0
  );
  assert.ok(pages.length > 0, "expected stays pages with listed homes");

  let checked = 0;
  for (const page of pages) {
    const builtPath = requireBuiltFile(
      path.join(siteRoot, "stays", page.slug, "index.html"),
      "vacationrental-brand-link.test.js"
    );

    const html = fs.readFileSync(builtPath, "utf8");
    const relativePath = `stays/${page.slug}/index.html`;
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(blocks.length > 0, `${relativePath} must emit JSON-LD`);

    for (const [, raw] of blocks) {
      assert.doesNotThrow(() => JSON.parse(raw), `${relativePath} JSON-LD must parse`);
    }

    const itemList = extractJsonLdObjects(html).find((node) => node["@type"] === "ItemList");
    if (!itemList) continue;

    assert.ok(Array.isArray(itemList.itemListElement), `${relativePath} ItemList must list items`);
    for (const listItem of itemList.itemListElement) {
      checked += 1;
      assertBrandLinksOrganization(listItem.item, `${relativePath} item ${listItem.position}`);
    }
  }

  assert.ok(checked > 0, "no built stays ItemList VacationRental was checked; run npm run build first");
});

test("brand-link helper rejects a VacationRental missing the Organization brand", () => {
  assert.throws(
    () =>
      assertBrandLinksOrganization(
        {
          "@type": "VacationRental",
          "@id": `${site.url}/properties/dockside-dreams/#rental`,
        },
        "missing-brand fixture"
      ),
    /brand\.@id/
  );
});
