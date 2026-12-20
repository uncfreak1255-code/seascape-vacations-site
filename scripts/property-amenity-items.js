"use strict";

const { inventory, definitions, extras } = require("./amenity-inventory");

// label, icon, sheet category (Seascape labels; Airbnb-style grouping, not scraped)
const AMENITIES = {
  "private-heated-pool": ["Private pool", "pool", "Outdoor"],
  pool: ["Pool", "pool", "Outdoor"],
  "hot-tub-spa": ["Hot tub / spa", "hot-tub", "Outdoor"],
  "hot-tub": ["Hot tub", "hot-tub", "Outdoor"],
  spa: ["Spa", "hot-tub", "Outdoor"],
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

for (const [id, meta] of Object.entries(definitions)) {
  AMENITIES[(extras.has(id) ? "hub-" : "ha-") + id] = meta;
}

const CATEGORY_ORDER = [
  "Scenic views",
  "Outdoor",
  "Kitchen and dining",
  "Bedroom and laundry",
  "Bathroom",
  "Heating and cooling",
  "Parking and access",
  "Home safety",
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
  const items = kept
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
  return inventory(property, items);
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

// Ordered by the guest decision for each home. Match the reviewed inventory
// exactly so a pool table, indoor kitchen or grilling utensils cannot qualify.
const CLAY_ICONS = {
  "Private pool": "private-pool",
  "Pool": "private-pool",
  "Private dock": "boat-dock",
  "Hot tub / spa": "hot-tub",
  "Putting green": "putting-green",
  "Game room": "game-room",
  "Outdoor kitchen": "outdoor-kitchen",
  "Grill": "outdoor-grill",
  "Pickleball court": "pickleball"
};
const kitchen = ["Private pool", "Hot tub / spa", "Outdoor kitchen", "Grill"];
const highlights = {
  "dockside-dreams": ["Private pool", "Private dock", "Hot tub / spa", "Grill"],
  "the-oasis": ["Private pool", "Hot tub / spa", "Putting green", "Game room"],
  "sarasota-luxe": kitchen,
  "bradenton-pool-home": kitchen,
  "river-house": ["Private pool", "Hot tub / spa", "Game room", "Grill"],
  "blue-house": ["Private pool", "Pickleball court", "Game room", "Grill"],
  "coastal-stay": ["Private pool", "Hot tub / spa", "Pickleball court", "Putting green"],
  "relaxing-oasis": ["Pool", "Putting green", "Game room", "Grill"]
};

function propertyHighlights(property) {
  const selected = highlights[property.slug];
  if (!selected) throw new Error('Review highlights for ' + property.slug);
  const items = propertyAmenityItems(property);
  const titles = {
    Pool: "Above-ground pool",
    "Hot tub / spa": property.slug === "the-oasis" ? "2 hot tubs" : "Hot tub",
    "Pickleball court": "Pickleball",
    Grill: "Outdoor grill"
  };
  return selected.map(label => {
    if (!CLAY_ICONS[label] || !items.some(item => item.label === label)) {
      throw new Error(property.slug + ": unverified highlight " + label);
    }
    return { title: titles[label] || label, clayIcon: CLAY_ICONS[label] };
  });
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

// A caption is the photo's alt text after "<home> — ".
function photoCaption(photo) {
  const alt = String((photo && photo.alt) || "");
  const at = alt.indexOf(" — ");
  return (at > -1 ? alt.slice(at + 3) : alt).trim();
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

// True when this room itself sleeps on bunks — not when the bed line only mentions another bunk room.
function isBunkArrangement(name, beds) {
  if (/\bbunk/.test(name)) return true;
  return /\bbunk beds?\b|\bbunk configuration\b|\b(?:twin|full|queen|king)-over-|\bbunk with\b/i.test(beds);
}

// Score a sleeping-room → photo match. 0 means unverified: keep the bed icon instead of guessing.
function sleepingPhotoScore(parts, photo) {
  const name = parts.name.toLowerCase();
  const beds = parts.beds.toLowerCase();
  const room = `${name} ${beds}`;
  const cap = photoCaption(photo).toLowerCase();
  const roomIsBunk = isBunkArrangement(name, beds);
  const capIsBunk = /\bbunk/.test(cap);
  // A bunk room and a bunk photo must agree; never show the other bed type.
  if (roomIsBunk !== capIsBunk) return 0;

  let score = 0;
  const numbered = name.match(/bedroom\s*(\d+)/);
  if (numbered) {
    if (new RegExp(`bedroom\\s*${numbered[1]}\\b`).test(cap)) score += 100;
    else if (/bedroom\s*\d+/.test(cap)) return 0;
  }
  // Hostaway often labels the first suite "Primary"; Bedroom 1 is that room when the name is numbered.
  if (/primary/.test(cap) && (/primary/.test(name) || /^bedroom\s*1\b/.test(name))) score += 80;
  if (/\b(detached|suite)\b/.test(name) && /\b(detached|suite|sleeping space)\b/.test(cap)) score += 80;
  if (roomIsBunk && capIsBunk) score += 70;
  // A crib or a two-bed room is a unique visual match; never borrow those photos for a single bed.
  if (/\bcrib\b/.test(beds) && /\bcrib\b/.test(cap)) score += 80;
  if (/\bcrib\b/.test(cap) && !/\bcrib\b/.test(beds)) return 0;
  if (/\btwo beds?\b/.test(cap) && /\btwo\b.+\bbeds?\b/.test(beds)) score += 60;
  if (/\btwo beds?\b/.test(cap) && !/\btwo\b.+\bbeds?\b/.test(beds)) return 0;
  if (/\bqueen\b/.test(room) && /\bqueen\b/.test(cap)) score += 50;
  if (/\bking\b/.test(room) && /\bking\b/.test(cap)) score += 50;
  if (/\btwin\b/.test(room) && /\btwin\b/.test(cap)) score += 40;
  if (/\bfull\b/.test(room) && /\bfull\b/.test(cap) && !roomIsBunk) score += 40;
  return score;
}

// Airbnb "Where you'll sleep" photos, used when the site caption is generic.
// Same-bed rooms whose site numbers do not match Airbnb stay interchangeable.
const SLEEPING_PHOTO_ASSIGNMENTS = {
  "dockside-dreams": {
    "Bedroom 2": "/images/homes/dockside-dreams/28.webp",
    "Bedroom 3": "/images/homes/dockside-dreams/31.webp",
    "Bedroom 4": "/images/homes/dockside-dreams/24.webp"
  },
  "the-oasis": {
    "Bedroom 2": "/images/homes/the-oasis/23.webp",
    "Bedroom 4": "/images/homes/the-oasis/25.webp"
  },
  "sarasota-luxe": {
    "Bedroom 1": "/images/homes/sarasota-luxe/18.webp",
    "Bedroom 2": "/images/homes/sarasota-luxe/07.webp",
    "Bedroom 3": "/images/homes/sarasota-luxe/04.webp"
  },
  "river-house": {
    "Bedroom 1": "/images/homes/river-house/17.webp",
    "Bedroom 2": "/images/homes/river-house/14.webp",
    "Bedroom 3": "/images/homes/river-house/25.webp"
  },
  "bradenton-pool-home": {
    "Bedroom 2": "/images/homes/bradenton-pool-home/15.webp"
  }
};

// River House king and queen shots stay off the curated gallery (#1308).
const SLEEPING_EXTRA_PHOTOS = {
  "/images/homes/river-house/17.webp": {
    src: "/images/homes/river-house/17.webp",
    sourceUrl: "https://bookingenginecdn.hostaway.com/listing/51916-135880-Jluyx39g6SUT5ptLznYnKQF--JJeMA2oOn--7P6kHfXz0-6762100a90ffb",
    alt: "River House — King bedroom with blue bedding",
    width: 1400,
    height: 933
  },
  "/images/homes/river-house/25.webp": {
    src: "/images/homes/river-house/25.webp",
    sourceUrl: "https://bookingenginecdn.hostaway.com/listing/51916-135880-2EdnBP5NgblNV4--JgxLOmuakAHoNsyi3sS12FPvGPVY-676210755edc4",
    alt: "River House — Queen bedroom with striped bedding",
    width: 1400,
    height: 934
  }
};

function homeSlugFromPhotos(photos) {
  const src = photos && photos[0] && photos[0].src;
  const match = String(src || "").match(/\/images\/homes\/([^/]+)\//);
  return match ? match[1] : null;
}

function sleepingPhotoPool(photos) {
  const pool = [...(photos || [])];
  const seen = new Set(pool.map((photo) => photo.src));
  const slug = homeSlugFromPhotos(photos);
  const assigned = SLEEPING_PHOTO_ASSIGNMENTS[slug] || {};
  for (const src of Object.values(assigned)) {
    if (seen.has(src)) continue;
    const extra = SLEEPING_EXTRA_PHOTOS[src];
    if (extra) {
      pool.push(extra);
      seen.add(src);
    }
  }
  return pool;
}

// One card per sleeping room: caption match first, then a verified Airbnb room photo.
function sleepingRooms(rooms, photos) {
  const pool = sleepingPhotoPool(photos);
  const bedPhotos = pool.filter((photo) => /\b(bed|bunk|sleep)/i.test(photoCaption(photo)));
  const bySrc = new Map(pool.map((photo) => [photo.src, photo]));
  const assigned = SLEEPING_PHOTO_ASSIGNMENTS[homeSlugFromPhotos(photos)] || {};
  const used = new Set();
  return (rooms || []).map((room) => {
    const parts = roomParts(room);
    let photo = null;
    let best = 0;
    for (const candidate of bedPhotos) {
      if (used.has(candidate.src)) continue;
      const score = sleepingPhotoScore(parts, candidate);
      if (score > best) {
        photo = candidate;
        best = score;
      }
    }
    // Require a verified match; an unmatched room keeps the bed icon.
    if (best < 50) photo = null;
    if (!photo) {
      const src = assigned[parts.name];
      const candidate = src && bySrc.get(src);
      if (candidate && !used.has(candidate.src)) photo = candidate;
    }
    if (photo) used.add(photo.src);
    return { name: parts.name, beds: parts.beds, photo };
  });
}

module.exports = {
  propertyAmenityItems,
  propertyAmenityGroups,
  propertyHighlights,
  CLAY_ICONS,
  noteParts,
  roomParts,
  photoCaption,
  roomPhotos,
  sleepingRooms,
  SLEEPING_PHOTO_ASSIGNMENTS,
  AMENITIES,
  CATEGORY_ORDER
};
