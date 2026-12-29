# Brief: Beaches Guide Day Map

- lifecycle: active
- current scope: open `/guides/anna-maria-island-beaches/` with the island day map (`docs/design/island-day-map.md`). Sawyer chose the look on 2026-12-23 and asked for it to be built now and held.
- hold: do not merge before the 2026-12-28 verdict on PR #1056 is written in `docs/status/page-ledger.json` and Sawyer says go. A merge publishes at the next 09:05 UTC run and would mix two changes in one reading.

## Content Gate Inputs

- persona: a visitor picking a beach for the day. Three worries: a parent who fears a full lot, a couple who want sunset without a crowd, and someone bringing a parent who uses a wheelchair.
- primary keyword: anna maria island beaches (unchanged)
- secondary keywords: best beaches anna maria island (unchanged)
- audience pattern: the answer in the headline, then one pin per beach with the reason to go, then checked facts and homes that fit. The full guide follows, same words, on the current look.
- proof source: beach services below; home claims from `src/_data/properties.js`; distances from `src/_data/seoPages.json`; positions from `src/_data/guidePlaces.json`.
- required internal links: /properties/, /guides/, and the five named homes
- CTA target: the home pages and /properties/ (`guide_stay_click`, placement `day_map`); the booking kit and sticky bar are unchanged
- anti-claims: no guaranteed crowd levels, no promise of a space, no Seascape home on Anna Maria Island, no restroom, lifeguard or access claim without a source. "Full by 10am on peak-season weekends", "about 200 spaces" and "rarely fills" repeat what the guide already says; the map adds no new capacity or fill time.

## Gate 0 Search And Attack Receipt

No new paid lookup. The receipt is the saved one in [the November place-look brief](2026-11-beaches-guide-place-look.md), valid through the day this was built. If the go-live is in 2027, read the results again first.

| Field | Answer |
| --- | --- |
| Target query family | anna maria island beaches; best beaches anna maria island |
| Searcher intent | Informational: a visitor choosing which island beach to go to |
| Current Seascape URL | https://seascape-vacations.com/guides/anna-maria-island-beaches/ |
| SERP observed date | 2026-11-23 |
| SERP stale after | 2026-12-23 |
| Current proof | Search Console 2026-09-20 to 2026-12-20, read 2026-12-23: 3 clicks, 1,244 impressions, position 15.1. GA4 organic 2026-09-23 to 2026-12-21: 31 sessions, no key events |
| Top visible competitors | discoverwestcentralflorida.com, uncoveringflorida.com, tripadvisor.com, sandbeachesusa.com, beachatlas.com |
| Competitor angle | Listicles and forum threads; every result page opened with an AI Overview |
| Visual/format gap | sandbeachesusa.com, "Map, Parking & Comparison", ranked 7-10 on three of four result pages and was the only one promising a map. The current guide has a small static key map; this makes the map the answer |
| Seascape gap | The page opens with a title and introduction, not with which beach to go to and when |
| Search fit | Title, description, canonical, JSON-LD and guide text stay. The h1 wording changes and the old h1 text becomes the first h2: this is the one search-facing risk, and the verdict below covers it |
| Local/GBP proof | Not applicable: no local-pack or Google Business change |
| AEO/readback note | Every card is plain text in the built page, so it can be quoted without running the script. The effect on AI answers is unmeasured |
| Recommendation | Improve the existing page. Build now, hold until the 2026-12-28 verdict and Sawyer's go |
| Attack status | completed |
| Query variants inspected | Both queries, desktop and mobile, in the November receipt |
| SERP source | Saved OpenSEO report "AMI Beaches Guide Gate 0 SERP — Nov 23, 2026" (3f06d3a3) |
| Competitor URLs inspected | https://sandbeachesusa.com/; https://www.discoverwestcentralflorida.com/; https://www.beachatlas.com/ (site roots from the saved receipt; pages not opened) |
| Content gap and Seascape answer | Competitors list beaches; the map says which one, at what time, and why |
| Design/format strategy | Drawn map as the opening answer, one card per beach, full guide underneath |
| Seascape proof available | County and city sources below; home facts from `src/_data/properties.js` |
| Tools/plugins used | OpenSEO free Search Console and GA4 reads; the saved report; Playwright |
| Decision and reason | Build on the same address and hold. Sawyer chose this version from a working preview |

## What changes

- The h1 becomes "Before 10, Manatee. After 10, Coquina." The old h1 text, "The Ultimate Guide to Anna Maria Island Beaches", becomes the first h2.
- Title, description, canonical, og/twitter and JSON-LD do not change.
- The static key map is replaced. The chooser table, five beach sections, insets, FAQ, kit and related links stay.
- Added 2026-12-29: everything below the map moves to the current look (`guideLook: v4`, `docs/design/planning-guides.md` -> The current look). Sawyer saw the map on a page still wearing the old look and approved updating the rest. Words, links, forms and tracking do not change; section numerals and two popup emoji go, and four beach sections gain the photo the map already uses.
- Sawyer sees the whole page before anything merges.

## Source Files Changed

- src/guides/anna-maria-island-beaches.html
- src/_data/islandDayMaps.js
- src/_includes/layouts/guide-planning.njk
- src/_includes/partials/island-day-map.njk

## Sources checked 2026-12-23

- Manatee County (mymanatee.org): lifeguards, restrooms, showers, playground, beach wheelchairs and mats, free parking.
- City of Bradenton Beach (cityofbradentonbeach.com/180/Parking): city lots by Bridge Street close at 9pm.
- Photos: Wikimedia Commons, CC BY-SA, credited at the foot of the page with links.

## Measurement

- Baseline: freeze Search Console and GA4 for the 28 complete days before the go-live date, on that date. For reference, 2026-09-20 to 2026-12-20: 3 clicks, 1,244 impressions, position 15.1.
- Verdict: 34 days after it is live, the same length as PR #1056. Revert if clicks or impressions fall 30% or more and the fall is not sitewide.
- Also read: `guide_stay_click` with placement `day_map`.
- Add the page-ledger row on the go-live date, with the PR number and frozen baseline.
