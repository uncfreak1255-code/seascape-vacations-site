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

// Soft-clay tile art for highlight rows (images/icons/clay/*.webp). First left-to-right match wins.
const CLAY_ICONS = [
  [/\bpickleball\b/i, "pickleball"],
  [/\bputting\b/i, "putting-green"],
  [/\bgame room\b|\barcade\b/i, "game-room"],
  [/\bwaterfront dock\b|\bdock\b/i, "boat-dock"],
  [/\bwaterfront\b/i, "waterfront-sunset"],
  [/\bhot tubs?\b|\bspa\b/i, "hot-tub"],
  [/\b(heated )?pools?\b|\babove-ground pool\b/i, "private-pool"],
  [/\b(downtown|location|armands|img academy|boat\s*ramp|near)\b/i, "location-map-pin"],
  [/\bbeach\b/i, "beach-umbrella"],
  [/\bpet\b/i, "pet-friendly"],
  [/\bwifi\b/i, "fast-wifi"],
  [/\bcheck-?in\b|\bkey\b/i, "self-check-in-key"]
];
function highlightClayIcon(text) {
  let best = null;
  for (const [pattern, icon] of CLAY_ICONS) {
    const at = String(text || "").search(pattern);
    if (at > -1 && (!best || at < best.at)) best = { at, icon };
  }
  return best ? best.icon : null;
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

const LOCATION_WORDS = /\b(downtown|location|sarasota|bradenton|armands|img|boat\s*ramp|near|closest|warner|bayou)\b/i;
const PROPER_WORDS = /\b(armands|img|warner|bayou|pickleball|putting|dock|spa|game room|downtown|hottub|hot tubs?|waterfront|turf|dining)\b/gi;

function splitSentences(text) {
  // Keep common abbreviations (St. Armands) together; also split fitNote clauses on ";".
  return String(text || "")
    .replace(/\b(St|Mr|Mrs|Ms|Dr)\./g, "$1\u2024")
    .split(/(?<=[.!;])\s+/)
    .map((part) => part.replace(/\u2024/g, ".").replace(/;$/, "").trim())
    .filter(Boolean);
}

function highlightCandidates(property) {
  const facts = property?.guestFacts || {};
  const tagline = String(facts.tagline || "").trim();
  const seen = new Set();
  const candidates = [];
  for (const part of [
    ...splitSentences(facts.fitNote),
    ...splitSentences(facts.summary),
    ...splitSentences(property?.description),
    tagline
  ]) {
    const key = part.toLowerCase();
    if (!part || seen.has(key)) continue;
    seen.add(key);
    candidates.push({ text: part, isTagline: Boolean(tagline) && key === tagline.toLowerCase() });
  }
  return { tagline, candidates };
}

// Score how well an existing sentence supports one highlight title versus the others.
function scoreHighlightDetail(title, candidate, otherTitles) {
  const text = typeof candidate === "string" ? candidate : candidate.text;
  if (!text) return 0;
  if (text.toLowerCase() === String(title || "").toLowerCase()) return 0;
  const wanted = featureWords(title);
  const have = featureWords(text);
  const lower = text.toLowerCase();
  const titleIsLocation = LOCATION_WORDS.test(title);
  let score = [...wanted].filter((word) => have.has(word)).length * 4;
  if (titleIsLocation && LOCATION_WORDS.test(text)) score += 8;
  const proper = String(title || "").toLowerCase().match(PROPER_WORDS) || [];
  for (const word of proper) {
    const needle = word.replace(/\s+/g, "");
    if (lower.replace(/\s+/g, "").includes(needle) || lower.includes(word)) score += 5;
  }
  // Prefer the sentence that names this highlight's features, not a sibling highlight's.
  // Location rows keep a lighter penalty so a boat-ramp sentence that also names the pool still wins.
  const foreignPenalty = titleIsLocation ? 1 : 3;
  for (const other of otherTitles || []) {
    const foreign = [...featureWords(other)].filter((word) => !wanted.has(word));
    score -= foreign.filter((word) => have.has(word)).length * foreignPenalty;
  }
  if (candidate && candidate.isTagline) score -= 6;
  return score;
}

// Real second line for a highlight from existing copy only. Empty when nothing matches.
function highlightDetail(highlight, property, options = {}) {
  const title = String(highlight || "").trim();
  if (!title) return "";
  const { candidates } = highlightCandidates(property);
  const otherTitles = options.otherTitles || (property?.highlights || []).filter((item) => item !== highlight);
  const used = options.used || new Set();
  let best = "";
  let bestScore = 0;
  for (const candidate of candidates) {
    if (used.has(candidate.text.toLowerCase())) continue;
    const score = scoreHighlightDetail(title, candidate, otherTitles);
    if (score > bestScore) {
      best = candidate.text;
      bestScore = score;
    }
  }
  return bestScore > 0 ? best : "";
}

// Title + unique second line from existing copy + photo/icon. Never repeats a sentence or the tagline across rows.
function highlightRows(highlights, property) {
  const titles = (highlights || []).map((title) => String(title || "").trim()).filter(Boolean);
  const photos = highlightPhotos(titles, property?.photography?.photos);
  const { tagline, candidates } = highlightCandidates(property);
  const taglineKey = tagline.toLowerCase();

  // Rank every title×sentence pair, then greedily assign each sentence once.
  const pairs = [];
  titles.forEach((title, index) => {
    const others = titles.filter((item) => item !== title);
    for (const candidate of candidates) {
      const score = scoreHighlightDetail(title, candidate, others);
      if (score > 0) pairs.push({ index, title, text: candidate.text, isTagline: candidate.isTagline, score });
    }
  });
  pairs.sort((a, b) => b.score - a.score || a.index - b.index);

  const details = new Array(titles.length).fill("");
  const used = new Set();
  for (const pair of pairs) {
    const key = pair.text.toLowerCase();
    if (details[pair.index] || used.has(key)) continue;
    details[pair.index] = pair.text;
    used.add(key);
  }

  // Tagline is a last resort for one row only. Prefer dropping a weak duplicate over repeating it.
  const taglineIndexes = details
    .map((detail, index) => (detail && detail.toLowerCase() === taglineKey ? index : -1))
    .filter((index) => index > -1);
  if (taglineIndexes.length > 1) {
    const keep = taglineIndexes
      .map((index) => ({
        index,
        score: scoreHighlightDetail(titles[index], { text: tagline, isTagline: true }, titles.filter((item) => item !== titles[index]))
      }))
      .sort((a, b) => b.score - a.score)[0].index;
    for (const index of taglineIndexes) {
      if (index !== keep) details[index] = "";
    }
  }

  const rows = titles.map((title, index) => ({
    title,
    detail: details[index],
    // Clay tile replaces the feature photo when a matching clay icon exists.
    clayIcon: highlightClayIcon(title),
    photo: photos[index] || null,
    icon: highlightIcon(title)
  }));

  // When a row has no distinct second line and another row already carries the only shared sentence/tagline, omit it.
  const keptDetails = new Set(rows.map((row) => row.detail.toLowerCase()).filter(Boolean));
  return rows.filter((row, index) => {
    if (row.detail) return true;
    const others = titles.filter((item) => item !== row.title);
    const onlyTagline = candidates.some((candidate) => {
      if (!candidate.isTagline) return false;
      return scoreHighlightDetail(row.title, candidate, others) > 0;
    });
    const hadUnique = candidates.some((candidate) => {
      if (candidate.isTagline) return false;
      return scoreHighlightDetail(row.title, candidate, others) > 0 && !keptDetails.has(candidate.text.toLowerCase());
    });
    // Keep title-only rows when they still name a distinct feature; drop only tagline-only leftovers.
    if (onlyTagline && !hadUnique && rows.some((other, otherIndex) => otherIndex !== index && other.detail)) {
      return false;
    }
    return true;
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

// One card per sleeping room: name, beds, and a verified bedroom/bunk photo when the caption matches.
function sleepingRooms(rooms, photos) {
  const bedPhotos = (photos || []).filter((photo) => /\b(bed|bunk|sleep)/i.test(photoCaption(photo)));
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
    if (photo) used.add(photo.src);
    return { name: parts.name, beds: parts.beds, photo };
  });
}

module.exports = {
  propertyAmenityItems,
  propertyAmenityGroups,
  highlightIcon,
  highlightClayIcon,
  highlightDetail,
  highlightRows,
  noteParts,
  roomParts,
  photoCaption,
  highlightPhotos,
  roomPhotos,
  sleepingRooms,
  AMENITIES,
  CATEGORY_ORDER
};
