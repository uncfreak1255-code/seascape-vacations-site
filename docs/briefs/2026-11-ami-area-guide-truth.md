# Brief: Anna Maria Island area guide title truth repair

- lifecycle: completed
- task scope: existing-page truth repair on `/guides/anna-maria-island-area-guide/` (hold-and-reread; not the SEO-batch slot). Rewrite the ranking snippet and H1 so they no longer call Seascape homes luxury beach homes on the island. Remove the unsourced stats strip. Add one in-text book-direct link. Align the `llms.txt` book-direct AMI stays blurb with the book-direct guide (no fee saving). No new pages.
- completion or successor: the title/H1/stats repair merged in #1106. Record the live check and final measurement verdict in `docs/status/page-ledger.json`.

## Content Gate Inputs

- persona: a traveler searching "anna maria island vacation rentals" who needs to know Seascape's homes are in Bradenton/Sarasota near the island, not on it
- primary keyword: anna maria island vacation rentals
- secondary keywords: vacation rentals near anna maria island; bradenton pool homes near ami
- audience pattern: clicks a snippet that names Anna Maria Island, then bounces if the page promises on-island luxury beach homes Seascape does not have
- proof source: `src/_data/properties-fallback.json` (managed homes in Bradenton and Sarasota; none on Anna Maria Island); live area-guide aside already says "Stay near Anna Maria Island, not on it"; book-direct guide FAQ "There is no fixed saving."
- required internal links: /guides/booking-direct-vacation-rentals/, /stays/anna-maria-island-vacation-rentals/
- CTA target: existing area-guide property cards and `/stays/vacation-rentals-near-anna-maria-island/`; no new CTA
- anti-claims: no on-island inventory, beachfront, walkable-to-beach, luxury-as-a-standalone, fee %, fee range, fee minimum, or fixed saving; no replacement stats for the removed strip
- hypothesis: a truthful nearby-pool-home snippet earns clicks from "anna maria island vacation rentals" without mismatch bounce; ranking or booking lift is unproven
- primary event: Search Console CTR for the canonical guide across all queries, reported with clicks and impressions
- guardrail event: average Search Console position across all queries for this same page. Record `guide_book_direct_click` on the route as supporting context.
- entry criteria: Gate 0 filled; content gate passed; `npm run lint:content` and `npm run verify:release` green
- readback window: use the first 7 and 28 complete, finalized Search Console days after both the new title is live and URL Inspection confirms Google recrawled the published page. Use the Monday verdict check once the 28-day window is finalized.
- decision rule: confirm the rendered title/H1 and sampled Google title are truthful. Treat the 7-day comparison as an early read. At 28 days, investigate if average page position is worse than 14.7. If the matching-window evidence confirms harm from the change, revise the title/H1 within the approved property facts. Zero CTR alone is inconclusive with these baselines. Preserve the truth repair and record `keep-no-lift` when lift remains unproven. Leave the verdict open if the recrawl or finalized window is still missing. Never restore the old claim or the unsourced stats. Booking lift requires separate evidence.

## Search Console Readback

Use final web search data, the same exact canonical page filter, and the `page` dimension across all countries and devices for both periods. Search Console dates are Pacific Time.

| Window | Pre-change dates | Clicks | Impressions | CTR | Avg. position |
| --- | --- | ---: | ---: | ---: | ---: |
| 7-day early read | 2026-11-15 to 2026-11-21 | 0 | 400 | 0% | 11.4 |
| 28-day verdict | 2026-10-25 to 2026-11-21 | 1 | 1,831 | 0.05% | 9.7 |

OpenSEO Search Console read on 2026-11-29, property `sc-domain:seascape-vacations.com`, canonical URL `https://seascape-vacations.com/guides/anna-maria-island-area-guide/`. The exact query `anna maria island vacation rentals` with this page returned no reportable row for the frozen 28-day window. If the exact query becomes reportable, record its own metrics separately. A query-level change requires reportable query-and-page rows in both compared periods.

## Why This Batch

- What changed: the live title is still "Anna Maria Island Vacation Rentals | Luxury Beach Homes". Seascape homes are in Bradenton and Sarasota near AMI, not on the island. The stats strip claimed "#1 US Beach Destination / Daily Dolphin Sightings / Top 5 Global Shelling / Condé Nast Winner" with no source. `llms.txt` described the AMI book-direct stays page as "lower-fee" while the book-direct guide says there is no fixed saving.
- Why now: hold-and-reread allows existing-page fixes only. This is a source-truth defect in a ranking snippet, not expansion.
- What waits: body/FAQ tourism adjectives, LocalBusiness schema that still says "Luxury" and "serving Anna Maria Island", mobile "Book Direct & Save / No platform fees" bars on this and sibling guides, and any ranking or booking claim.

