"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const locations = require("../../src/_data/propertyLocations");

// Same static house coordinates property pages use for schema when Hostaway is offline.
const HOUSE = {
  "dockside-dreams": { lat: 27.4681853, lng: -82.6603068 },
  "the-oasis": { lat: 27.49016452, lng: -82.63729058 },
  "sarasota-luxe": { lat: 27.33519936, lng: -82.52189636 },
  "river-house": { lat: 27.51230049, lng: -82.62239838 },
  "bradenton-pool-home": { lat: 27.4726594, lng: -82.600671 },
  "blue-house": { lat: 27.50860514, lng: -82.63215404 },
  "coastal-stay": { lat: 27.4887612, lng: -82.6364131 },
  // Area-level schema point (#1235); the house itself is 0.42 mi from this map's center.
  "relaxing-oasis": { lat: 27.49, lng: -82.6 },
};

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
  assert.ok(Object.keys(HOUSE).length > 0, "house coordinates required");
  for (const [slug, house] of Object.entries(HOUSE)) {
    const row = locations[slug];
    assert.ok(row && row.center, `${slug}: missing map center`);
    const distance = miles(house, row.center);
    assert.ok(
      distance > 0.05,
      `${slug}: center too close to the house (${distance.toFixed(2)} mi); keep a privacy offset`
    );
    assert.ok(
      distance <= 1,
      `${slug}: house is ${distance.toFixed(2)} mi from map center; one-mile circle would miss it`
    );
  }
});
