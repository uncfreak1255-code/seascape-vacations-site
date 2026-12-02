"use strict";

// Amenity rows on a home's page. Slugs come from property data only (the same
// lists that feed the page's JSON-LD amenityFeature); this file adds a plain
// title and an icon name from partials/ui-icon.njk per known slug. Pool heat is
// a paid option at most homes, so the row says "Private pool" and the heat terms
// stay in the page FAQ.

const AMENITIES = {
  "private-heated-pool": ["Private pool", "pool"],
  pool: ["Pool", "pool"],
  "hot-tub-spa": ["Hot tub / spa", "hot-tub"],
  "hot-tub": ["Hot tub", "hot-tub"],
  spa: ["Spa", "hot-tub"],
  "private-dock": ["Private dock", "dock"],
  dock: ["Dock", "dock"],
  waterfront: ["Waterfront", "waves"],
  "game-room": ["Game room", "game-room"],
  "outdoor-kitchen": ["Outdoor kitchen", "kitchen"],
  "fast-wifi": ["Fast WiFi", "wifi"],
  "single-level": ["Single-level layout", "house"],
  "outdoor-living": ["Outdoor living", "outdoor"],
  grill: ["Grill", "grill"],
  "outdoor-grill": ["Outdoor grill", "grill"],
  "fenced-yard": ["Fenced yard", "fence"],
  "kid-friendly": ["Kid friendly", "family"],
  downtown: ["Downtown access", "location"],
  "putting-green": ["Putting green", "golf"],
  "smart-tv": ["Smart TV", "tv"],
  "pickleball-court": ["Pickleball court", "sports"]
};

// A plain slug is dropped when its more specific partner is also listed.
const SUPERSEDED_BY = {
  pool: "private-heated-pool",
  "hot-tub": "hot-tub-spa",
  spa: "hot-tub-spa",
  "outdoor-grill": "grill",
  dock: "private-dock"
};

function propertyAmenityItems(property) {
  const slugs = [...new Set([...(property.amenities || []), ...(property.marketing_amenities || [])])]
    .filter((slug) => slug !== "pet-friendly" || property.guestFacts?.pets?.status === "approval");
  const listed = new Set(slugs);
  return slugs
    .filter((slug) => !(SUPERSEDED_BY[slug] && listed.has(SUPERSEDED_BY[slug])))
    .map((slug) => {
      const known = AMENITIES[slug];
      return {
        slug,
        label: known ? known[0] : slug.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()),
        icon: known ? known[1] : "check"
      };
    });
}

module.exports = { propertyAmenityItems, AMENITIES };
