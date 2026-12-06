# Brief: AMI stay near-island refresh (2026-12-04)

- lifecycle: active
- task scope: existing-page honesty refresh on `/stays/anna-maria-island-vacation-rentals/` only (title/H1, answer-first intro, comparison table, `propertyFacts` drive runs, FAQ order, family-guide inbound link, optional `llms.txt` blurb). No new URL. No `stay-collection.css`, visual baselines, or layout CSS. Expansion remains held per `docs/status/next-batch.md`. Bradenton owner page keeps the SEO-batch expansion slot.
- completion or successor: lands with this PR; impact still pending post-publish GSC/GA4 readback
- prior brief: `docs/briefs/2026-06-ami-stay-regression-rescue.md` (reference for Gate 0 history)

## Content Gate Inputs

- persona: Gulf Coast guest searching Anna Maria Island vacation rentals who wants a mid-size home for beach and water adventures and needs an honest near-island answer before clicking dates
- primary keyword: Anna Maria Island vacation rentals
- secondary keywords: vacation rentals near Anna Maria Island; Anna Maria Island rental homes; where to stay on Anna Maria Island with young kids; AMI vacation rentals Bradenton
- audience pattern: high-intent guest booking searcher who lands from an island-worded query, then decides whether a Bradenton pool home with a drive still fits the trip
- proof source: task GSC query already landing on this URL (position 3.5, 0 clicks): "my plans include anna maria island water adventures, and i'd like a 3-bedroom vacation home there. can you point me to some options?"; `docs/status/next-batch.md` on 2026-12-04 (reread `fresh but below threshold`; stay_money tracked; expansion held; existing-page rescue allowed); `docs/portfolio/stay-money-pages.md`; live source `src/_data/seoPages.json` slug `anna-maria-island-vacation-rentals`; catalog `src/_data/properties-fallback.json` for Dockside Dreams, The Oasis, River House
- offer claim: n/a (guest stay-money page; no owner-offer line)
- required internal links: /stays/anna-maria-island-vacation-rentals/, /stays/4-bedroom-vacation-rentals-florida/, /properties/
- CTA target: keep `Check Direct Dates` / `stay_view_property_click` on matching homes
- anti-claims: never place any Seascape home on Anna Maria Island; no competitor 400-property or on-island inventory claims; NAP only from `src/_data/site.json`; never publish a fee percent, range, or minimum; never name Patrick; no invented bedrooms, amenities, or drive times; keep approved pool-heat FAQ wording (`{pool-heat-fee}` / $40 night, cap $280; The Coastal no charge; Relaxing Oasis included); amenities copy must not say "every Seascape vacation rental" on this 3-home page; sleeping-room photos only with verified captions; add no new photos
- hypothesis: answering the water-adventures / mid-size-home query first, correcting "there" to Bradenton, and leading with on-island honesty FAQs will improve CTR fit without pretending Seascape has island addresses
- primary event: `stay_view_property_click`
- guardrail event: FAQPage + ItemList VacationRental stay valid for the three homes; Organization `@id` graph from #1161 kept; no on-island placement in title, H1, intro, FAQ, alt, or schema
- entry criteria: existing stay_money URL; next-batch allows existing-page rescue while expansion is held; Gate 0 filled for this refresh
- readback window: first 7 complete days after production publish once BigQuery GSC and GA4 cover the window
- decision rule: keep if CTR, clicks, or `stay_view_property_click` improve without a truth or schema failure; if worse, retune title/intro or revert the weak change

## Gate 0 Search And Attack Receipt

