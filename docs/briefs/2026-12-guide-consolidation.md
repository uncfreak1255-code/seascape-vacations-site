# Brief: December guide consolidation

- lifecycle: active
- task scope: retire three duplicate or dead guides by 301 into their stronger
  area-guide siblings (`/guides/holmes-beach/` -> `/guides/holmes-beach-area-guide/`,
  `/guides/bradenton-beach/` -> `/guides/bradenton-beach-area-guide/`,
  `/guides/siesta-key-beach-guide/` -> `/guides/siesta-key-area-guide/`), repoint
  internal links and the guides hub, and collapse old redirects so none chains.
- approval: Sawyer, chat 2026-12-17: approved retiring dead guides by 301 and
  "you have approval to figure this out as my lead seascape seo specialist",
  judged by Seascape's best overall outcome. This is a separate approved scope
  beside the Bradenton owner slot; it changes no copy on the surviving pages.
- completion or successor: record the merge SHA and the keep-or-revert verdict
  (due 2027-01-18) here.

## Content Gate Inputs

- persona: a guest planning an Anna Maria Island or Sarasota-area beach stay who
  searches a town or beach name.
- primary keyword: holmes beach florida
- secondary keywords: bradenton beach florida, siesta key beach, holmes beach guide,
  bradenton beach guide
- audience pattern: early-stage trip planners comparing island towns before
  choosing where to stay.
- proof source: OpenSEO Search Console, `sc-domain:seascape-vacations.com`,
  2026-06-17 to 2026-12-16 by page; OpenSEO SERP results
  `3882ca8d-9d68-472a-b95d-5cf28b3601a8` and `87aee1d9-2d71-484e-a523-5bd271527b8c`,
  observed 2026-12-17.
- required internal links: /guides/siesta-key-area-guide/, /stays/bradenton-vacation-rentals-near-beaches/
  (present on both edited guides; the hub and town guides link directly to the Holmes Beach and Bradenton Beach area guides)
- CTA target: unchanged; each surviving area guide keeps its existing stays CTA.
- anti-claims: no new prices, capacity or amenity claims. The only text carried
  over is the #1166 Coquina pet-rule sentence, moved verbatim from the retired
  Bradenton Beach guide into `/guides/bradenton-beach-area-guide/` so that fact fix survives.

## Why This Batch

- Six months of Search Console data show each retired page earning no clicks:
  `/guides/holmes-beach/` 119 impressions, 0 clicks, position 10.7;
  `/guides/bradenton-beach/` 134 impressions, 0 clicks, position 41.5;
  `/guides/siesta-key-beach-guide/` 39 impressions, 0 clicks.
- Each is a thin duplicate of an area guide that covers the same town, so the two
  pages split one query family. Merging the signals into one URL per town is the
  standard fix and costs no new copy.
- Not changed, with reasons:
  - Title or meta CTR edits: none justified. The SRQ airport guide's high GSC
    position appears in AI Overview citations (it is not in the organic top 20),
    and "siesta key" is a navigational head term where Seascape has no homes.
  - `/guides/anna-maria-city/`: its natural target, the AMI area guide, is in
    measurement until 2026-12-28; revisit after.
  - `/guides/bradenton-insider-guide/` (227 impressions, 4 clicks): needs a
    content-merge review, and its inbound guide is in #1099 measurement.
  - Spring-break guide: seasonal; judge after February-March data.
  - `shelling-guide-florida` is a held guide (measurement ends 2026-12-21). Its
    related-guides card linked to the retired Siesta beach URL, and the internal
    link validator rejects a link to a redirected page, so this batch repoints
    that one card (label and href only) to `/guides/siesta-key-area-guide/`.
    Merge is held until 2026-12-22 so the change lands after its measurement.

## Experiment And Readback Contract

- hypothesis: consolidating duplicate town guides lifts the surviving area guides'
  impressions and position for town queries without losing clicks.
- primary event: Search Console clicks and impressions for the three surviving
  area guides plus the retired URLs.
- guardrail event: combined clicks for each town pair must not fall below the
  baseline (all retired URLs had 0 clicks, so any loss shows on the survivors).
- entry criteria: merged, published to `production`, and passing live smoke.
- readback window: 28 days after live.
- tracking: baseline and keep-or-revert date live in this brief, not
  `docs/status/page-ledger.json`. The ledger covers title, meta, heading and body
  changes and sat at its 20,000-byte cap on 2026-12-17. Verdict due 2027-01-18
  (Monday); record 28-day results-log baseline rows for the three surviving
  routes before then.
- decision rule: keep if the surviving guides' impressions hold or rise and clicks
  do not fall; revert the redirects and restore the pages from Git if the
  survivors lose clicks against baseline.
- visual baselines: the guides hub and shelling guide screenshots changed only
  by this PR's link removals; `update-visual-baselines.yml` runs 50137881778 and
  50137895893 refreshed them on 2026-12-17.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Town and beach names: "holmes beach florida", "bradenton beach florida", "siesta key beach" |
| Searcher intent | Informational trip planning about a beach town; a small share converts to stay searches |
| Current Seascape URL | https://seascape-vacations.com/guides/holmes-beach/, /guides/bradenton-beach/, /guides/siesta-key-beach-guide/ (retired) and their area-guide siblings |
| SERP observed date | 2026-12-17 |
| SERP stale after | 2027-01-17 |
| Current proof | Current source read 2026-12-17: the retired pages and area guides cover the same towns; GSC 6-month by page shows 0 clicks on all three retired URLs |
| Top visible competitors | tripadvisor.com, mikenormanrealty.com, villagiant.com, sandee.com, annamaria.com, geovea.com |
| Competitor angle | Single deep town pages or attraction lists, one URL per town; knowledge panel and AI Overview sit above them on all three queries |
| Visual/format gap | Competitors win with one consolidated town page; Seascape splits each town across two thinner pages |
| Seascape gap | seascape-vacations.com is not in the organic top 20 for any of the three queries; duplicate pages split relevance |
| Search fit | Fits: one strong URL per town is the format the SERP rewards |
| Local/GBP proof | Not applicable: the change consolidates informational guides and makes no local-pack or Google Business Profile claim |
| AEO/readback note | AI Overview appears on all three queries; one canonical town guide gives AI answers a single citable source. Read back at the 28-day verdict |
| Recommendation | 301 each retired guide into its area-guide sibling, repoint internal links, keep surviving copy unchanged |
| Attack status | completed |
| Query variants inspected | holmes beach florida; bradenton beach florida; siesta key beach; sarasota airport to anna maria island; sarasota to anna maria island |
| SERP source | OpenSEO SERP (DataForSEO, US, desktop, depth 20) observed 2026-12-17, results 3882ca8d-9d68-472a-b95d-5cf28b3601a8 and 87aee1d9-2d71-484e-a523-5bd271527b8c |
| Competitor URLs inspected | https://www.villagiant.com (Bradenton Beach guide), https://sandee.com (Bradenton Beach and Siesta Beach pages), https://www.tripadvisor.com (Holmes Beach things to do) |
| Content gap and Seascape answer | Gap is split relevance, not missing content; the answer is one surviving guide per town |
| Design/format strategy | No design change; surviving pages keep their layout |
| Seascape proof available | GSC by-page data and the surviving area guides' existing content |
| Tools/plugins used | OpenSEO MCP (Search Console performance, SERP results), current source and Git history |
| Decision and reason | Consolidate now: three zero-click duplicates with a stronger sibling each; no copy risk and reversible from Git |
