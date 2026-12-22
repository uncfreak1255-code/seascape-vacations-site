# Brief: Bradenton spring training vacation rentals near LECOM Park

- December 22, 2026 — Withdrawal requested (#1316). The page went live with #1284 before the expansion gate opened. Keep this proposal for reconsideration and recheck the gate and schedule before restoring it.
- lifecycle: draft pending the expansion gate. Source is ready for review. Do not merge while `docs/status/next-batch.md` stays `fresh but below threshold` (refreshed 2026-11-29) unless Sawyer records a founder exception or the analytics receipt moves that file to `open next batch`. This brief does not change `docs/status/next-batch.md`.
- SEO gate: `fresh but below threshold`. Canonical reread is `docs/status/next-batch.md`, refreshed 2026-11-29. New pages still need `open next batch` or a founder exception. This page is one proposed stay URL, not an opened batch.
- task scope: add one new stay page, `/stays/spring-training-vacation-rentals-bradenton/`, in `src/_data/seoPages.json`, plus the ledger row, prediction, pSEO inventory row, and regression test that enforcement requires. Do not edit IMG Academy, the large-group stay pages, the four held guides, or any settling page's copy.
- already live, do not rebuild: `/stays/vacation-rentals-near-img-academy/` (PR #1035, ledger `verdictDue` 2026-12-21), `/stays/large-group-vacation-rentals-bradenton/`, `/stays/large-group-vacation-rentals-anna-maria-island/`, `/stays/vacation-rentals-sleeps-12-florida/`.
- persona: a guest booking a house in Bradenton for Pittsburgh Pirates spring training at LECOM Park
- primary keyword: Bradenton spring training vacation rentals
- secondary keywords: vacation rentals near LECOM Park, Pirates spring training rentals Bradenton
- audience pattern: get the 2027 Bradenton game dates, see which Seascape homes are in Bradenton, then check dates on a property page
- proof source: MLB press release https://www.mlb.com/press-release/pirates-announce-2027-spring-training-schedule (September 4, 2026) and https://www.mlb.com/pirates/spring-training for the 15 Bradenton games from February 19, 2027 through March 20, 2027. Home facts from `src/_data/properties-fallback.json` and `src/_data/properties.js`. No LECOM drive time is in repo canon, so the page publishes none. Web search SERP read 2026-12-17. No paid lookup.
- required internal links: /stays/large-group-vacation-rentals-bradenton/, /stays/heated-pool-vacation-rentals-bradenton/, /stays/bradenton-vacation-rentals/, /guides/booking-direct-vacation-rentals/, /properties/the-oasis/#booking, /guides/bradenton-area-guide/
- CTA target: The Oasis date panel at /properties/the-oasis/#booking, then the existing booking-site checkout. No booking is submitted in this PR.
- anti-claims: no drive time or mileage to LECOM Park, no home on Anna Maria Island, no claim that a home is the closest to the ballpark, no competitor name, no Sawyer or Patrick, no pool-heat price typed by hand, no pet-friendly claim, no ticket price, no official Pirates or LECOM lodging partnership
- hypothesis: a quoteable page for the 2027 LECOM slate gives guests a place to check dates. A ranking or booking effect is unproven.
- primary event: stay_view_property_click from this page
- guardrail event: a published mile, minute, or island claim that repo canon does not support
- entry criteria: the URL 404s on main as of 2026-12-17, no open PR covers it, and IMG plus the large-group pages already exist
- readback window: 28 days after the first production publish, judged on property-view and booking clicks. Fewer than 10 real sessions is insufficient evidence.
- decision rule: keep the schedule and the Bradenton home list if they still match the cited sources. Revert on a false distance, a false island claim, or a broken route. Do not call lift from a thin window. Move verdictDue to the Monday on or after live plus 28 days if publish slips past the provisional date.

## Why this page and not the others

- IMG Academy lodging is already live at `/stays/vacation-rentals-near-img-academy/`.
- Large-group and sleeps-12 pages are already live. This page links to them. It does not copy their body.
- Spring training at LECOM Park has no stay URL on main.

## Claim sources

- 15 games at LECOM Park in Bradenton, February 19, 2027 through March 20, 2027, opponents in the page list: the September 4, 2026 MLB announcement named in proof source. The page says "games at LECOM Park", not a hand-typed home-count.
- The Oasis, Dockside Dreams, River House, Pickleball Pool Home Retreat, Relaxing Oasis, The Coastal, and Bradenton Pool Home are Bradenton homes with private pools. Sarasota Luxe is in Sarasota. Cities, bedrooms, guest counts, pools, hot tubs, dock, pickleball, putting green, and game room come from `src/_data/properties-fallback.json`. Guest counts render through `{sleeps-phrase}` and `{br}` tokens.
- Dockside Dreams is the only waterfront home. That sentence is the property summary in the same file.
- Pets are not permitted at The Oasis. Service animals are welcome without a pet fee. That is `guestFacts.pets` on The Oasis.
- Pool heat prices are not restated. The page links to `/stays/heated-pool-vacation-rentals-bradenton/`, which already carries the shared policy. The stay entry types no dollar amount.
- No repo file records a mile or minute from any home to LECOM Park. The page says that in reader copy.

## Voice editor pass

Compound Writing (`cw-draft` / `cw-line-edit`) is not installed in this session. The draft used `docs/style/voice.md`, `docs/style/banned-patterns.md`, and `docs/style/approved-examples.md`, then a second read of the stay entry.

Approved for this draft on 2026-12-17 against those files: answer first, Bradenton versus the ballpark tradeoff (a house with a pool, no published drive time), no competitor names, no island claim, no typed heat price, no em dash, en dash, or semicolon in the new reader strings. An independent reviewer should repeat this pass before merge. Merge itself stays blocked on the expansion gate above.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Bradenton spring training vacation rentals, vacation rentals near LECOM Park |
| Searcher intent | A guest who wants a house in Bradenton for Pirates games at LECOM Park in February and March 2027 |
| Current Seascape URL | none. `/stays/spring-training-vacation-rentals-bradenton/` returned 404 on main. This PR adds that URL. |
| SERP observed date | 2026-12-17 |
| SERP stale after | 2026-12-24 |
| Current proof | Web search on 2026-12-17 for "Bradenton spring training vacation rentals near LECOM Park 2027 Pirates". Seascape was not in the results. MLB schedule proof is the September 4, 2026 press release named above. No Search Console rows exist for a URL that 404s. |
| Top visible competitors | Airbnb and Vrbo listings that advertise a walk to LECOM Park, Splash Oasis, Citrus and Serena |
| Competitor angle | Named houses with a claimed walk or a short drive to the ballpark |
| Visual/format gap | None. Reuse the existing stay lander. |
| Seascape gap | No page answers the LECOM schedule and lists the Bradenton homes Seascape actually manages |
| Search fit | The new URL should be the quoteable answer for this intent. Conversion stays on the property date panel. Do not merge until the expansion gate opens or Sawyer records an exception. |
| Local/GBP proof | Not a map-pack or Google Business Profile change. Distances to the ballpark are omitted because repo canon has none. |
| AEO/readback note | The first paragraph states the city, the ballpark, the game count, and the date span so an answer engine can quote it. No citation lift is claimed. |
| Recommendation | Open the review PR for this one URL. Do not merge it under the current gate. |
| Attack status | completed |
| Query variants inspected | Bradenton spring training vacation rentals, vacation rentals near LECOM Park, Pirates spring training rentals Bradenton |
| SERP source | Web search on 2026-12-17. No paid OpenSEO lookup. |
| Competitor URLs inspected | https://www.airbnb.com/rooms/859753243703311870 , https://www.vrbo.com/3354779 , https://splashoasis.managewithoptima.com/bradenton-pirates-spring-training-rental , https://www.citrusandserena.com/ |
| Content gap and Seascape answer | Competitors lead with a claimed walk or drive. Seascape can name the 2027 Bradenton slate and its Bradenton pool homes, and it must not invent a drive time. |
| Design/format strategy | Existing `seoPages.json` vacationer shape, same as the IMG stay page. No new template. |
| Seascape proof available | Property catalog cities, capacities, and amenities. MLB schedule cited above. |
| Tools/plugins used | Repo property data, web search, MLB URLs supplied as the schedule source. No paid lookup. |
| Decision and reason | Build the page for review. The expansion gate still holds, so this PR is not a merge. |

## Source files changed in this batch

- src/_data/seoPages.json
- docs/status/page-ledger.json
- docs/status/page-ledger-predictions.json
- docs/portfolio/pseo-inventory-triage.md
- scripts/seo/generate-pseo-triage.js
- scripts/enforcement/spring-training-bradenton.test.js

## Not in scope

- `/stays/vacation-rentals-near-img-academy/`
- large-group stay pages and `/stays/vacation-rentals-sleeps-12-florida/`
- the four held guides
- `docs/status/next-batch.md`
- ticket prices, Hostaway writes, and any guest or owner email
