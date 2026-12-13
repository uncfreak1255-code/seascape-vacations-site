const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const site = require("../../src/_data/site.json");
const propertiesFallback = require("../../src/_data/properties-fallback.json");
const { extractJsonLdObjects } = require("./rendered-route-contract");

const ORG_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;
const CANONICAL_NAP = {
  name: site.name,
  legalName: site.legalName,
  telephone: site.phone,
  email: site.email,
  addressLocality: site.address.addressLocality,
  addressRegion: site.address.addressRegion,
  postalCode: site.address.postalCode,
  addressCountry: site.address.addressCountry,
};

function readBuilt(...parts) {
  return fs.readFileSync(path.join(projectRoot, "_site", ...parts), "utf8");
}

function typeList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function isSeascapeBusinessNode(node) {
  if (!node || typeof node !== "object") return false;
  const types = typeList(node["@type"]);
  if (!types.includes("Organization") && !types.includes("LocalBusiness")) return false;
  if (node["@id"] === ORG_ID) return true;
  if (node.name === site.name || node.name === site.author || node.legalName === site.legalName) return true;
  if (node.telephone === site.phone && node.email === site.email) return true;
  return false;
}

function collectNodes(value, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectNodes(item, out);
    return out;
  }
  if (!value || typeof value !== "object") return out;
  out.push(value);
  for (const nested of Object.values(value)) collectNodes(nested, out);
  return out;
}

function napFingerprint(node) {
  return {
    name: node.name,
    legalName: node.legalName,
    telephone: node.telephone,
    email: node.email,
    addressLocality: node.address && node.address.addressLocality,
    addressRegion: node.address && node.address.addressRegion,
    postalCode: node.address && node.address.postalCode,
    addressCountry: node.address && node.address.addressCountry,
  };
}

function assertBusinessNodesAgree(html, routeLabel) {
  const nodes = collectNodes(extractJsonLdObjects(html)).filter(isSeascapeBusinessNode);
  assert.ok(nodes.length > 0, `${routeLabel} must emit at least one Organization/LocalBusiness node`);

  for (const node of nodes) {
    if (Object.keys(node).length === 1 && node["@id"]) {
      assert.equal(node["@id"], ORG_ID, `${routeLabel} business refs must use ${ORG_ID}`);
      continue;
    }

    assert.equal(node["@id"], ORG_ID, `${routeLabel} business node must use canonical @id`);
    const nap = napFingerprint(node);
    for (const [key, expected] of Object.entries(CANONICAL_NAP)) {
      if (nap[key] === undefined) continue;
      assert.equal(nap[key], expected, `${routeLabel} ${key} must match site.json`);
    }
    assert.equal(
      Boolean(node.openingHoursSpecification),
      false,
      `${routeLabel} must not invent openingHoursSpecification`
    );
  }

  const fullNodes = nodes.filter((node) => node["@id"] === ORG_ID && node.name);
  assert.ok(fullNodes.length >= 1, `${routeLabel} must include the canonical organization node`);
  for (const node of fullNodes) {
    assert.deepEqual(napFingerprint(node), CANONICAL_NAP, `${routeLabel} canonical node NAP must match site.json`);
    assert.equal(node.logo, `${site.url}/logo-optimized.png`, `${routeLabel} canonical node must keep the logo`);
    assert.deepEqual(node.areaServed, ["Bradenton, FL", "Sarasota, FL"], `${routeLabel} areaServed must stay canonical`);
    assert.deepEqual(node.sameAs, site.sameAsLinks, `${routeLabel} sameAs must match site.json`);
  }
}

test("source templates keep one VacationRental @id fragment", () => {
  const propertySchema = fs.readFileSync(
    path.join(projectRoot, "src/_includes/partials/property-schema.njk"),
    "utf8"
  );
  const stayItemList = fs.readFileSync(
    path.join(projectRoot, "src/_includes/partials/stay-itemlist-jsonld.njk"),
    "utf8"
  );

  assert.match(propertySchema, /#rental"/);
  assert.match(stayItemList, /#rental"/);
  assert.equal(propertySchema.includes("#vacation-rental"), false);
  assert.equal(stayItemList.includes("#vacation-rental"), false);
});

test("built entity graph keeps one org identity and matching VacationRental ids", () => {
  const guideSample = "guides/best-time-visit-anna-maria-island/index.html";
  const researchSample = "research/gulf-coast-vacation-booking-trends-2026/index.html";
  const reviewsPage = "reviews/index.html";
  const homepage = "index.html";
  const aboutPage = "about-us/index.html";
  const propertyPage = "properties/dockside-dreams/index.html";
  const stayPage = "stays/bradenton-vacation-rentals-near-beaches/index.html";

  for (const relativePath of [homepage, aboutPage, reviewsPage, guideSample, researchSample]) {
    const html = readBuilt(...relativePath.split("/"));
    assertBusinessNodesAgree(html, relativePath);
  }

  const homeHtml = readBuilt("index.html");
  const website = extractJsonLdObjects(homeHtml).find((node) => node["@type"] === "WebSite");
  assert.ok(website, "homepage must emit WebSite");
  assert.equal(website["@id"], WEBSITE_ID);
  assert.equal(website.publisher["@id"], ORG_ID);

  const propertyHtml = readBuilt(...propertyPage.split("/"));
  const stayHtml = readBuilt(...stayPage.split("/"));
  const propertyRentals = extractJsonLdObjects(propertyHtml).filter((node) => node["@type"] === "VacationRental");
  assert.equal(propertyRentals.length, 1, "dockside-dreams must emit one VacationRental");
  assert.equal(propertyRentals[0]["@id"], `${site.url}/properties/dockside-dreams/#rental`);

  const stayItemList = extractJsonLdObjects(stayHtml).find((node) => node["@type"] === "ItemList");
  assert.ok(stayItemList, "stay collection must emit ItemList");
  const stayRentalIds = stayItemList.itemListElement.map((entry) => entry.item["@id"]);
  assert.ok(stayRentalIds.every((id) => typeof id === "string" && id.endsWith("#rental")));
  assert.ok(
    stayRentalIds.includes(`${site.url}/properties/dockside-dreams/#rental`),
    "stay ItemList must reuse the property VacationRental @id"
  );
  assert.equal(
    stayRentalIds.some((id) => id.endsWith("#vacation-rental")),
    false,
    "stay ItemList must not use the retired #vacation-rental fragment"
  );

  const relaxing = propertiesFallback.find((home) => home.slug === "relaxing-oasis");
  assert.ok(relaxing, "relaxing-oasis must remain in property data");
  const relaxingHtml = readBuilt("properties", "relaxing-oasis", "index.html");
  const relaxingRentals = extractJsonLdObjects(relaxingHtml).filter((node) => node["@type"] === "VacationRental");
  assert.equal(relaxingRentals.length, 1, "Relaxing Oasis publishes one VacationRental from its area-level coordinates");
  assert.equal(relaxingRentals[0]["@id"], `${site.url}/properties/relaxing-oasis/#rental`);
});
