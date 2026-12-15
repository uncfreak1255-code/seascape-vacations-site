# Bradenton private pools on the near-beaches stay page

- lifecycle: active. Body-only change to one existing stay page under Sawyer's November 18 standing SEO rule (#1008) and his December 15, 2026 2:36 PM ET thumbs-up on the Desk's Bradenton recommendation. Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: one existing page, `/stays/bradenton-vacation-rentals-near-beaches/`, source `src/_data/seoPages.json`. Add to its geoIntro a line that every Seascape home in mainland Bradenton has a private pool, tracked Check dates links to the four homes the page does not list, and a link to the heated-pool page with no prices. Add one top FAQ and one related stay link. Title, meta, H1, the three-home list, card counts and schema code stay unchanged.
- completion or successor: none yet
- persona: a guest asking an assistant or Google where to book a Bradenton vacation rental with a private pool
- primary keyword: Bradenton vacation rentals with private pools (an answer-engine prompt, not a Search Console query: the site has 10 impressions in 28 days on direct "bradenton pool" queries)
- secondary keywords: Bradenton vacation rentals, vacation rentals Bradenton FL
- audience pattern: a quotable first answer, the homes to compare, then a date check on a property page
- proof source: Desk evaluation of the Dec 14 Magister brief (research/magister-2026-12-14-eval.md on the Desk box); Search Console pull 2026-12-14 for 2026-11-15 to 2026-12-12; agent-issues #72 readback of 2026-12-10; saved OpenSEO runs 9efdde10 (2026-12-08) and 0d456443 (2026-12-13); hub `context/seascape-properties.md`, hub `decisions/2026-11-25-607228-pool-heat-free-for-all-guests.md`, hub `sources/2026-12-07-eight-home-listing-location-readback.md`, hub `sources/2026-11-22-bradenton-pool-listing-readback.md`
- required internal links: /properties/blue-house/, /properties/coastal-stay/, /properties/relaxing-oasis/, /properties/bradenton-pool-home/, /stays/heated-pool-vacation-rentals-bradenton/
- CTA target: each home's property page date panel (#booking), then the existing Hostaway checkout; no booking submission
- anti-claims: no heat price, fee, discount or savings figure, no pool-temperature guarantee, no home on Anna Maria Island, no new distance beyond the hub readbacks, no competitor name, no occupancy claim beyond the {sleeps-phrase} token

## Why This Batch

- The Bradenton head-term impressions land on this page (246 in 28 days to 2026-12-12, position 27.5, up from 47.3, 0 clicks), not on the all-Bradenton page built in #1002 (7 impressions). It lists 3 of the 7 private-pool Bradenton homes. Bradenton Pool Home, Pickleball Pool Home Retreat, The Coastal and Relaxing Oasis are not on it.
- The one saved ChatGPT mention for the private-pool Bradenton prompt (2026-12-08) cited the catalog, not a stay page. That is one observation and is information only.
- No ledger entry and no open PR touches this route. The near-AMI pool page, the heated-pool page, the all-Bradenton page and the catalog all have open ledger entries, so they stay untouched until their verdicts (2026-12-21 and 2026-12-28).
- Wait: the Sarasota page, the near-AMI pool page, any title or meta change (the query family does not reach 200 impressions at position 12 or better) and any new page.

## Experiment And Readback Contract

