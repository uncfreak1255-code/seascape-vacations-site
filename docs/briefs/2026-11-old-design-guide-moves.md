# Brief: Old-Design Guide Moves

- lifecycle: active
- scope: move guides that still render the pre-Waterline design onto the shared
  planning frame (`docs/briefs/2026-10-guide-family-1-planning-frame.md` is the
  frame contract), one guide or small batch per PR. On 2026-11-14 Sawyer chose
  calm editorial variant A from three rendered desktop and mobile previews of the
  family guide and asked for every old-design guide to move. M1 moves the family
  guide. M2 moves the beaches, restaurants and fishing guides. M3 moves the noise
  rules, Siesta Key beach and snowbird guides. M4 moves the waterfront
  restaurants and Bradenton vs Tampa guides. M6 moves the where-to-stay guide.
  Later moves are added to this brief with their own swap list.

## Content Gate Inputs

Layout lane: no new public copy; the gate fields are recorded because the
content gate reads every active brief.

- persona: a parent planning an Anna Maria Island trip who needs beaches, activities and a place to stay without reading around a legacy page.
- primary keyword: family vacation Anna Maria Island (M1; each later move keeps its guide's existing keyword)
- secondary keywords: unchanged from each guide's current page
- audience pattern: answer first, numbered steps with a rail, then the booking kit.
- proof source: each guide's own published copy and sources; the move adds none.
- required internal links: /properties/, /guides/
- CTA target: the shared booking kit and sticky bar (`guide_book_direct_click` tracking)
- anti-claims: no new rate figures, no amenity or capacity claims, no review counts, no savings percentages beyond a page's existing copy.

## M1 family guide

- Source: `src/guides/family-vacation-anna-maria-island.html`.
- Frame additions (this brief extends the frame contract): `.pg-prose` (plain
  lists and sub-headings of a moved long read) and `.guide-packing` (the packing
  aside in `--pg-*` tokens). The frame sheet and layout comments point here.
- Images: one image style per page. Sawyer saw the first preview on 2026-11-14,
  said the old opening photograph and the painted packing illustration clash, and
  chose option 1 of three rendered fixes: the photograph is removed and the
  illustration is the page's only image. Later moves open with type; an
  illustration is added only where it explains the content beside it.
- Swap list: `docs/plans/2026-10-23-guide-family-1-swaps.md` -> "L5 swaps (family
  guide)". A text difference from main that is not listed there fails the move.
- Proof: title, meta description, keywords, canonical, og/twitter text and the
  four `application/ld+json` blocks are byte-identical between `origin/main` and
  the head; a word-level diff of the rendered body shows only the listed swaps.
- Not in M1: the mid-article "stay here" home box. It needs authored home copy
  traced to property truth, so it ships under its own copy-lane scope.

## M2 beaches, restaurants and fishing guides

- Sources: `src/guides/anna-maria-island-beaches.html`,
  `src/guides/best-restaurants-anna-maria-island.html`,
  `src/guides/fishing-guide-anna-maria-sarasota.html`.
- Why these three: they use the same legacy page shell as M1 and no open
  measurement window names them. `/guides/best-time-visit-anna-maria-island/`
  and `/guides/anna-maria-island-vs-siesta-key/` are the money-guide rescue
  pages in `docs/status/next-batch.md`; a layout move there would mix into
  their readback, so they wait for that window to close.
- Frame additions: `guideOgTitle` (optional; keeps a page's own og/twitter
  title when it differs from `pageTitle`). The frame sheet hides the booking
  kit's repeat-link row when a page lists no `repeatLinks`.
- Images: type-led opening, no image (the M1 rule). The opening photograph and
  the related-card thumbnails are dropped; the OG image is unchanged.
- Tables: five-column tables use `cost-table stack-table` so phones stack each
  row with its column label.
- Swap list: `docs/plans/2026-11-14-old-design-guide-swaps.md` -> "L6 swaps
  (beaches, restaurants, fishing)".
- Proof: same as M1. Title, description and og/twitter text match main after
  HTML entity decoding (the layout escapes `'` and `&`); the four JSON-LD
  blocks per page are byte-identical.

## M3 noise rules, Siesta Key beach and snowbird guides

- Sources: `src/guides/anna-maria-island-noise-ordinance-guide.html`,
  `src/guides/siesta-key-beach-guide.html`,
  `src/guides/snowbirds-guide-extended-stays-florida.html`.
- Why these three: same legacy shell as M1 and M2, and no open measurement
  window names them.
- Same rules as M2: type-led opening with no image, same words, `guideOgTitle`
  where the og title differs (noise, snowbirds).
