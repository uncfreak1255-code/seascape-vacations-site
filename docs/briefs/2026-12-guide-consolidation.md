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
- completion or successor: record the merge SHA, the first production publish
  date T (ET), the measurements.jsonl baseline row ids, the blind prediction and
  the keep-or-revert verdict here. The verdict date is the Monday on or after
  T+31 (see "Windows and verdict date" below). For a publish on 2026-12-22 that
  is 2027-01-25, not 2027-01-18.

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
### Windows and verdict date
- T = the ET date of the first production publish that contains this PR (the
  daily ~4:05 AM ET production run), not the merge date and not the day the
  merge hold ends. Record T from the verified deployment.
- Post window: T+1 through T+28 (28 full days; the publish day T is excluded
  because it mixes old and new serving).
- Baseline window: T-28 through T-1 (28 days, the same four of each weekday).
- Reporting lag: Search Console runs 2-3 days behind and only final data counts;
  GA4 runs 24-48 hours behind. The earliest final read is T+31.
- Verdict date: the Monday on or after T+31, in the Monday SEO loop.
- If published on Tue 2026-12-22: baseline 2026-11-24 to 2026-12-21; post
  2026-12-23 to 2027-01-19; earliest final read Fri 2027-01-22; verdict
  Mon 2027-01-25.