- hypothesis: showing all the private-pool Bradenton homes with a tracked date check on the page Google already surfaces for Bradenton searches gives a few more visitors a path to a home page. A ranking effect is not claimed.
- primary event: stay_view_property_click with placement stay_intro, plus property_check_availability_click, from this page, with the bot and test filters used in agent-issues #72
- guardrail event: Search Console position for the page stays within 2 places of 27.5
- entry criteria: existing page, not a held guide, no open ledger entry on the route, a booking-path stays page under the 2026-12-09 policy in next-batch.md
- readback window: 28 days after the first daily publish. Analytics records the baseline rows for this page and its control (/stays/anna-maria-island-vacation-rentals/) in the results log before ship.
- decision rule: keep-or-revert date 2027-01-25, a Monday (move it to the Monday on or after live plus 28 days if the publish slips). Prediction: up, at least 2 clicks from about 0. Fewer than 10 real sessions in the window is insufficient evidence. Revert only on harm, such as a position loss of more than 2 places. The December 8 to 9 spam update and the open December core update blur the read.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Bradenton vacation rentals and Bradenton private-pool rentals, existing page and intent, no new keyword target |
| Searcher intent | Guest who wants a Bradenton home with a private pool and a place to check dates |
| Current Seascape URL | /stays/bradenton-vacation-rentals-near-beaches/ |
| SERP observed date | 2026-12-14 |
| SERP stale after | 2026-12-21 |
| Current proof | Search Console: 246 impressions, 0 clicks, position 27.5 over 2026-11-15 to 2026-12-12; 127 impressions, 0 clicks, position 47.3 in the prior 28 days |
| Top visible competitors | Not assessed, body-only change on an existing page |
| Competitor angle | Not assessed |
| Visual/format gap | None, the geoIntro block and FAQ use the existing stay template |
| Seascape gap | Four of the seven private-pool Bradenton homes are not on the page, and nothing on it answers the private-pool question directly |
| Search fit | Keep the URL, title, meta and H1. Add answer text and links only |
| Local/GBP proof | Not a local-pack or GBP change |
| AEO/readback note | The FAQ answer is visible text and matches the FAQPage JSON-LD. No citation-lift claim |
| Recommendation | Add the block, the FAQ and one related link, nothing else |
| Attack status | none found after named checks |
| Query variants inspected | Search Console query rows for "bradenton" with pool, rental and vacation terms over 2026-11-15 to 2026-12-12 |
| SERP source | None, the evidence is the Search Console pull and saved OpenSEO runs named above, no paid lookup |
| Competitor URLs inspected | source check: seoPages.json entry and live page read 2026-12-14; SERP check: none, no paid lookup; competitor-page check: none, body-only change |
| Content gap and Seascape answer | Answer where to book a Bradenton private-pool rental, then list every home that fits with a date check |
| Design/format strategy | Existing geoIntro paragraphs and FAQ list, same tracked-link pattern as #967 and #997 |
| Seascape proof available | Hub property reference and listing readbacks named under proof source |
| Tools/plugins used | Git source, Search Console read through the Data Desk service account, saved OpenSEO runs, Site tests and build |
| Decision and reason | Proceed: tracked fix under the standing SEO rule, no paid lookup |

## Claim Sources

- Every Seascape home in mainland Bradenton has a private pool: hub `context/seascape-properties.md` (the seven Bradenton homes) and `src/_data/properties-fallback.json` amenities.
- Pickleball Pool Home Retreat: private pool, pickleball court, fenced turf yard (hub section 6 and the site summary). Holmes Beach 5.8 miles: hub location readback 2026-12-07.
- The Coastal: private pool, hot tub, putting green (hub section 7 and the site summary). Holmes Beach 5.4 miles: hub location readback 2026-12-07.
- Relaxing Oasis (Hostaway 607228): private heated above-ground pool, putting green, game room (hub decision 2026-11-25 wording and the site summary). Holmes Beach 7.2 miles: hub location readback 2026-12-07.
- Bradenton Pool Home: private pool and spa, screened outdoor dining, closest home to IMG Academy (2.6 miles against 4.0 to 6.3 for the other homes). Holmes Beach 8.7 miles: hub readback 2026-11-22.
- Book direct or compare the complete checkout total on Airbnb or Vrbo: the live heated-pool page wording and hub book-direct rule of 2026-12-09.
- Heat terms and prices are not restated. The link goes to the heated-pool page, which owns them.
- The link sentence says "how heat works" and "heated-pool" and makes no heat claim, so the pool-heat invariant (any seoPages entry that discusses pool heat must carry the full policy) is not triggered. Do not add a heat claim here without the full policy.
- Ledger size: page-ledger.json sat 64 bytes under its 20,000 byte gate. This PR drops two stale sentences from the two #1066 owner notes (the shared-source note, already stated in page-ledger.md, and the live-date note, since live is set) and points their revert rule at the brief. No verdict, date or source changed.
- Pre-existing, not changed here: the FAQ "Both are 10-15 min from any of the Bradenton homes" reads tighter than the Bradenton Pool Home's 8.7 miles. Flag for a later truth pass.

## Source Files Changed

- source files changed in this batch:
  - src/_data/seoPages.json
  - docs/status/page-ledger.json, docs/status/page-ledger-predictions.json and this brief

## Not In Scope

- titles and metas, new pages, the near-AMI pool page, the heated-pool page, the all-Bradenton page, the catalog, Sarasota pages, fees, prices and heat terms