- Swap list: `docs/plans/2026-11-14-old-design-guide-swaps.md` -> "L7 swaps
  (noise rules, Siesta Key beach, snowbirds)".
- Proof: as M2. Noise and snowbirds carry three JSON-LD blocks, Siesta Key four.
- Receipts of merged batches: M1 and M2 in
  `docs/plans/2026-11-14-old-design-guide-receipts.md`, M3 in
  `docs/plans/2026-11-15-old-design-guide-receipts-m3.md`.

## M4 waterfront restaurants and Bradenton vs Tampa guides

- Sources: `src/guides/best-waterfront-restaurants-with-boat-dock.html`,
  `src/guides/bradenton-vs-tampa-vacation-rentals.html`.
- Why these two: same legacy shell as M1 to M3, and no open measurement window
  names them.
- Same rules as M2: type-led opening with no image, same words, `guideOgTitle`
  where the og title differs (Bradenton vs Tampa).
- Bradenton vs Tampa opens with a "Quick Answer" box, not a TL;DR box; its text
  becomes the first intro paragraph and the label is dropped, as for TL;DR.
- Swap list: `docs/plans/2026-11-14-old-design-guide-swaps.md` -> "L8 swaps
  (waterfront restaurants, Bradenton vs Tampa)".
- Proof: as M2. Waterfront restaurants carries three JSON-LD blocks, Bradenton
  vs Tampa four.

## M5 waterfront restaurants pick cards

- Source: `src/guides/best-waterfront-restaurants-with-boat-dock.html` (steps
  01 to 03) and `.pick-*` rules in `src/css/planning-guide.css`.
- Why: Sawyer compared the moved guide with the dining guides sent to guests
  and asked for a higher-end, easier-to-scan page. He saw three rendered
  variants on 2026-11-15 and chose C (photo cards) on 2026-11-16.
- What changes: each of the seven restaurants becomes one card with its place
  label, name, the same description and the same docking note. A card whose
  docking note opens with a grade word shows that grade as a tag.
- Photos: a card may open with a `.pick-photo` figure. Only a real photograph
  of the named restaurant, with a recorded source and permission, may be used
  (`DESIGN.md` image rule). No photo ships in this move; the cards are text
  only until a photo is approved for each one. No placeholder is shown.
- Swap list: `docs/plans/2026-11-14-old-design-guide-swaps.md` -> "L9 swaps
  (waterfront restaurants pick cards)".
- Proof: head fields and the three JSON-LD blocks are byte-identical to main; a
  word-level diff of the rendered body shows only the listed swaps.
- Also in the M5 pull request: the phone `home` visual baseline is renewed. The
  phone homepage changed on main (vertical home browsing) without a new
  baseline, so the visual gate failed on every branch. No homepage source
  changes here.

## Gate 0 Search And Attack Receipt (M4 waterfront restaurants guide)

| Field | Required answer |
| --- | --- |
| Target query family | waterfront restaurants with boat dock anna maria island; dock and dine bradenton |
| Searcher intent | Informational: a boater choosing where to tie up for a meal |
| Current Seascape URL | https://seascape-vacations.com/guides/best-waterfront-restaurants-with-boat-dock/ |
| SERP observed date | 2026-11-15 |
| SERP stale after | 2026-12-15 |
| Current proof | 2026-11-15 web search for "waterfront restaurants with boat dock Anna Maria Island Bradenton dock and dine" (US). It lists result pages and is not a rank read: no Seascape position is claimed |
| Top visible competitors | bradentongulfislands.com (several pages), opentable (list pages), boatsetter.com, sarasotamagazine.com, islandreal.com |
| Competitor angle | From result titles only: tourism-board "dock and dine" lists and restaurant-booking list pages |
| Visual/format gap | Not assessed: the search gives titles, not page layouts; no format claim is made |
| Seascape gap | None claimed for the layout move; any content change belongs to a later copy-lane brief |
| Search fit | The title names the query and the page lists restaurants by area with docking notes and a closing table; unchanged here |
| Local/GBP proof | Not applicable: layout-only move with no local-pack or Google Business change |
| AEO/readback note | The JSON-LD blocks are byte-identical to main. Read tracker positions before and about four weeks after publish |
| Recommendation | Keep title, meta, H1, body copy and JSON-LD unchanged; ship the layout move |
| Attack status | completed |
| Query variants inspected | waterfront restaurants with boat dock Anna Maria Island Bradenton dock and dine |
| SERP source | Web search, observed 2026-11-15 (titles and URLs only) |
| Competitor URLs inspected | https://www.bradentongulfislands.com/blogs/dock-and-dine-best-boat-up-restaurants/; https://boatsetter.com/boating-resources/anna-maria-island-restaurants |
| Content gap and Seascape answer | Not assessed beyond titles; the page's content is unchanged here |
| Design/format strategy | Shared planning frame, type-led opening, no image; same words, numbered steps, rail and booking kit |
| Seascape proof available | Current source and the main-versus-head build diff |
| Tools/plugins used | Web search, node build diff, Playwright render |
| Decision and reason | Hold search-facing output unchanged: this is a layout move; ranking work waits for the tracker read and the SEO gate |

