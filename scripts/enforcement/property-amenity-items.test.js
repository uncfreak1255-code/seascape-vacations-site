"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { propertyAmenityItems, propertyAmenityGroups, highlightIcon, highlightClayIcon, highlightRows, noteParts, roomParts, highlightPhotos, roomPhotos, sleepingRooms, photoCaption, AMENITIES, CATEGORY_ORDER } = require("../property-amenity-items");
const propertyLocations = require("../../src/_data/propertyLocations");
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

test("each note splits into a title and a grey line without losing words, with a known icon", () => {
  assert.deepEqual(noteParts("Driveway parking only. Ask us about boat size and vehicle or trailer fit before booking."), { title: "Driveway parking only.", rest: "Ask us about boat size and vehicle or trailer fit before booking.", icon: "car" });
  assert.deepEqual(noteParts("Planning for 9–12 guests? Confirm the group size with us before booking."), { title: "Planning for 9–12 guests?", rest: "Confirm the group size with us before booking.", icon: "guests" });
  assert.deepEqual(noteParts("The pool and spa cannot be heated at the same time."), { title: "The pool and spa cannot be heated at the same time.", rest: "", icon: "pool" });
  assert.equal(noteParts("Quiet hours are 10 pm to 8 am. No parties or smoking.").icon, "moon");
  assert.equal(noteParts("Something new.").icon, "info");
  for (const property of properties) {
    for (const note of property.guestFacts?.considerations || []) {
      const parts = noteParts(note);
      assert.equal([parts.title, parts.rest].filter(Boolean).join(" "), note, `${property.slug}: ${note}`);
      assert.ok(iconSource.includes(`name == "${parts.icon}"`), `${property.slug}: icon "${parts.icon}" is missing`);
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

test("highlight rows keep real titles and only add a second line from existing copy", () => {
  const luxe = properties.find((home) => home.slug === "sarasota-luxe");
  const rows = highlightRows(luxe.highlights, luxe);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].title, "Downtown Location");
  assert.match(rows[0].detail, /downtown Sarasota/i);
  assert.equal(rows[0].photo, null);
  assert.equal(rows[1].title, "Near St. Armands");
  assert.match(rows[1].detail, /St\. Armands/i);
  for (const home of properties) {
    for (const row of highlightRows(home.highlights, home)) {
      assert.ok(row.title, `${home.slug}: missing highlight title`);
      assert.ok(row.icon, `${home.slug}: missing highlight icon`);
      if (!row.detail) continue;
      const haystack = [home.guestFacts?.fitNote, home.guestFacts?.tagline, home.guestFacts?.summary, home.description].join(" ");
      assert.ok(haystack.includes(row.detail), `${home.slug}: invented detail "${row.detail}"`);
    }
  }
});

test("highlight rows prefer a clay tile when a matching soft-clay icon exists", () => {
  assert.equal(highlightClayIcon("Private Pool & Spa"), "private-pool");
  assert.equal(highlightClayIcon("Waterfront Dock"), "boat-dock");
  assert.equal(highlightClayIcon("Downtown Location"), "location-map-pin");
  assert.equal(highlightClayIcon("Basketball Hoop & Putting Green"), "putting-green");
  assert.equal(highlightClayIcon("Something unknown"), null);
  for (const home of properties) {
    for (const row of highlightRows(home.highlights, home)) {
      if (!row.clayIcon) continue;
      assert.match(row.clayIcon, /^[a-z0-9-]+$/, `${home.slug}: bad clay slug ${row.clayIcon}`);
    }
  }
});

test("every published home has a neighborhood map centered away from any house coordinate", () => {
  for (const home of properties) {
    const location = propertyLocations[home.slug];
    assert.ok(location, `${home.slug}: missing propertyLocations entry`);
    assert.ok(location.areaLabel, `${home.slug}: missing area label`);
    assert.ok(location.mapSrc.startsWith("/images/maps/"), `${home.slug}: mapSrc ${location.mapSrc}`);
    assert.ok(fs.existsSync(path.join(root, location.mapSrc.slice(1))), `${home.slug}: missing ${location.mapSrc}`);
    assert.notEqual(location.driveTime, "About 15 minutes to Anna Maria Island");
    if (home.latitude != null && home.longitude != null) {
      const dLat = Math.abs(location.center.lat - home.latitude);
      const dLng = Math.abs(location.center.lng - home.longitude);
      assert.ok(dLat > 0.002 || dLng > 0.002, `${home.slug}: map center too close to house`);
    }
  }
});

test("highlight second lines stay unique and do not repeat the tagline across rows", () => {
  const dockside = properties.find((home) => home.slug === "dockside-dreams");
  const docksideRows = highlightRows(dockside.highlights, dockside);
  assert.equal(docksideRows.length, 2);
  assert.notEqual(docksideRows[0].detail, docksideRows[1].detail);
  assert.notEqual(docksideRows[0].detail, dockside.guestFacts.tagline);
  assert.notEqual(docksideRows[1].detail, dockside.guestFacts.tagline);
  assert.match(docksideRows.find((row) => /pool/i.test(row.title)).detail, /pool/i);
  assert.match(docksideRows.find((row) => /dock/i.test(row.title)).detail, /dock|waterfront|water/i);

  for (const home of properties) {
    const rows = highlightRows(home.highlights, home);
    const details = rows.map((row) => row.detail).filter(Boolean);
    assert.equal(new Set(details.map((detail) => detail.toLowerCase())).size, details.length, `${home.slug}: repeated detail ${details.join(" | ")}`);
    const taglineHits = details.filter((detail) => detail === home.guestFacts?.tagline);
    assert.ok(taglineHits.length <= 1, `${home.slug}: tagline used more than once`);
  }
});

test("a highlight shows the home's own photo of that feature, or keeps its icon", () => {
  const photos = [
    { src: "/a.webp", alt: "Home — Pool and patio at dusk" },
    { src: "/b.webp", alt: "Home — Game room with a pool table" },
    { src: "/c.webp", alt: "Home — Queen bedroom with green and blue bedding" },
    { src: "/d.webp", alt: "Home — Putting green beside the basketball hoop" },
    { src: "/e.webp", alt: "Home — Dock seating" }
  ];
  const picked = highlightPhotos(["Private Pool & Spa", "Waterfront Dock", "Basketball Hoop & Putting Green", "Downtown Location"], photos);
  assert.deepEqual(picked.map((photo) => photo && photo.src), ["/a.webp", "/e.webp", "/d.webp", null]);
  // A pool table is not a pool, green bedding is not a putting green, and a photo is used once.
  assert.deepEqual(highlightPhotos(["Pool & Spa", "Putting green"], photos.slice(1, 3)), [null, null]);
  assert.deepEqual(highlightPhotos(["Private pool", "Large pool"], photos.slice(0, 1)).map((photo) => photo && photo.src), ["/a.webp", null]);
  for (const home of properties) {
    const chosen = highlightPhotos(home.highlights, home.photography.photos).filter(Boolean);
    assert.equal(new Set(chosen.map((photo) => photo.src)).size, chosen.length, `${home.slug}: a photo repeats`);
  }
});

test("the room photo row shows each caption once and leaves out the opening photo", () => {
  assert.equal(photoCaption({ alt: "Dockside Dreams — Kitchen" }), "Kitchen");
  assert.equal(photoCaption({ alt: "Living room with a sofa" }), "Living room with a sofa");
  for (const home of properties) {
    const rooms = roomPhotos(home.photography.photos);
    const captions = rooms.map((photo) => photo.caption.toLowerCase());
    assert.ok(rooms.length >= 3 && rooms.length <= 8, `${home.slug}: ${rooms.length} room photos`);
    assert.equal(new Set(captions).size, captions.length, `${home.slug}: a caption repeats`);
    assert.ok(!rooms.some((photo) => photo.src === home.photography.photos[0].src), `${home.slug}: the opening photo repeats`);
  }
});

test("amenity rows carry a known category and the sheet groups keep every row once", () => {
  for (const [slug, meta] of Object.entries(AMENITIES)) {
    assert.ok(CATEGORY_ORDER.includes(meta[2]), `${slug}: category "${meta[2]}" is not in CATEGORY_ORDER`);
  }
  for (const property of properties) {
    const items = propertyAmenityItems(property);
    const groups = propertyAmenityGroups(property);
    assert.ok(groups.length > 0, `${property.slug}: expected amenity groups`);
    const flat = groups.flatMap((group) => group.items.map((item) => item.slug));
    assert.deepEqual(flat.sort(), items.map((item) => item.slug).sort());
    for (const item of items) {
      assert.ok(item.category, `${property.slug}: ${item.slug} missing category`);
      assert.ok(CATEGORY_ORDER.includes(item.category), `${property.slug}: unknown category ${item.category}`);
    }
  }
});

test("sleeping cards keep every room and assign each bedroom photo at most once", () => {
  const sample = sleepingRooms(
    ["Bedroom 1: one king bed", "Bedroom 2: one queen bed", "Bunk room — Two bunk beds."],
    [
      { src: "/a.webp", alt: "Home — Primary bedroom with king bed" },
      { src: "/b.webp", alt: "Home — Bedroom 2 with queen bed" },
      { src: "/c.webp", alt: "Home — Bunk room" },
      { src: "/d.webp", alt: "Home — Kitchen" }
    ]
  );
  assert.equal(sample.length, 3);
  assert.equal(sample[0].name, "Bedroom 1");
  // Bedroom 1 matches the primary king caption by bed type; Bedroom 2 and the bunk room match by number/name.
  assert.equal(sample[0].photo.src, "/a.webp");
  assert.equal(sample[1].photo.src, "/b.webp");
  assert.equal(sample[2].photo.src, "/c.webp");
  assert.equal(new Set(sample.map((room) => room.photo && room.photo.src).filter(Boolean)).size, 3);
  for (const home of properties) {
    const rooms = sleepingRooms(home.guestFacts?.sleeping || [], home.photography.photos);
    assert.equal(rooms.length, (home.guestFacts?.sleeping || []).length, home.slug);
    const srcs = rooms.map((room) => room.photo && room.photo.src).filter(Boolean);
    assert.equal(new Set(srcs).size, srcs.length, `${home.slug}: a sleeping photo repeats`);
    for (const room of rooms) {
      assert.ok(room.name && room.beds, `${home.slug}: incomplete sleeping card`);
      if (!room.photo) continue;
      const name = room.name.toLowerCase();
      const beds = room.beds.toLowerCase();
      const cap = photoCaption(room.photo).toLowerCase();
      // Match sleepingPhotoScore: a shared-bathroom mention of a bunk room is not a bunk arrangement.
      const roomIsBunk = /\bbunk/.test(name) || /\bbunk beds?\b|\bbunk configuration\b|\b(?:twin|full|queen|king)-over-|\bbunk with\b/i.test(beds);
      const capIsBunk = /\bbunk/.test(cap);
      assert.equal(roomIsBunk, capIsBunk, `${home.slug}: ${room.name} paired with "${cap}"`);
    }
  }
});

test("an unmatched sleeping room keeps the bed icon instead of borrowing another bedroom photo", () => {
  const rooms = sleepingRooms(
    ["Bedroom 1: one king bed with ensuite bathroom", "Bedroom 4: two full-over-full bunk beds"],
    [
      { src: "/bunk.webp", alt: "River House — Bunk room with two full-over-full bunk beds" },
      { src: "/king.webp", alt: "River House — Bedroom with white bedding and shuttered windows" }
    ]
  );
  assert.equal(rooms[0].photo, null);
  assert.equal(rooms[1].photo.src, "/bunk.webp");
});

test("verified captions map two-bed, crib, primary and named king/queen rooms without borrowing", () => {
  const twoBed = sleepingRooms(
    ["Bedroom 1: two queen beds", "Bedroom 2: one queen bed and one sofa bed", "Bedroom 3: one king bed"],
    [
      { src: "/two.webp", alt: "Home — Bedroom with two beds" },
      { src: "/king.webp", alt: "Home — Bedroom 3 with king bed" },
      { src: "/other.webp", alt: "Home — Bedroom" }
    ]
  );
  assert.equal(twoBed[0].photo.src, "/two.webp");
  assert.equal(twoBed[1].photo, null);
  assert.equal(twoBed[2].photo.src, "/king.webp");

  const crib = sleepingRooms(
    ["Bedroom 2: one king bed", "Bedroom 3: one king bed and a crib"],
    [
      { src: "/crib.webp", alt: "Home — Bedroom 3 with king bed and crib" },
      { src: "/king.webp", alt: "Home — Bedroom" }
    ]
  );
  assert.equal(crib[0].photo, null);
  assert.equal(crib[1].photo.src, "/crib.webp");

  const primary = sleepingRooms(
    ["Bedroom 1: one king bed", "Bedroom 2: one queen bed"],
    [{ src: "/primary.webp", alt: "Home — Primary bedroom with doors beside the screened pool" }]
  );
  assert.equal(primary[0].photo.src, "/primary.webp");
  assert.equal(primary[1].photo, null);

  // A two-bed caption must not land on a one-bed room.
  const noBorrow = sleepingRooms(
    ["Bedroom 1: one king bed", "Bedroom 2: two full beds"],
    [{ src: "/two.webp", alt: "Home — Bedroom with two beds" }]
  );
  assert.equal(noBorrow[0].photo, null);
  assert.equal(noBorrow[1].photo.src, "/two.webp");
});

test("every Hostaway flag has a reviewed disposition for the correct listing", () => {
  const { homes, labels } = require("../hostaway-amenities.json");
  const { definitions, accounted } = require("../amenity-inventory");
  const excluded = Object.values(accounted).flat();
  assert.deepEqual(Object.keys(homes).sort(), properties.map(p => p.slug).sort());
  for (const home of properties) {
    const { ids, listingId } = homes[home.slug];
    assert.equal(listingId, String(home.listingId));
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) {
      assert.ok(labels[id]);
      assert.equal(Number(Boolean(definitions[id])) + Number(excluded.includes(id)), 1, home.slug + " " + id);
    }
    const rows = propertyAmenityItems(home);
    assert.deepEqual(propertyAmenityGroups(home).flatMap(g => g.items).sort((a,b) => a.slug.localeCompare(b.slug)),
      [...rows].sort((a,b) => a.slug.localeCompare(b.slug)));
    assert.equal(new Set(rows.map(x => x.label)).size, rows.length);
    assert.ok(rows.length >= 8);
    assert.throws(() => propertyAmenityItems({...home, listingId: "other"}), /mismatch/);
    const pool = rows.find(row => /^(Private pool|Pool)$/.test(row.label));
    assert.match(pool.detail, ["coastal-stay","relaxing-oasis"].includes(home.slug) ? /heat included/i : /costs extra/);
    if (home.slug === "dockside-dreams") assert.match(rows.find(r => r.label === "Private dock").detail, /No fishing/);
    if (home.slug === "coastal-stay") assert.ok(rows.some(r => r.label === "Basketball hoop"));
    if (home.slug === "relaxing-oasis") assert.ok(!rows.some(r => /\bspa\b|fire pit|balcony/i.test(r.label)));
  }
});
