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
  Desk measurement plan fixed 2026-12-22 (matched 21-day windows, fixed baseline
  2026-11-30..2026-12-20, binding verdict Monday 2027-01-18 when T <= 2026-12-24).
- completion or successor: record the merge SHA, the first production publish
  date T (ET), the measurements.jsonl baseline row ids (already cited below),
  the blind prediction and the keep-or-revert verdict here. Binding verdict
  date is Monday 2027-01-18 when T is Thu 2026-12-24 or earlier (see "Windows
  and verdict date"). If T would be later, stop and ask Sawyer; never move the
  date silently. Analytics PR #571 must merge before this site PR.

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
  observed 2026-12-17; official 21-day final baselines 2026-11-30 to 2026-12-20
  in seascape-analytics PR #571 (head `60c8d4e88379b1ebbd27b78a8b4141af78ef3f1b`).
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
  - `shelling-guide-florida`: its Nov 30 `keep-no-lift` verdict stands and its
    held-guide freeze ended 2026-12-21. This batch only repoints one related-guides
    card (label and href) from the retired Siesta beach URL to
    `/guides/siesta-key-area-guide/` so the internal-link validator stays clean.
    That card change cannot contaminate any active shelling measurement.

## Experiment And Readback Contract

- hypothesis: consolidating duplicate town guides lifts the surviving area guides'
  impressions and position for town queries without losing clicks.
- primary event: Search Console clicks and impressions for the three surviving
  area guides plus the retired URLs.
- guardrail event: combined clicks for each town pair must not fall below the
  baseline (all retired URLs had 0 clicks, so any loss shows on the survivors).
- entry criteria: merged, published to `production`, and passing live smoke.
### Windows and verdict date
- T = the ET date of the first production publish that contains this PR (the
  daily ~4:05 AM ET / 09:05 UTC production run), not the merge date. Record T
  from the verified deployment.
- To preserve the Monday 2027-01-18 keep-or-revert decision with fully final
  Search Console data (2-3 day reporting lag) and exact weekday balance, this
  consolidation uses matched 21-day (3-week) windows for any publish T on or
  before Thu 2026-12-24:
  - Post window: T+1 through T+21 (21 full days; publish day T excluded).
  - Baseline window: one fixed window for all eight guides,
    2026-11-30 through 2026-12-20 (21 days, 3 of each weekday, already final).
    Do not re-record a T-21..T-1 baseline: it cannot be final before merge and
    would change the row ids the predictions cite.
  - Earliest final read: T+24 (allows 3-day Search Console lag; GA4 lags 24-48h).
  - Verdict date: Monday 2027-01-18 (binding keep-or-revert decision in the
    Monday SEO loop).
- If T = Wed 2026-12-23: post 2026-12-24..2027-01-13; earliest final read Sat
  2027-01-16 (2 days before the verdict); verdict Mon 2027-01-18. Final data
  can be available by Jan 18 under the 2-3 day lag.
- If T = Thu 2026-12-24: post 2026-12-25..2027-01-14; earliest final read Sun
  2027-01-17 (1 day before the verdict); verdict Mon 2027-01-18. Final data
  can be available by Jan 18 under the 2-3 day lag.
- This holds only if T is Thursday 2026-12-24 or earlier, meaning merged before
  the ~4:05 AM ET publish that day. If T would be later, stop and ask Sawyer;
  never move the date silently.
- 2027-01-18 also remains the verdict date of the unrelated ledger entries
  /guides/how-to-get-to-anna-maria-island/ and /guides/flights-to-anna-maria-island/.

### Baselines (recorded BEFORE merge; fixed; never re-recorded)
- Official `kind: baseline` rows are in seascape-analytics PR #571, head
  `60c8d4e88379b1ebbd27b78a8b4141af78ef3f1b` (open, not merged). #571 must merge
  before this site PR. Window 2026-11-30 to 2026-12-20 (21 days), web, final,
  exact page filter, `sc-domain:seascape-vacations.com`,
  `coverage_verified: true`, site SHA `459943769b19d9c11b3f9410c015c3a6638b62e3`.
  Do not re-record these rows.
- Eight official rows (clicks / impressions; position when recorded):
  - /guides/holmes-beach/ — `m-5dfe7a02cece66e0`, 0/7
  - /guides/bradenton-beach/ — `m-71704cc4c96dcc62`, 0/1
  - /guides/siesta-key-beach-guide/ — `m-4df120b2eaf1c318`, 0/9
  - /guides/holmes-beach-area-guide/ — `m-ace685451c91767b`, 0/36, position 50.72
  - /guides/bradenton-beach-area-guide/ — `m-0ab6d15d44963ed2`, 0/0
    (recorded, verified zero; not a missing row)
  - /guides/siesta-key-area-guide/ — `m-570a21a40656dde0`, 2/22,543, position 8.02
  - /guides/longboat-key-area-guide/ (primary control) — `m-39562ead3188a785`,
    1/38, position 11.42
  - /guides/dolphins-manatees-bradenton/ (secondary control) —
    `m-535b3ebf1be93c45`, 12/1,051, position 8.67
- Town-pair baseline = retired URL + surviving URL, summed clicks and
  impressions (position judged on the surviving URL).
- Primary control is /guides/longboat-key-area-guide/ (same area-guide template,
  unchanged). Secondary control is /guides/dolphins-manatees-bradenton/.
  State plainly: the primary control is low-volume (38 impressions in the
  baseline window).
- GA4 guide events (guide_stay_click, guide_book_direct_click) and booking
  handoffs: the nightly box export daily_owner_guide_funnel_core.csv (2026-05-12
  to 2026-12-17) has no rows for any of the six guide URLs, so the GA4 baseline
  is missing, not zero. GA4 is information only for this verdict unless
  Analytics records a covered baseline.

### Blind prediction (written BEFORE merge; earlyReadSeen false)
- Write one prediction per surviving route in this brief before merge, with the
  page-ledger-predictions.json fields: metric, direction, band, control,
  baselineRef, earlyReadSeen, why.
- `page-ledger-predictions.json` cannot hold these yet:
  `page-ledger-predictions.test.js` rejects a prediction whose route has no
  `page-ledger.json` entry, and page-ledger.json is 19,936 of its 20,000-byte
  limit on main. Keep the predictions here, committed before merge.
- earlyReadSeen is false on every prediction. Nothing has shipped, so no
  post-change data exists.
- Committed predictions (real baseline row ids for both URLs of each pair):
  - /guides/siesta-key-area-guide/: metric gsc-impressions (town pair),
    direction flat, band none; secondary gsc-clicks flat, band none; control
    /guides/longboat-key-area-guide/; baselineRef
    `m-4df120b2eaf1c318` + `m-570a21a40656dde0`; earlyReadSeen false; why: the
    retired Siesta beach guide had 9 impressions in the 21-day baseline, so
    consolidation has little signal to transfer; the area guide already carries
    the town queries.
  - /guides/holmes-beach-area-guide/: metric gsc-impressions (town pair),
    direction up, band small; secondary gsc-clicks flat, band none; control
    /guides/longboat-key-area-guide/; baselineRef
    `m-5dfe7a02cece66e0` + `m-ace685451c91767b`; earlyReadSeen false; why:
    signals from the retired town guide move to one indexed URL, but the pair
    is low-volume (43 impressions combined).
  - /guides/bradenton-beach-area-guide/: declared insufficient evidence in
    advance. The Bradenton Beach pair has 1 impression in total across the
    baseline window (retired 1 + surviving recorded 0). No scored prediction
    (no direction/band). Never call keep or revert on traffic for this pair.
    Truth checks still apply. baselineRef `m-71704cc4c96dcc62` +
    `m-0ab6d15d44963ed2`; earlyReadSeen false; control
    /guides/longboat-key-area-guide/ (for confound context only).

### Confounds
- Label the verdict confounded. The baseline overlaps the December 2026 core
  update (rolled out Dec 2 to Dec 18, 2026) and the Dec 8-9 spam update.
- The post window covers Christmas, New Year and the start of snowbird season.
- Judge each town pair against Longboat Key (/guides/longboat-key-area-guide/),
  the primary control, over the same two windows: compare the pair's change
  with the control's change. The control is low-volume (38 impressions in the
  baseline window).