## Gate 0 Search And Attack Receipt (M4 Bradenton vs Tampa guide)

| Field | Required answer |
| --- | --- |
| Target query family | bradenton vs tampa; bradenton or tampa vacation rental |
| Searcher intent | Comparison before choosing a base for a Gulf Coast trip |
| Current Seascape URL | https://seascape-vacations.com/guides/bradenton-vs-tampa-vacation-rentals/ |
| SERP observed date | 2026-11-15 |
| SERP stale after | 2026-12-15 |
| Current proof | 2026-11-15 web search for "Bradenton vs Tampa vacation rental which is better" (US). It lists result pages and is not a rank read: no Seascape position is claimed |
| Top visible competitors | vrbo.com, airbnb.com, vacasa.com, expedia.com, holidu.com, bnbfinder.com |
| Competitor angle | From result titles only: listing pages for Bradenton rentals; no side-by-side comparison page is visible in the titles |
| Visual/format gap | Not assessed: the search gives titles, not page layouts; no format claim is made |
| Seascape gap | None claimed for the layout move; any content change belongs to a later copy-lane brief |
| Search fit | The title names the comparison and the page covers cost, beaches, trip types, airports and a FAQ; unchanged here |
| Local/GBP proof | Not applicable: layout-only move with no local-pack or Google Business change |
| AEO/readback note | The JSON-LD blocks are byte-identical to main. Read tracker positions before and about four weeks after publish |
| Recommendation | Keep title, meta, H1, body copy and JSON-LD unchanged; ship the layout move |
| Attack status | completed |
| Query variants inspected | Bradenton vs Tampa vacation rental which is better |
| SERP source | Web search, observed 2026-11-15 (titles and URLs only) |
| Competitor URLs inspected | https://www.vacasa.com/usa/Florida/Bradenton/; https://www.expedia.com/Bradenton-Vacation-Rentals.d6020.Travel-Guide-VacationRentals |
| Content gap and Seascape answer | Not assessed beyond titles; the page's content is unchanged here |
| Design/format strategy | Shared planning frame, type-led opening, no image; same words, numbered steps, rail and booking kit |
| Seascape proof available | Current source and the main-versus-head build diff |
| Tools/plugins used | Web search, node build diff, Playwright render |
| Decision and reason | Hold search-facing output unchanged: this is a layout move; ranking work waits for the tracker read and the SEO gate |

## M5 approved photo and accuracy follow-up (2026-11-17)

- Owner: this Codex chat is the sole updater and merger for PR #971; issue #986
  records Sawyer's request and acceptance before implementation.
- Steering: Sawyer asked "can you get the photos added?" and approved
  "Replace outdated entries and add photos (Recommended)". This supersedes M5's
  text-preservation scope only for this guide's restaurant recommendations,
  docking advice and matching table. The URL, title/meta, canonical, schema
  type/URL and booking/tracking paths stay unchanged; Article dateModified is
  updated to 2026-11-17 for this accuracy repair.
- Accuracy: replace Seafood Shack, the original Rod and Reel Pier and Caddy's
  Bradenton with Swordfish Grill, Dry Dock and Riverhouse. Two Cortez, two
  Manatee River and three Longboat Key cards keep seven recommendations. Replace
  unsupported depth/price estimates with arrival arrangements. Remove subjective
  docking grades. Check source-linked restaurant and marina details before a
  boat trip; no slip or safe depth is guaranteed.
- Photo evidence: `docs/design/waterfront-restaurant-photo-sources.md` records the
  licensed Mar Vista photo, attribution and unresolved requests for six venues.
  Only Mar Vista has an included photo so far. No placeholder or unlicensed
  image is included. The full seven-photo outcome remains incomplete.
- Proof: the two focused waterfront-guide regression tests failed on old
  recommendations/table and passed after repair. Compare rendered desktop/phone
  output, image decoding and preserved search/booking contracts; run Site gates.
