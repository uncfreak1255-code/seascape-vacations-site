"use strict";

// Amenity rows on a home's page. Slugs come from property data only (the same
// lists that feed the page's JSON-LD amenityFeature); this file adds a plain
// title and an icon name from partials/ui-icon.njk per known slug. Pool heat is
// a paid option at most homes, so the row says "Private pool" and the heat terms
// stay in the page FAQ.

// label, icon, sheet category (Seascape labels; Airbnb-style grouping, not scraped)
const AMENITIES = {
  "private-heated-pool": ["Private pool", "pool", "Outdoor"],
  pool: ["Pool", "pool", "Outdoor"],
  "hot-tub-spa": ["Hot tub / spa", "hot-tub", "Bathroom"],
  "hot-tub": ["Hot tub", "hot-tub", "Bathroom"],
  spa: ["Spa", "hot-tub", "Bathroom"],
  "private-dock": ["Private dock", "dock", "Outdoor"],
  dock: ["Dock", "dock", "Outdoor"],
  waterfront: ["Waterfront", "waves", "Scenic views"],
  "game-room": ["Game room", "game-room", "Entertainment"],
  "outdoor-kitchen": ["Outdoor kitchen", "kitchen", "Outdoor"],
  "fast-wifi": ["Fast WiFi", "wifi", "Internet and office"],
  "single-level": ["Single-level layout", "house", "Home features"],
  "outdoor-living": ["Outdoor living", "outdoor", "Outdoor"],
  grill: ["Grill", "grill", "Outdoor"],
  "outdoor-grill": ["Outdoor grill", "grill", "Outdoor"],
  "fenced-yard": ["Fenced yard", "fence", "Outdoor"],
  "kid-friendly": ["Kid friendly", "family", "Family"],
  downtown: ["Downtown access", "location", "Home features"],
  "putting-green": ["Putting green", "golf", "Outdoor"],
  "smart-tv": ["Smart TV", "tv", "Entertainment"],
  "pickleball-court": ["Pickleball court", "sports", "Outdoor"]
};

const CATEGORY_ORDER = [
  "Scenic views",
  "Bathroom",
  "Outdoor",
  "Entertainment",
  "Internet and office",
  "Family",
  "Home features"
];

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
        icon: known ? known[1] : "check",
        category: known ? known[2] : "Home features"
      };
    });
}

