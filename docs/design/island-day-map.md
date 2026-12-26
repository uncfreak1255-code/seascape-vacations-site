# Island day map

The reader's job: know which beach to go to, and when, before touching
anything. The headline gives the answer. Each pin leads with the reason to go
("Before 10am"), not the name. Picking a pin glides the drawn island to that
beach and opens one card: the reason, checked facts, and two homes that fit,
with a plain line that our homes are on the mainland.

- Macros `islandDayMap(map, guideSlug)` and `islandDayMapNotes(map)` in
  `src/_includes/partials/island-day-map.njk`; copy and facts in
  `src/_data/islandDayMaps.js`; styles in `src/css/island-day-map.css`, with
  the drawing in `island-day-map-scene.css`; motion in
  `src/assets/js/island-day-map.js`.
- A guide opts in with `guideDayMap: <slug>`. The map carries the page's h1, the
  guide title becomes the first h2, and the static `islandMap` key map is not
  drawn a second time. The insets in each section stay.

Status `selected`: Sawyer chose it on December 23, 2026 from a working phone
and desktop preview. First page: the beaches guide
(`docs/briefs/2026-12-beach-day-map.md`). Each further page needs its own
question, its own checked facts and his approval.

Limits:

- Sea, sand, sun and dusk use `system.sky`. They live in the
  scene sheet, the only one the color checks let use them.
  Cards, pins, text and buttons use the normal palette.
- Pin positions come from `guidePlaces.json` and the shoreline from
  `islandOutline.json`. The OpenStreetMap credit stays on the map.
- A fact with no source is left out. Say where the nearest one is when that is
  known ("Use the ones at Manatee Beach").
- Homes are named only with claims in `src/_data/properties.js` or a recorded
  distance, and the mainland line always shows above them.
- The flight runs 0.85 to 1.8 seconds, only after a tap or click, and a new pick
  interrupts it. Keyboard use, Escape and reduced motion are immediate. Nothing
  moves on load or on scroll.
- Without the script, or if its file fails to load, the pins are links to the
  cards, listed under the map. The markup sets `dm-ready` before the cards are
  parsed, so the list never shows and then jumps away. Keep layout shift at 0.
- Opening a card scrolls the page just enough to show it, and the page can always
  be scrolled past it. `tests/visual/island-day-map.spec.js` holds this for a
  short phone, a sideways phone and a small laptop.
- Until the script arrives a pin still shows its card. On paper every card prints.
- Beside an open card the map credit sits clear of it, dark on white.
- The stage grows when a reader enlarges the text, so pins stay apart up to 150%
  on a phone. At 200% the phone labels still overlap; the cards and the written
  guide carry the same facts.
