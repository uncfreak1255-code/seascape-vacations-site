# Guide booking links on the two most Copilot-cited arrival guides

- lifecycle: completed. Link-only change on two existing guides under Sawyer's November 18 standing SEO rule (#1008) and his December 13 "do your recommendation". Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: one maintenance pass on two existing pages, no new URL, layout or schema change, title and meta untouched. Add one intro line to `src/guides/how-to-get-to-anna-maria-island.html` and one more line to its Plan Your Stay section, and one intro line to `src/guides/flights-to-anna-maria-island/index.html`. Each line links to the matching near-island stay page and to /properties/.
- completion or successor: Source merged in #1244.
- persona: a traveler planning how to reach Anna Maria Island who has not yet picked where to stay
- primary keyword: unchanged (how to get to Anna Maria Island, flights to Anna Maria Island)
- secondary keywords: none added
- audience pattern: answer the arrival question, then offer the stay page and a date check
- proof source: Bing Webmaster AI Performance, 2026-09-12 to 2026-12-11, read live 2026-12-13 (flights guide 645 Copilot citations, how-to-get guide 252); Search Console export for the 28 days to 2026-12-11; GA4 export 2026-11-14 to 2026-12-12
- required internal links: /properties/, /guides/
- CTA target: the existing near-island stay page for each guide (/stays/anna-maria-island-vacation-rentals/ on the flights guide, /stays/vacation-rentals-near-anna-maria-island/ on the how-to-get guide) and /properties/, with the existing guide_stay_click and guide_book_direct_click events
- anti-claims: no homes on the island, no beachfront claim, no fee, price, discount or savings figure, no software brand, no door-to-door travel time. Homes stay described as private-pool homes near Anna Maria Island in Bradenton and Sarasota, the wording the flights guide kit already uses.

## Why This Batch

- Copilot cited the flights guide 645 times and the how-to-get guide 252 times in 90 days, and none of the cited pages were owner pages.
- Both pages already end with the shared conversion kit and carry the sticky Browse bar. Neither had a stay or /properties/ link in the first screen, and the how-to-get guide had no stay link in its body before the kit.
- In the 28 days from 2026-11-14 to 2026-12-12 GA4 shows 0 guide_stay_click and 0 guide_book_direct_click on either page. Only 13 of 598 sessions on the how-to-get guide and 8 of 126 on the flights guide did anything beyond viewing the page, so the expected effect is small and is stated that way in the prediction.
- Wait: the things-to-do-in-Bradenton guide (371 citations) has an open ledger change (#1099, verdict due 2026-12-28), so it stays untouched. Guide titles and metas stay frozen.

## Experiment And Readback Contract

- hypothesis: a stay link and a date-check link in the first screen move a few more visitors to a stay page or /properties/
- primary event: guide_stay_click plus guide_book_direct_click on each landing page, new links carry placement intro_inline or plan_your_stay
- guardrail event: Search Console position for each guide stays within 2 places of 9.6 (flights) and 8.1 (how-to-get)
- entry criteria: existing pages, no open ledger entry on either route, neither is a held guide, both clear the 300 impressions at position 15 or better gate
- readback window: 28 days after the first daily publish
- decision rule: keep-or-revert date 2027-01-18, a Monday (move it if the publish slips). Revert only on evidence of harm, such as a position loss of more than 2 places. No lift means keep-no-lift. Copilot citation counts are information only and never decide the verdict.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Existing arrival-transport and flight intent, no new keyword target |
| Searcher intent | Traveler planning how to reach the island |
| Current Seascape URL | /guides/how-to-get-to-anna-maria-island/ and /guides/flights-to-anna-maria-island/ |
| SERP observed date | 2026-12-13 |
| SERP stale after | 2026-12-20 |
| Current proof | Search Console export: how-to-get 1,226 impressions, 1 click, position 8.1, flights 382 impressions, 0 clicks, position 9.6 (28 days to 2026-12-11). Bing Webmaster AI Performance citation counts above |
| Top visible competitors | Not assessed, link-only change |
| Competitor angle | Not assessed |
| Visual/format gap | None, layout unchanged |
| Seascape gap | No stay or /properties/ link before the end kit on the how-to-get guide, no link in the first screen of either guide |
| Search fit | Keep both URLs and intent, add links only |
| Local/GBP proof | Not a local-pack or GBP change |
| AEO/readback note | Links are visible text in the intro and body, so AI answers that quote the page can pass the stay page along. No citation-lift claim |
| Recommendation | Add the links, nothing else |
| Attack status | none found after named checks |
| Query variants inspected | None, no keyword or rank research |
| SERP source | None, the evidence is the Search Console export, GA4 export and Bing Webmaster read named above |
| Competitor URLs inspected | source check: both guide sources and the live pages read 2026-12-13; SERP check: none, no paid lookup; competitor-page check: none, link-only change |
| Content gap and Seascape answer | Offer the near-island stay page and a date check at the moment the reader finishes the arrival answer |
| Design/format strategy | Existing intro paragraph list and Plan Your Stay section, no new component |
| Seascape proof available | The existing near-island stay pages and the kit copy already on the flights guide |
| Tools/plugins used | Git source, live page fetches, BigQuery exports, Site tests and build |
| Decision and reason | Proceed: tracked fix under the standing SEO rule, no paid lookup |

## Source Files Changed

- source files changed in this batch:
  - src/guides/how-to-get-to-anna-maria-island.html
  - src/guides/flights-to-anna-maria-island/index.html
  - docs/status/page-ledger.json, docs/status/page-ledger-predictions.json and this brief

## Not In Scope

- titles and metas, new pages, the things-to-do-in-Bradenton guide, held guides, fees, prices and any owner page