// Full-sheet list: category headings with the same rows the page shows.
function propertyAmenityGroups(property) {
  const groups = new Map();
  for (const item of propertyAmenityItems(property)) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  return CATEGORY_ORDER.filter((label) => groups.has(label)).map((label) => ({
    label,
    items: groups.get(label)
  }));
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

// "Things to know": a note's first sentence is its bold title, the rest its grey line, with the icon of the first thing it names (Airbnb-style rows). The words stay as written.
const NOTE_ICONS = [
  [/\bparking\b|\bdriveway\b|\bcars?\b/i, "car"],
  [/\bdock\b|\bboat\b/i, "dock"],
  [/\bpool\b/i, "pool"],
  [/\bhot tubs?\b|\bspa\b/i, "hot-tub"],
  [/\bsteps?\b/i, "house"],
  [/\bbedrooms?\b/i, "bed"],
  [/\bguests?\b/i, "guests"],
  [/\bquiet hours\b|\bparties\b/i, "moon"],
  [/\bcheck-?out\b/i, "clock"],
  [/\bnear\b/i, "location"]
];
function noteParts(text) {
  const value = String(text || "").trim();
  const match = value.match(/^(.+?[.?!])\s+(.+)$/);
  let best = null;
  for (const [pattern, icon] of NOTE_ICONS) {
    const at = value.search(pattern);
    if (at > -1 && (!best || at < best.at)) best = { at, icon };
  }
  return { title: match ? match[1] : value, rest: match ? match[2] : "", icon: best ? best.icon : "info" };
}

// "Bedroom 1: one king bed" or "Bunk room — Two bunk beds." becomes a room name and its beds.
function roomParts(text) {
  const value = String(text || "").trim();
  const match = value.match(/^(.{1,40}?)(?::\s+|\s+—\s+)(.+)$/);
  if (!match) return { name: value, beds: "" };
  return { name: match[1], beds: match[2].replace(/^./, (c) => c.toUpperCase()) };
}

// The phone page shows the home's own photos: beside a highlight, and in a row of rooms.
// A caption is the photo's alt text after "<home> — ".
function photoCaption(photo) {
  const alt = String((photo && photo.alt) || "");
  const at = alt.indexOf(" — ");
  return (at > -1 ? alt.slice(at + 3) : alt).trim();
}

// Feature words only, so "green bedding" or a "pool table" never stands in for a putting green or a pool.
const FEATURE_WORDS = new Set(["pool", "spa", "hottub", "dock", "boat", "waterfront", "putting", "golf", "basketball", "hoop", "pickleball", "court", "game", "arcade", "dining", "outdoor", "yard", "turf", "patio", "lanai", "grill", "kitchen", "volleyball"]);
function featureWords(text) {
  const words = String(text || "").toLowerCase()
    .replace(/pool tables?/g, "pooltable").replace(/hot tubs?/g, "hottub").replace(/putting greens?/g, "putting")
    .match(/[a-z]+/g) || [];
  return new Set(words.filter((word) => FEATURE_WORDS.has(word)));
}

// For each highlight, the photo whose caption shares the most feature words with it, or null (the icon stays).
// A photo is used once; on a tie the earlier photo wins.
function highlightPhotos(highlights, photos) {
  const used = new Set();
  return (highlights || []).map((text) => {
    const wanted = featureWords(text);
    let best = null;
    let bestScore = 0;
    for (const photo of photos || []) {
      if (used.has(photo.src)) continue;
      const have = featureWords(photoCaption(photo));
      const score = [...wanted].filter((word) => have.has(word)).length;
      if (score > bestScore) { best = photo; bestScore = score; }
    }
    if (best) used.add(best.src);
    return best;
  });
}

// Up to eight photos with their captions, each caption once, leaving out the opening photo.
function roomPhotos(photos) {
  const seen = new Set();
  return (photos || []).slice(1).filter((photo) => {
    const key = photoCaption(photo).toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 8).map((photo) => ({ ...photo, caption: photoCaption(photo) }));
}

// One card per sleeping room: name, beds, and the best matching bedroom/bunk photo when we have one.
function sleepingRooms(rooms, photos) {
  const bedPhotos = (photos || []).filter((photo) => /\b(bed|bunk|sleep)/i.test(photoCaption(photo)));
  const used = new Set();
  return (rooms || []).map((room) => {
    const parts = roomParts(room);
    const name = parts.name.toLowerCase();
    let photo = null;
    for (const candidate of bedPhotos) {
      if (used.has(candidate.src)) continue;
      const cap = photoCaption(candidate).toLowerCase();
      const numbered = name.match(/bedroom\s*(\d+)/);
      if (numbered && new RegExp(`bedroom\\s*${numbered[1]}\\b`).test(cap)) {
        photo = candidate;
        break;
      }
      if (/bunk/.test(name) && /bunk/.test(cap)) {
        photo = candidate;
        break;
      }
      if (/primary|king/.test(name) && /primary|king/.test(cap)) {
        photo = candidate;
        break;
      }
    }
    if (!photo) photo = bedPhotos.find((candidate) => !used.has(candidate.src)) || null;
    if (photo) used.add(photo.src);
    return { name: parts.name, beds: parts.beds, photo };
  });
}

module.exports = {
  propertyAmenityItems,
  propertyAmenityGroups,
  highlightIcon,
  noteParts,
  roomParts,
  photoCaption,
  highlightPhotos,
  roomPhotos,
  sleepingRooms,
  AMENITIES,
  CATEGORY_ORDER
};