- If published on Wed 2026-12-23 (for example merged on Dec 22 after that
  morning's production run): baseline 2026-11-25 to 2026-12-22; post 2026-12-24
  to 2027-01-20; earliest final read Sat 2027-01-23; verdict Mon 2027-01-25.
- If the publish slips later, recompute every date from the actual T with the
  same rules. 2027-01-18 is not a valid verdict date for any T on or after
  2026-12-22: from a 2026-12-22 publish, 2027-01-18 is only T+27 and includes
  the publish day.
- 2027-01-18 stays the verdict date of the unrelated ledger entries
  /guides/how-to-get-to-anna-maria-island/ and /guides/flights-to-anna-maria-island/.

### Baselines (record BEFORE merge)
- Before merge, Analytics records final-data `kind: baseline` rows in
  `seascape-analytics docs/status/measurements.jsonl` for the window T-28 to T-1
  (or, if merged before T-1 is final, for the latest final 28-day window, then
  re-records T-28 to T-1 once it is final and before any post-publish read) for:
  - surviving: /guides/holmes-beach-area-guide/, /guides/bradenton-beach-area-guide/,
    /guides/siesta-key-area-guide/
  - retired: /guides/holmes-beach/, /guides/bradenton-beach/,
    /guides/siesta-key-beach-guide/
  - controls: /guides/longboat-key-area-guide/ (primary, same area-guide template,
    unchanged) and /guides/dolphins-manatees-bradenton/ (secondary, sitewide
    guide control).
  A page with no Search Console rows is recorded as a zero row with
  coverage_verified, not left missing.
- Town-pair baseline = retired URL + surviving URL, summed clicks and
  impressions (position judged on the surviving URL).
- As of 2026-12-18 measurements.jsonl has 15 rows, all `baseline`, and none for
  any of these nine URLs. Context only, not a baseline: GSC 28 days 2026-11-10 to
  2026-12-07 (box copy seo-system/design-2026-12-10/pages28.json):
  /guides/siesta-key-area-guide/ 2 clicks / 12,905 impressions / position 8.0;
  /guides/holmes-beach/ 0 / 6 / 14.5; /guides/bradenton-beach/ 0 / 1 / 8.0;
  /guides/siesta-key-beach-guide/ 0 / 12 / 14.8;
  /guides/longboat-key-area-guide/ 0 / 63 / 8.1;
  /guides/dolphins-manatees-bradenton/ 32 / 1,612 / 7.2;
  /guides/holmes-beach-area-guide/ and /guides/bradenton-beach-area-guide/ have no
  row in that export (unverified whether zero or omitted).
- GA4 guide events (guide_stay_click, guide_book_direct_click) and booking
  handoffs: the nightly box export daily_owner_guide_funnel_core.csv (2026-05-12
  to 2026-12-17) has no rows for any of the six guide URLs, so the GA4 baseline
  is missing, not zero. GA4 is information only for this verdict unless
  Analytics records a covered baseline.

### Blind prediction (write BEFORE merge)
- Write one prediction per surviving route in this brief before merge, with the
  page-ledger-predictions.json fields: metric, direction, band, control,
  baselineRef, earlyReadSeen, why.
- `page-ledger-predictions.json` cannot hold these yet:
  `page-ledger-predictions.test.js` rejects a prediction whose route has no
  `page-ledger.json` entry, and page-ledger.json is 19,936 of its 20,000-byte
  limit on main c9a69d8. Keep the predictions here, committed before merge.
- earlyReadSeen must be false. Nothing has shipped, so no post-change data exists.
- Desk proposal, to be committed before merge:
  - /guides/siesta-key-area-guide/: metric gsc-impressions (town pair),
    direction flat, band none; secondary gsc-clicks flat, band none; control
    /guides/longboat-key-area-guide/; baselineRef = the baseline row ids above;
    why: the retired Siesta beach guide had about 12 impressions in 28 days, so
    consolidation has little signal to transfer; the area guide already carries
    the town queries.
  - /guides/holmes-beach-area-guide/ and /guides/bradenton-beach-area-guide/:
    metric gsc-impressions (town pair), direction up, band small; secondary
    gsc-clicks flat, band none; control /guides/longboat-key-area-guide/;
    baselineRef = the baseline row ids above; why: signals from the retired town
    guide move to one indexed URL per town, but both pairs are low-volume.

### Confounds
- The baseline overlaps the December 2026 core update (rolled out Dec 2 to
  Dec 18, 2026; completed 5:10 AM ET Dec 18) and the Dec 8-9 spam update.
- The post window covers Christmas, New Year and the start of snowbird season.
- Label the verdict confounded and judge each town pair relative to the controls
  over the same two windows: compare the pair's change with the control's change.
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
- revert (propose): truth checks pass, but a town pair's combined clicks fall
  beyond the none band, or the surviving URL's impressions fall 30% or more, or
  its position worsens by 5 or more places, while the primary control does not
  move the same way. Removing or restoring pages is Sawyer's call, so a revert
  is a proposal.
- keep: truth checks pass and no town pair meets the revert test.
- keep-no-lift: keep, and no town pair gained impressions beyond the none band
  relative to the control.
- insufficient evidence: a town pair and its control both have fewer than 10
  impressions in both windows. Record that; do not call it keep or revert on
  traffic. Truth checks still apply.
- Missing evidence: if the matched baseline and final-read rows are not both
  recorded on the verdict date, or the post window is not fully final, do not
  force a verdict. Log the blocker, owner Analytics, next check 3-4 days later.
  A verdict that cites Search Console figures names both row ids per URL: the
  baseline and the final-read.
- Gen-AI (AI features) figures are information only and never decide the verdict.

### Tracking and coordination
- Results log: Analytics records the baseline rows before merge and the
  `final-read` rows after T+28 is final; Analytics #556 owns per-route evidence
  or blockers for the Monday loop.
- Ledger: record this consolidation beside #1245's entry in
  `docs/status/page-ledger-consolidations.json` once that file is on main, with
  T, the verdict date and row ids. Until then it lives in this brief.
- D3: while this verdict is open, make no other change to the three surviving
  guides or the controls.
- #1245: both PRs are held to 2026-12-22 and share src/_redirects,
  src/guides/index.njk and src/guides/holmes-beach.html (which this PR deletes).
  Whichever merges second keeps the deletion and re-checks redirects for one hop.
- The #1166 live check (overdue since 2026-12-14) now reads the Bradenton Beach
  area guide; run it on the first publish after merge.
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