| Field | Answer |
| --- | --- |
| Target query family | Anna Maria Island vacation rentals; AMI mid-size / family stay queries that assume an on-island address |
| Searcher intent | Guest booking |
| Current Seascape URL | /stays/anna-maria-island-vacation-rentals/ |
| SERP observed date | 2026-12-04 |
| SERP stale after | 2026-12-11 |
| Current proof | Task GSC query landing on this URL at average position 3.5 with 0 clicks (water adventures + 3-bedroom home "there"). `docs/status/next-batch.md` read 2026-12-04 still says reread `fresh but below threshold` (historical run date 2026-11-09) and lists this URL among tracked money pages; expansion held; existing-page rescue allowed. |
| Top visible competitors | Anna Maria Life Vacation Rentals, AMI Locals, SeaBreeze Vacation, Island Real Estate, Owner Direct (on-island marketplace framing from the 2026-06 AMI stay rescue brief; not recopied). |
| Competitor angle | On-island inventory depth, neighborhood filters, and island-address marketing that overpowers near-island honesty. |
| Visual/format gap | Competitors win with large property grids. Seascape should keep the existing stay template and tighten answer-first copy, comparison facts, drive runs, and FAQ order instead of inventing a marketplace grid. |
| Seascape gap | H1 omitted the head term; intro did not correct the GSC "there" assumption; FAQs led with destination fluff; amenities said every Seascape rental; drive-times section lacked `propertyFacts`; family guide lacked an honest near-island inbound. |
| Search fit | Existing stay_money URL is the right page. Refresh title/H1, intro, table, FAQs, drive facts, and family-guide link. Conversion remains `stay_view_property_click`. No new page. |
| Local/GBP proof | N/A for this organic stay-money honesty refresh; no GBP or map-pack edit. |
| AEO/readback note | Keep FAQPage extractable; ItemList must list only Dockside Dreams, The Oasis, and River House; preserve `#organization` `@id` graph from PR #1161. |
| Recommendation | Ship the bounded near-island honesty refresh on the existing money page; do not claim ranking lift until post-publish readback. |
| Attack status | none found after named checks |
| Query variants inspected | Anna Maria Island vacation rentals; my plans include anna maria island water adventures, and i'd like a 3-bedroom vacation home there; where should i stay on anna maria island with young kids |
| SERP source | Task GSC landing query (position 3.5, 0 clicks) dated in the 2026-12-04 task brief; current source and catalog read on 2026-12-04; next-batch.md expansion hold. Not a paid DataForSEO SERP pull. |
| Competitor URLs inspected | source check: current `src/_data/seoPages.json` anna-maria-island-vacation-rentals entry and Bradenton FAQ model on 2026-12-04; SERP check: no new paid SERP action because next-batch.md is fresh but below threshold and the defect evidence is the GSC landing query plus source honesty gaps; competitor-page check: reused named on-island competitors from `docs/briefs/2026-06-ami-stay-regression-rescue.md` without copying inventory claims |
| Content gap and Seascape answer | Searchers assume "there" means on-island. Answer: name Dockside Dreams, The Oasis, and River House as mainland Bradenton homes; lead with "Are these rentals on Anna Maria Island?"; bind bedrooms/sleeps via stayFacts; publish Closest beach runs from catalog-backed drive facts. |
| Design/format strategy | Data-only stay JSON + family-guide inbound + optional llms.txt line. No CSS, baseline, or template redesign. |
| Seascape proof available | Catalog rows for the three homes; Bradenton stay FAQ model; beachfront page `propertyFacts` distances already in source; approved pool-heat wording. |
| Tools/plugins used | Local source/catalog read; `node --test` stay-money and stay-facts suites; `npm run verify:release`. |
| Decision and reason | Proceed with existing-page rescue. Expansion stays held. No on-island placement and no fee percent. |

## Source Files Changed In This Batch

- source files changed in this batch:
  - `src/_data/seoPages.json` (vacationer slug `anna-maria-island-vacation-rentals`)
  - `src/guides/family-vacation-anna-maria-island.html`
  - `src/llms.txt`
  - `scripts/enforcement/stay-money-pages.test.js`

## Page Builder Tasks

- Keep title starting with `Anna Maria Island Vacation Rentals` plus Bradenton / near-island qualifier.
- Change H1 so it contains the head term and still says near / Bradenton.
- Answer-first intro for the water-adventures + mid-size home query; correct "there"; name the three homes; keep geoIntro honesty.
- Tighten comparison table with catalog-backed facts; add `propertyFacts` so Closest beach runs renders.
- FAQ: add on-island honesty and family/kids; move location/inventory ahead of destination fluff; fix amenities wording; keep pool-heat wording.
- Add honest near-island inbound from the family AMI guide.

## Release Gate Checklist

- `npm run verify:release`
- `npm run verify:jsonld` covered inside the release gate
- Confirm built page lists only the three homes in ItemList and keeps Organization `@id` references
- Do not merge from the agent; mark ready for Hub Tests after local checks pass
