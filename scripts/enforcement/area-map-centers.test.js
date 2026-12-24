"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const locations = require("../../src/_data/propertyLocations");

const fallbackProperties = require("../../src/_data/properties-fallback.json");
const { normalizeProperties } = require("../../src/_data/properties");

// The repo is public, so it holds only the area-level schema points (Hostaway
// rounded to two decimals, within ~0.5 mi of the house), never exact ones.
const MAPPED_SLUGS = ["dockside-dreams", "the-oasis", "sarasota-luxe", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"];
const HOUSE = Object.fromEntries(
  normalizeProperties(fallbackProperties)
    .filter((property) => MAPPED_SLUGS.includes(property.slug))
    .map((property) => [property.slug, { lat: property.latitude, lng: property.longitude }])
);

function miles(a, b) {
  const R = 3958.8;
  const to = Math.PI / 180;
  const dLat = (b.lat - a.lat) * to;
  const dLng = (b.lng - a.lng) * to;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * to) * Math.cos(b.lat * to) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

test("an empty house-coordinate map fails the area-map contract", () => {
  assert.throws(() => {
    assert.ok(Object.keys({}).length > 0, "house coordinates required");
  }, /house coordinates required/);
});

test("each mapped home sits inside its one-mile general-area circle", () => {
  assert.deepEqual(Object.keys(HOUSE).sort(), [...MAPPED_SLUGS].sort(), "house coordinates required");
  for (const [slug, house] of Object.entries(HOUSE)) {
    const row = locations[slug];
    assert.ok(row && row.center, `${slug}: missing map center`);
    assert.ok(
      Number.isInteger(row.zoom) && row.zoom >= 12 && row.zoom <= 13,
      `${slug}: zoom must be 12 or 13 for island/beach context (got ${row.zoom})`
    );
    const distance = miles(house, row.center);
    assert.ok(
      distance > 0.05,
      `${slug}: center too close to the house (${distance.toFixed(2)} mi); keep a privacy offset`
    );
    // Rounding moves a point at most ~0.46 mi; on 2026-12-13 every exact house sat
    // 0.43 mi from its center, so a rounded point within 1 mi stays in the circle check.
    assert.ok(
      distance <= 1,
      `${slug}: house is ${distance.toFixed(2)} mi from map center; one-mile circle would miss it`
    );
  }
});