- Method: native factual editing and the existing design/closeout route. OpenSEO
  and Compound drafting skipped: this is a current-source accuracy repair and
  existing approved layout, without new search targets or a growth claim.
  Draft -> remove internal wording -> voice/specificity pass completed by lead;
  Independent targeted copy/release review returned Voice Editor Approved on
  2026-11-17 at 23:24 UTC. Its Shore source gap was withdrawn after the reviewer
  checked the CVB dock-and-dine list; final browser/CI gates remain separate.

- Current work at 2026-11-17 23:45 UTC: requests sent under Sawyer's exact
  approval; waiting for bureau images/permission. Desktop and phone photo
  decoding, no-overflow and photo accessibility checks pass after correcting the
  caption contrast (observed red at 3.94:1; Waterline paper background fixes it).
  Six synthetic guide-handoff checks pass. Full 782-case visual run reported
  683 passes, 96 skips, two pre-existing SRQ baseline failures and the now-fixed
  caption failure. SRQ failure reproduced on unchanged main with a byte-identical
  desktop image; tracked separately in #987. No full-visual-green or merge-ready
  claim. Final photo assets, spec review, current-head review and landing remain.

## M6 where-to-stay guide

- Source: `src/guides/where-to-stay-near-anna-maria-island/index.html`.
- Why this one: it still renders the legacy sub-shell design, and no open
  measurement window or hold names it (the held guides are weather, best time
  to visit, Anna Maria vs Siesta Key and shelling).
- Same rules as M2 and M4: type-led opening with no image, same words. The
  "Short Answer" box is handled like M4's "Quick Answer": its text becomes the
  first intro paragraph and the label is dropped.
- The eight neighborhood cards become sub-headings inside steps 02 and 03:
  each keeps its name as the `h3`, its tag and price line become one
  `pg-label` line, and its description and "Best for" line stay as paragraphs.
- Swap list: `docs/plans/2026-11-14-old-design-guide-swaps.md` -> "L10 swaps
  (where to stay)".
- Proof: head fields and the three JSON-LD blocks match main (the FAQ markup is
  main's current version after #1068); a word-level diff of the rendered body
  shows only the listed swaps. `p0-booking-evidence.test.js` now reads this
  guide's FAQ markup from its `guideJsonLd` front matter, as it already does
  for other moved guides.

## Gate 0 Search And Attack Receipt (M6 where-to-stay guide)

| Field | Required answer |
| --- | --- |
| Target query family | where to stay near anna maria island; best area to stay anna maria island |
| Searcher intent | Informational: a visitor choosing a town or neighborhood before booking a stay |
| Current Seascape URL | https://seascape-vacations.com/guides/where-to-stay-near-anna-maria-island/ |
| SERP observed date | 2026-11-30 |
| SERP stale after | 2026-12-30 |
| Current proof | 2026-11-30 web search for "where to stay near Anna Maria Island best area" (US). It lists result pages and is not a rank read: no Seascape position is claimed |
| Top visible competitors | wander.com, expedia.com, misstourist.com, girlonazebra.com, booking.com, tripadvisor |
| Competitor angle | From result titles only: hotel and area roundups ("Top 10 Hotels & Areas", "Best Places to Stay") and booking-site lists |
| Visual/format gap | Not assessed: the search gives titles, not page layouts; no format claim is made |
| Seascape gap | None claimed for the layout move; any content change belongs to a later copy-lane brief |
| Search fit | The title names the query and the page compares towns, then on-island and mainland areas, then a decision guide and FAQ; unchanged here |
| Local/GBP proof | Not applicable: layout-only move with no local-pack or Google Business change |
| AEO/readback note | The JSON-LD blocks match main. Read tracker positions before and about four weeks after publish |
| Recommendation | Keep title, meta, H1, body copy and JSON-LD unchanged; ship the layout move |
| Attack status | completed |
| Query variants inspected | where to stay near Anna Maria Island best area |
| SERP source | Web search, observed 2026-11-30 (titles and URLs only) |
| Competitor URLs inspected | https://www.wander.com/article/best-places-to-stay-anna-maria-beach; https://misstourist.com/where-to-stay-in-anna-maria-island-florida-usa/ |
| Content gap and Seascape answer | Not assessed beyond titles; the page's content is unchanged here |
| Design/format strategy | Shared planning frame, type-led opening, no image; same words, numbered steps, rail and booking kit |
| Seascape proof available | Current source and the main-versus-head build diff |
| Tools/plugins used | Web search, node build diff, Playwright render |
| Decision and reason | Hold search-facing output unchanged: this is a layout move; ranking work waits for the tracker read and the SEO gate |
