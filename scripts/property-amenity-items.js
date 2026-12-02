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

// Pool, water and spa lead the list; everything else keeps the order in property data.
const LEAD = ["waterfront", "private-heated-pool", "pool", "hot-tub-spa", "hot-tub", "spa", "private-dock", "dock"];

function propertyAmenityItems(property) {
  const slugs = [...new Set([...(property.amenities || []), ...(property.marketing_amenities || [])])]
    .filter((slug) => slug !== "pet-friendly" || property.guestFacts?.pets?.status === "approval");
  const listed = new Set(slugs);
  // A plain slug gives its place to the specific partner when both are listed.
  const kept = [];
  for (const slug of slugs) {
    const partner = SUPERSEDED_BY[slug];
    const use = partner && listed.has(partner) ? partner : slug;
    if (!kept.includes(use)) kept.push(use);
  }
  const rank = (slug) => (LEAD.includes(slug) ? LEAD.indexOf(slug) : LEAD.length);
  return kept
    .map((slug, index) => ({ slug, index }))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.index - b.index)
    .map(({ slug }) => {
      const known = AMENITIES[slug];
      return {
        slug,
        label: known ? known[0] : slug.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()),
        icon: known ? known[1] : "check"
      };
    });
}

// A highlight from property data gets the icon of the first feature it names; the words stay as written.
const HIGHLIGHT_ICONS = [
  [/\bpool\b(?! table)/i, "pool"],
  [/\bhot tubs?\b|\bspa\b/i, "hot-tub"],
  [/\bdock\b|\bboat\b/i, "dock"],
  [/\bwaterfront\b|\bwater\b/i, "waves"],
  [/\bpickleball\b|\bbasketball\b|\bcourt\b/i, "sports"],
  [/\bputting\b|\bgolf\b/i, "golf"],
  [/\bgames?\b|\bgame room\b/i, "game-room"],
  [/\bdining\b/i, "dining"],
  [/\bfenced?\b|\byard\b|\bturf\b/i, "fence"],
  [/\bdowntown\b|\bnear\b|\bclosest\b|\blocation\b/i, "location"]
];
function highlightIcon(text) {
  let best = null;
  for (const [pattern, icon] of HIGHLIGHT_ICONS) {
    const at = String(text || "").search(pattern);
    if (at > -1 && (!best || at < best.at)) best = { at, icon };
  }
  return best ? best.icon : "check";
}

// "Bedroom 1: one king bed" or "Bunk room — Two bunk beds." becomes a room name and its beds.
function roomParts(text) {
  const value = String(text || "").trim();
  const match = value.match(/^(.{1,40}?)(?::\s+|\s+—\s+)(.+)$/);
  if (!match) return { name: value, beds: "" };
  return { name: match[1], beds: match[2].replace(/^./, (c) => c.toUpperCase()) };
}

module.exports = { propertyAmenityItems, highlightIcon, roomParts, AMENITIES };