- Record any other publish that changes a surviving guide, a retired URL's
  redirect, or a control inside the window. Known overlap: #1245 changes one
  stays link on /guides/siesta-key-area-guide/ (label unchanged); note it if
  #1245 publishes inside the window.

### Decision rule
Bands follow page-ledger-predictions.json: baseline 10 or more, none = change
under 20%, small = 20-100%, large = over 100%; baseline under 10, none = change
of 2 or fewer, small = 3-9, large = 10 or more.
- Truth checks first (any failure = fix or revert, regardless of traffic): each
  retired URL and its no-slash, .html and /index.html variants returns one 301
  hop to its surviving guide; each surviving guide returns 200, index,follow and
  a self canonical; no built page links to a retired URL; the #1166 Coquina
  pet-rule sentence is present on /guides/bradenton-beach-area-guide/.
- revert (propose): truth checks pass, but a scored town pair's combined clicks
  fall beyond the none band, or the surviving URL's impressions fall 30% or
  more, or its position worsens by 5 or more places, while the primary control
  does not move the same way. Removing or restoring pages is Sawyer's call, so
  a revert is a proposal. The Bradenton Beach pair is never scored this way.
- keep: truth checks pass and no scored town pair meets the revert test.
- keep-no-lift: keep, and no scored town pair gained impressions beyond the
  none band relative to the control.