## Gate 0 Search And Attack Receipt

| Field | Answer |
| --- | --- |
| Target query family | anna maria island vacation rentals |
| Searcher intent | Guest booking: find an Anna Maria Island vacation rental, then decide on-island vs nearby mainland |
| Current Seascape URL | `/guides/anna-maria-island-area-guide/` |
| SERP observed date | 2026-11-29 |
| SERP stale after | 2026-12-06 |
| Current proof | Pre-change production `1433bc77` used Luxury Beach Homes in the title. Seascape manages homes in Bradenton and Sarasota. The frozen all-query page baseline from `docs/briefs/2026-11-guide-faq-markup-parity.md` was rechecked in OpenSEO Search Console. See Search Console Readback for the matching windows and exact-query coverage. |
| Top visible competitors | AnnaMariaIsland.com island inventory; AMI Locals luxury on-island homes; Once Upon A Beach AMI rentals; Anna Maria Vacations on-island homes |
| Competitor angle | On-island cottages, gulf-front homes, Holmes Beach / Bradenton Beach / Anna Maria City inventory, luxury and beach-walk framing |
| Visual/format gap | Competitors lead with on-island photos and named island inventory. Seascape already has a near-island aside and property cards. Stats strip is unsourced; do not replace it. |
| Seascape gap | The ranking title calls the inventory luxury beach homes. The homes are nearby Bradenton/Sarasota pool homes; beach days are a drive. |
| Search fit | Keep this URL. Repair the snippet so it matches nearby pool homes. Conversion stays on existing property cards and `/stays/vacation-rentals-near-anna-maria-island/`. |
| Local/GBP proof | Not a map-pack or GBP action. Location facts come from the property catalog. |
| AEO/readback note | No ChatGPT citation is claimed for this URL. The repair is snippet and claim truth, not AI-visibility lift. |
| Recommendation | Rewrite title, OG/Twitter mirrors, and H1; remove the unsourced stats strip; add a book-direct in-text link; align the `llms.txt` AMI book-direct blurb. |
| Attack status | completed |
| Query variants inspected | anna maria island vacation rentals; vacation rentals near anna maria island |
| SERP source | Public web search results on 2026-11-29; no paid OpenSEO lookup |
| Competitor URLs inspected | https://annamariaisland.com/ ; https://www.amilocals.com/anna-maria-island-rentals ; https://www.onceuponabeachami.com/rentals ; https://www.annamaria.com/anna-maria-rentals |
| Content gap and Seascape answer | Name Anna Maria Island first, then nearby pool homes in Bradenton/Sarasota, not on-island luxury beach homes. |
| Design/format strategy | Delete the unsourced stats strip. Keep an empty `.quick-stats` sentinel so the shared mobile CTA guard still has a scroll marker. No new layout, CSS system, or replacement claims. |
| Seascape proof available | Property fallback cities; existing near-island aside; book-direct guide "There is no fixed saving." |
| Tools/plugins used | Repo source, public web search, content gate. No paid lookup. No Hostaway write. Compound Writing (`cw-draft`, `cw-line-edit`) is not installed in this session; drafting was native. |
| Decision and reason | Repair the ranking snippet and unsourced stats on the existing URL. Do not create an on-island page. |

## Cluster In Scope

- canonical winner URL: `/guides/anna-maria-island-area-guide/`
- feeder pages: none changed
- money destination: `/stays/vacation-rentals-near-anna-maria-island/` and `/stays/anna-maria-island-vacation-rentals/`
- active lane: existing-page truth repair feeding direct-book stay intent

## Source Files Changed

- `src/guides/anna-maria-island-area-guide/index.html`
- `src/llms.txt`
- `docs/status/page-ledger.json`
- `docs/status/page-ledger-live-checks.json`
- `scripts/enforcement/ami-area-guide-truth.test.js`
- `scripts/recovery/assert-live-smoke.js`
- `scripts/recovery/validate-ami-area-guide-smoke.js`
- `scripts/enforcement/recovery-smoke-ami-area-guide.test.js`

## Not In Scope

- new pages or URL changes
- other area guides or their stats strips
- mobile "No platform fees" bars
- LocalBusiness schema on this page
- homepage
- production branch
- any ranking or booking-lift claim
