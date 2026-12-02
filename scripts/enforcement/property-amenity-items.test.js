"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { propertyAmenityItems, highlightIcon, roomParts, AMENITIES } = require("../property-amenity-items");
const { AMENITY_LABELS } = require("../regenerate-property-surfaces");

const root = path.resolve(__dirname, "..", "..");
const properties = require(path.join(root, "src", "_data", "properties-fallback.json"));
const iconSource = ["ui-icon.njk", "ui-icon-more.njk"].map((file) => fs.readFileSync(path.join(root, "src", "_includes", "partials", file), "utf8")).join("\n");

test("every amenity slug on a published home has a plain title and a known icon", () => {
  for (const property of properties) {
    const items = propertyAmenityItems(property);
    for (const item of items) {
      assert.ok(AMENITIES[item.slug], `${property.slug}: add "${item.slug}" to scripts/property-amenity-items.js`);
      assert.ok(iconSource.includes(`name == "${item.icon}"`), `${property.slug}: icon "${item.icon}" is missing from ui-icon.njk and ui-icon-more.njk`);
    }
    const labels = items.map((item) => item.label);
    assert.equal(new Set(labels).size, labels.length, `${property.slug}: duplicate amenity rows ${labels.join(", ")}`);
  }
});

test("a plain slug is dropped when its specific partner is listed", () => {
  const items = propertyAmenityItems({ amenities: ["pool", "private-heated-pool", "hot-tub", "hot-tub-spa"], marketing_amenities: ["pool"] });
  assert.deepEqual(items.map((item) => item.slug), ["private-heated-pool", "hot-tub-spa"]);
});

test("pet-friendly shows only when pets are approved case by case", () => {
  assert.deepEqual(propertyAmenityItems({ amenities: ["pet-friendly"], guestFacts: { pets: { status: "no" } } }), []);
  assert.equal(propertyAmenityItems({ amenities: ["pet-friendly"], guestFacts: { pets: { status: "approval" } } }).length, 1);
});

test("the pool row does not promise pool heat", () => {
  const labels = properties.flatMap((property) => propertyAmenityItems(property).map((item) => item.label.toLowerCase()));
  assert.ok(labels.length > 0);
  assert.ok(labels.every((label) => !label.includes("heated")), "heat terms stay in the page FAQ");
});

test("page rows say what the JSON-LD and llms.txt labels say, except the pool row", () => {
  // The structured data keeps "private heated pool"; the visible row stays quiet about heat (paid option at most homes).
  const INTENTIONAL = new Set(["private-heated-pool"]);
  const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const [slug, [label]] of Object.entries(AMENITIES)) {
    // The structured-data side falls back to the slug itself for a slug it has no label for.
    const schemaLabel = AMENITY_LABELS[slug] || slug.replace(/[-_]+/g, " ");
    if (!INTENTIONAL.has(slug)) assert.equal(plain(label), plain(schemaLabel), `${slug}: page says "${label}", structured data says "${schemaLabel}"`);
  }
});

test("water, pool and spa lead the list and a plain slug keeps its partner's place", () => {
  const items = propertyAmenityItems({ amenities: ["game-room", "pickleball-court", "pool"], marketing_amenities: ["private-heated-pool", "waterfront"] });
  assert.deepEqual(items.map((item) => item.slug), ["waterfront", "private-heated-pool", "game-room", "pickleball-court"]);
});

test("each highlight gets the icon of the first feature it names, and the icon exists", () => {
  assert.equal(highlightIcon("Private Pool & Spa"), "pool");
  assert.equal(highlightIcon("Fenced Turf Yard & Outdoor Dining"), "fence");
  assert.equal(highlightIcon("Closest Home to IMG Academy"), "location");
  assert.equal(highlightIcon("Something new"), "check");
  assert.equal(highlightIcon("Courtyard and pool table"), "check");
  assert.equal(highlightIcon("Nearby beaches"), "check");
  for (const home of properties) {
    for (const highlight of home.highlights || []) {
      const icon = highlightIcon(highlight);
      assert.match(iconSource, new RegExp(`name == "${icon}"`), `${home.slug}: no icon named ${icon}`);
    }
  }
});

test("each room splits into a name and its beds without losing words", () => {
  assert.deepEqual(roomParts("Bedroom 1: two twin-over-full bunk beds"), { name: "Bedroom 1", beds: "Two twin-over-full bunk beds" });
  assert.deepEqual(roomParts("Bunk room — Two bunk beds."), { name: "Bunk room", beds: "Two bunk beds." });
  assert.deepEqual(roomParts("Loft with a sofa bed"), { name: "Loft with a sofa bed", beds: "" });
  for (const home of properties) {
    for (const room of home.guestFacts?.sleeping || []) {
      const parts = roomParts(room);
      assert.ok(parts.name && parts.beds, `${home.slug}: "${room}" should name a room and its beds`);
      assert.equal(room.toLowerCase().replace(/[:—\s]+/g, " "), `${parts.name} ${parts.beds}`.toLowerCase().replace(/[:—\s]+/g, " "));
    }
  }
});