- insufficient evidence: a town pair has fewer than 10 combined impressions in
  both the baseline and post windows. Control volume does not block this call
  (the old rule required the pair and the control both under 10, which would
  miss the Bradenton Beach pair while Longboat Key has 38). Record that; do not
  call it keep or revert on traffic. Truth checks still apply. The Bradenton
  Beach pair is declared insufficient evidence in advance from its 1-impression
  baseline.
- Missing evidence: if the matched baseline and final-read rows are not both
  recorded on the verdict date, or the post window is not fully final, do not
  force a verdict. Log the blocker, owner Analytics, next check 3-4 days later.
  A verdict that cites Search Console figures names both row ids per URL: the
  baseline and the final-read.
- Gen-AI (AI features) figures are information only and never decide the verdict.

### Tracking and coordination
- Results log: Analytics records the eight baseline rows before merge (PR #571)
  and the `final-read` rows after T+21 is final; Analytics #556 owns per-route
  evidence or blockers for the Monday loop.
- Ledger: record this consolidation beside #1245's entry in
  `docs/status/page-ledger-consolidations.json` once that file is on main, with
  T, the verdict date and row ids. Until then it lives in this brief.
- D3: while this verdict is open, make no other change to the three surviving
  guides or the controls.
- #1245 overlap (verified live 2026-12-22 against #1283 head `c46067c7` and
  #1245 head `80ccb3e4`): eight shared files —
  `eleventy.config.js`,
  `scripts/enforcement/indexation-link-graph.test.js`,
  `scripts/enforcement/seo-structure.test.js`,
  `src/_redirects`,
  `src/guides/holmes-beach.html` (deleted by #1283; edited by #1245),
  `src/guides/index.njk`,
  `tests/visual/__screenshots__/desktop-chromium/visual.spec.js/guides-index.png`,
  `tests/visual/__screenshots__/mobile-chromium/visual.spec.js/guides-index.png`.
  Four actual cross-PR conflicts when #1245 lands after #1283:
  `eleventy.config.js`, `src/guides/holmes-beach.html`, and both
  `guides-index.png` screenshots. #1283 merges first; #1245 resolves those
  conflicts afterwards (combine redirect fragments, keep the holmes-beach
  deletion, refresh the guides-index baselines).
- After the first production publish: verify the redirects in one hop, record
  the actual T (ET), and run the #1166 live check on
  /guides/bradenton-beach-area-guide/.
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
| Current proof | Current source read 2026-12-17: the retired pages and area guides cover the same towns; GSC 6-month by page shows 0 clicks on all three retired URLs; official 21-day baselines recorded in analytics PR #571 |
| Top visible competitors | tripadvisor.com, mikenormanrealty.com, villagiant.com, sandee.com, annamaria.com, geovea.com |
| Competitor angle | Single deep town pages or attraction lists, one URL per town; knowledge panel and AI Overview sit above them on all three queries |
| Visual/format gap | Competitors win with one consolidated town page; Seascape splits each town across two thinner pages |
| Seascape gap | seascape-vacations.com is not in the organic top 20 for any of the three queries; duplicate pages split relevance |
| Search fit | Fits: one strong URL per town is the format the SERP rewards |
| Local/GBP proof | Not applicable: the change consolidates informational guides and makes no local-pack or Google Business Profile claim |
| AEO/readback note | AI Overview appears on all three queries; one canonical town guide gives AI answers a single citable source. Read back at the 21-day verdict on Monday 2027-01-18 |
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
