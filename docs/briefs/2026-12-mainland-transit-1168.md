# Mainland transit advice on two Anna Maria Island pages

- lifecycle: active — accuracy repair for issue #1168 under Sawyer's November 18 standing SEO rule (#1008). Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: one maintenance pass on two existing pages, no new URL, layout or schema change. (1) The `anna-maria-island-beachfront-rentals` object in `src/_data/seoPages.json`: remove the car-or-rideshare-required claim wherever it repeats (description, intro, FAQ, highlight, comparison, trip cards, long content, geo intro). (2) `src/guides/how-to-get-to-anna-maria-island.html`: add MCAT Route 304 and its Route 5 trolley connection beside the ferry, and replace the categorical Cortez Bridge advice with a Florida 511 or live-directions check.
- persona: a guest weighing a mainland Bradenton pool home against an island beachfront listing, who wants to know how beach days work without assuming a car
- primary keyword: Anna Maria Island beachfront rentals alternative (unchanged intent)
- secondary keywords: public transportation to Anna Maria Island; how to get to Anna Maria Island
- audience pattern: compare the trade-off, then check dates and the complete checkout total on a home
- proof source: issue #1168 (verified December 5, 2026), citing MCAT Route 304 https://www.mymanatee.org/services-and-amenities/service-listing/service-details/ride-route-304-beach-bus-from-transfer-point (Downtown Bradenton Station to Manatee Public Beach, Monday to Saturday, holiday exclusions), MCAT Route 5 trolley https://www.mymanatee.org/services-and-amenities/service-listing/service-details/ride-route-5-anna-maria-island-trolley (free), Gulf Islands Ferry https://www.gulfislandsferry.com/ (Bradenton Riverwalk to Historic Bridge Street Pier and Coquina Beach), Florida 511 https://fl511.com/. Operator pages were read by the issue author on December 5; this change adds no schedule, fare or holiday detail beyond them.
- required internal links: /properties/, /guides/
- CTA target: unchanged; the existing stay-page home cards, date panels and book-direct links
- anti-claims: no door-to-door or guaranteed transport, no guaranteed connection, no fare, no holiday service promise, no schedule time; the homes stay in mainland Bradenton and not on the beach; drive estimates stay estimates; no Seascape fee, rental-price or legal wording; no new fact beyond issue #1168

## Boundary proof — written before the copy edit

Preserve inventory (the three matching homes), CTAs, tracking attributes, FAQPage and ItemList schema structure, canonical URLs and the existing near-island honesty (the existing test in `scripts/enforcement/stay-money-pages.test.js` still requires the near-island trade-off wording and the source-backed distance facts). The visible FAQ and its JSON-LD both render from the same slug object, so the corrected answer appears in both. The guide has no FAQPage markup. The held guides (weather, best time to visit, Anna Maria vs Siesta Key, shelling) are not touched.

## Baseline (frozen before the edit)

Live pages read on 2026-12-06 from https://seascape-vacations.com/stays/anna-maria-island-beachfront-rentals/ and https://seascape-vacations.com/guides/how-to-get-to-anna-maria-island/. The replaced wording:

- FAQ (visible and FAQPage): "The free trolley runs on-island, but getting from the mainland still requires a car or rideshare. That is why this page works best for guests who are fine driving in for beach days rather than insisting on a no-car trip."
- Highlight: "Drive Required — These homes are best when you are comfortable driving 12-25 minutes for beach days instead of walking out to the sand."
- Meta, og and ItemList description: "...Bradenton pool homes reached by car from the beaches."
- Intro: "These homes require a drive to the beach"; geo intro: "require a drive to Anna Maria Island beaches"; long content: "require driving to Anna Maria Island beaches"; first FAQ: "require a drive to Anna Maria Island beaches"; comparison intro: "a Bradenton home that requires driving".
- Guide: "If arriving Saturday afternoon, use the Cortez Bridge instead — it's almost always faster."

## Experiment And Readback Contract

- hypothesis: none; this is an accuracy repair, not a ranking experiment
- primary event: the live pages carry the corrected wording with the operator links working
- guardrail event: booking links, date panels and FAQ markup parity unchanged
- entry criteria: existing pages; standing SEO authority for accuracy fixes
- readback window: first daily publish after the merge, then a Search Console traffic read, for information only, on 2027-01-04 (28 days after the expected December 7 publish; move it if the publish slips)
- decision rule: keep-or-revert date 2026-12-14, a Monday. Keep when the live stay page no longer says a car or rideshare is required in its FAQ, highlight or description, its FAQ and FAQPage markup match, the live guide names Route 304 and Florida 511 and no longer says the Cortez Bridge is almost always faster, the operator links resolve and the booking links are unchanged. A problem leads to revising wording, never to restoring the old claims.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Existing near-island and arrival-transport intent; no new keyword target |
| Searcher intent | Guest comparing options and planning transport |
| Current Seascape URL | /stays/anna-maria-island-beachfront-rentals/ and /guides/how-to-get-to-anna-maria-island/ |
| SERP observed date | 2026-12-05 |
| SERP stale after | 2026-12-12 |
| Current proof | Issue #1168 (December 5) and the December 6 live reads above show the car-or-rideshare claim and the categorical Cortez advice |
| Top visible competitors | Not assessed; accuracy repair only |
| Competitor angle | Not assessed |
| Visual/format gap | None; layout unchanged |
| Seascape gap | Stay page says a car or rideshare is required, which the MCAT and ferry operator pages contradict; guide omits the bus and gives a categorical bridge claim |
| Search fit | Keep both existing URLs and intent; correct the claims only |
| Local/GBP proof | Not a local-pack or GBP change |
| AEO/readback note | The FAQ answer and its FAQPage markup change together; no citation-lift claim |
| Recommendation | Repair the named claims only |
| Attack status | none found after named checks |
| Query variants inspected | None; no keyword or rank research |
| SERP source | None; the evidence is the issue and the live page reads |
| Competitor URLs inspected | source check: current `seoPages.json` slug object and guide source read 2026-12-06; SERP check: none, no paid lookup; competitor-page check: none, the operator pages named in issue #1168 are the only external sources |
| Content gap and Seascape answer | Say that mainland bus and ferry options exist, with a check-your-date caveat, and send bridge choice to live directions |
| Design/format strategy | Existing layouts; one added paragraph in the guide |
| Seascape proof available | Operator pages in the issue; the stay page's own source-backed distance facts |
| Tools/plugins used | Git source, live page fetches, the issue text, Site tests and build |
| Decision and reason | Proceed: accuracy repair under the standing SEO rule, no paid lookup |

## Source Files Changed

- source files changed in this batch:
  - src/_data/seoPages.json (slug `anna-maria-island-beachfront-rentals` only)
  - src/guides/how-to-get-to-anna-maria-island.html
  - docs/status/page-ledger-live-checks.json and this brief
