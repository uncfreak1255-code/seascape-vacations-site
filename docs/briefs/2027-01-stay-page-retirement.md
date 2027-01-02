# Brief: January stay page retirement

- lifecycle: active
- task scope: retire 12 stay pages that earned no Google clicks by 301 into the
  closest remaining page, repoint links and older redirects, and remove the
  layouts only those pages used. Records keep their copy in
  `src/_data/seoPages.json` with `rehomeTo`, so a page can be restored.
- approval: Sawyer, chat 2026-12-29: "Yes, retire them", answering "Retire the
  12 zero-click stay pages, starting January 5?" It covers these 12 only. The
  guide and owner page cleanup discussed beside it is not approved.
- completion or successor: record the merge SHA, the first production publish
  date T (ET) and the verdict here. The PR stays a draft until 2027-01-05.

## Content Gate Inputs

- persona: a guest comparing private homes near Anna Maria Island and Bradenton.
- primary keyword: bradenton vacation rentals
- secondary keywords: anna maria island vacation rentals, large group vacation
  rentals bradenton, bradenton vacation rentals near beaches
- audience pattern: guests narrowing by group size, beach drive or pool who
  need a page that shows homes matching that need.
- proof source: OpenSEO Search Console, `sc-domain:seascape-vacations.com`,
  2026-06-01 to 2026-12-26 and 2026-11-29 to 2026-12-26 by page, read
  2026-12-29; home facts from `src/_data/properties-fallback.json`.
- required internal links: /stays/bradenton-vacation-rentals/, /stays/anna-maria-island-vacation-rentals/, /stays/large-group-vacation-rentals-bradenton/, /stays/bradenton-vacation-rentals-near-beaches/
- CTA target: unchanged on every surviving page; guide links that pointed at a
  retired page now open its destination.
- anti-claims: no beachfront or on-island homes, no waterfront claim beyond
  Dockside Dreams, no new price, capacity, amenity or safety claim.

## Required Internal Link Map

- src/guides/anna-maria-island-area-guide/index.html: /stays/vacation-rentals-near-anna-maria-island/, /stays/anna-maria-island-vacation-rentals/
- src/guides/anna-maria-island-beaches.html: /guides/shelling-guide-florida/, /guides/family-vacation-anna-maria-island/
- src/guides/anna-maria-island-noise-ordinance-guide.html: /properties/, /guides/
- src/guides/anna-maria-island-vacation-cost.html: /stays/anna-maria-island-vacation-rentals/, /properties/
- src/guides/anna-maria-island-vs-clearwater-beach.html: /stays/vacation-rentals-near-anna-maria-island/, /stays/anna-maria-island-vacation-rentals/
- src/guides/anna-maria-island-vs-longboat-key.html: /stays/vacation-rentals-near-anna-maria-island/, /stays/book-direct-anna-maria-island/
- src/guides/anna-maria-island-vs-siesta-key.html: /stays/anna-maria-island-vacation-rentals/, /stays/bradenton-vacation-rentals-near-beaches/
- src/guides/best-restaurants-anna-maria-island.html: /stays/anniversary-trip-rentals-florida/, /stays/bradenton-waterfront-vacation-rentals/
- src/guides/best-time-visit-anna-maria-island.html: /stays/large-group-vacation-rentals-bradenton/, /stays/vacation-rentals-near-anna-maria-island/
- src/guides/best-waterfront-restaurants-with-boat-dock.html: /properties/, /guides/
- src/guides/bradenton-area-guide/index.html: /stays/vacation-rentals-with-pool-and-hot-tub/, /stays/vacation-rentals-near-img-academy/
- src/guides/bradenton-beach-area-guide/index.html: /stays/anna-maria-island-vacation-rentals/, /stays/bradenton-vacation-rentals-near-beaches/
- src/guides/bradenton-vs-sarasota-for-families/index.html: /stays/vacation-rentals-near-anna-maria-island/, /guides/bradenton-vs-sarasota/
- src/guides/bradenton-vs-tampa-vacation-rentals.html: /properties/, /guides/
- src/guides/do-you-need-a-car-anna-maria-island.html: /stays/extended-stay-vacation-rentals-florida/, /stays/anna-maria-island-vacation-rentals/
- src/guides/dolphins-manatees-bradenton.html: /stays/bradenton-waterfront-vacation-rentals/, /stays/dolphin-watching-vacation-rentals-florida/
- src/guides/family-vacation-anna-maria-island.html: /stays/large-group-vacation-rentals-bradenton/, /stays/babymoon-vacation-rentals-florida/
- src/guides/holmes-beach-area-guide/index.html: /stays/vacation-rentals-near-anna-maria-island/, /stays/vacation-rentals-with-pool-and-hot-tub/
- src/guides/holmes-beach-vs-bradenton-beach.html: /stays/book-direct-anna-maria-island/, /stays/vacation-rentals-near-anna-maria-island/
- src/guides/rainy-day-activities-bradenton-sarasota.html: /properties/, /stays/bradenton-vacation-rentals-near-beaches/
- src/guides/siesta-key-area-guide/index.html: /stays/siesta-key-area-vacation-rentals/, /stays/downtown-sarasota-vacation-rentals/
- src/guides/siesta-key-vs-anna-maria-island-families.html: /stays/anna-maria-island-vacation-rentals/, /stays/siesta-key-area-vacation-rentals/
- src/guides/snowbirds-guide-extended-stays-florida.html: /stays/snowbird-rentals-florida-gulf-coast/, /stays/extended-stay-vacation-rentals-florida/
- src/guides/spring-break-activities-bradenton-anna-maria-island/index.html: /properties/, /stays/spring-break-rentals-anna-maria-island/
- src/guides/srq-airport-to-anna-maria-island.html: /stays/anna-maria-island-vacation-rentals/, /stays/bradenton-vacation-rentals-near-beaches/
- src/guides/things-to-do-bradenton-fl.html: /stays/bradenton-waterfront-vacation-rentals/, /stays/fishing-vacation-rentals-bradenton/
- src/guides/where-to-stay-near-anna-maria-island/index.html: /stays/bradenton-vacation-rentals/, /stays/fishing-vacation-rentals-bradenton/

## Why This Batch

- From 2026-06-01 to 2026-12-26 the 40 stay pages with Search Console rows had
  108 clicks, 73 from three pages. These 12 had none.
- All eight homes appear across the remaining stay pages. The 12 repeat the
  same homes under broader or less accurate names: Seascape has no beachfront
  or on-island home.
- Seven other stay pages with no clicks stay because they have a distinct
  purpose or a verdict still open.
- What waits: guide merges and owner page cuts need their own yes.

### Destinations

| Retired page | Forwards to |
| --- | --- |
| `/stays/4-bedroom-vacation-rentals-florida/` | `/stays/large-group-vacation-rentals-bradenton/` |
| `/stays/large-group-vacation-rentals-anna-maria-island/` | `/stays/large-group-vacation-rentals-bradenton/` |
| `/stays/multigenerational-vacation-rentals-florida/` | `/stays/large-group-vacation-rentals-bradenton/` |
| `/stays/affordable-vacation-rentals-florida-gulf-coast/` | `/stays/bradenton-vacation-rentals/` |
| `/stays/anna-maria-island-beachfront-rentals/` | `/stays/anna-maria-island-vacation-rentals/` |
| `/stays/beach-house-rentals-florida-gulf-coast/` | `/stays/bradenton-vacation-rentals-near-beaches/` |
| `/stays/florida-gulf-coast-vacation-rentals/` | `/properties/` |
| `/stays/week-long-vacation-rentals-florida/` | `/properties/` |
| `/stays/family-vacation-rentals-anna-maria-island/` | `/stays/vacation-rentals-near-anna-maria-island/` |
| `/stays/kayaking-vacation-rentals-bradenton/` | `/stays/bradenton-waterfront-vacation-rentals/` |
| `/stays/romantic-getaway-anna-maria-island/` | `/stays/honeymoon-rentals-anna-maria-island/` |
| `/stays/bradenton-vacation-rentals-with-hot-tub/` | `/stays/vacation-rentals-with-pool-and-hot-tub/` |

## Experiment And Readback Contract

- hypothesis: removing 12 overlapping pages loses no clicks and does not hurt
  the pages they forward to.
- primary event: combined Search Console clicks and impressions for the eight
  destination stay pages. `/properties/` is read on its own line, because
  many other links feed it.
- guardrail event: `stay_view_property_click` on the destination stay pages.
- entry criteria: merged, published to `production`, live smoke passing.
- readback window: T is the ET date of the first production publish with this
  change. Post window T+1 through T+28, compared with the fixed 28 days
  2026-11-29 through 2026-12-26. Earliest final read T+31. Verdict Monday
  2027-02-08 when T is 2027-01-08 or earlier. If T is later, record the first
  Monday on or after T+31 before publishing.
- decision rule:
  1. Truth checks first. A retired URL that does not forward in one hop, or a
     destination that does not load, is fixed at once and is not a verdict.
  2. revert: destination impressions fall 30% or more, or a destination with
     100 or more baseline impressions loses 5 or more positions, while the
     control does not move the same way. The same tests apply to `/properties/`
     separately. Restoring pages is proposed to Sawyer.
  3. keep: checks pass and no revert test is met.
  4. keep-no-lift: keep, with no impression gain beyond the control's.
  5. insufficient evidence: a page with fewer than 100 baseline impressions is
     not judged on its own; only the combined total counts.

### Frozen baseline

Search Console, web, final data, 2026-11-29 to 2026-12-26, read 2026-12-29
(result `81ea4b91-d75c-44fe-94ec-9bef4f608f15`). Clicks / impressions / position.

- Retired, combined 0 / 678: beach house 0/271/27.0; Florida Gulf Coast
  0/243/21.3; week-long 0/68/12.9; AMI large group 0/36/36.6; family
  0/28/23.5; romantic 0/23/36.6; hot tub 0/7/5.7; beachfront 0/1/19.0;
  multigenerational 0/1/11.0; four-bedroom, affordable and kayaking no rows.
- Destinations, combined 2 / 835: AMI rentals 1/371/25.3; near beaches
  0/217/28.0; large group Bradenton 1/193/7.8; waterfront 0/47/6.0; honeymoon
  0/5/6.4; near AMI 0/1/2.0; Bradenton 0/1/6.0; pool and hot tub no rows.
- `/properties/`, separate line: 2/238/12.6 (result
  `11f6247c-3fc7-44a4-be33-db7a1d3627ed`). It receives Florida Gulf Coast and
  week-long, 311 of the 678 retired impressions.
- Control: `/stays/accessible-vacation-rentals-florida/` 4/244/17.9.
- GA4, 2026-09-26 to 2026-12-26, engaged seconds on the retired pages: family
  383, beachfront 184, four-bedroom 113, week-long 95, romantic 44,
  multigenerational 29, AMI large group 23, beach house 13, Florida Gulf Coast
  3, others 0.

### Blind predictions

| Metric | Direction | Band | Control | baselineRef | earlyReadSeen | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Destination clicks | flat | 0 to 5 in 28 days | accessible stay page | 2 clicks above | no | the retired pages had no clicks to pass on |
| Destination impressions | up or flat | -10% to +40% | accessible stay page | 835 above | no | up to 367 retired impressions forward to these pages |
| `/properties/` impressions | up or flat | -10% to +60% | accessible stay page | 238 above | no | up to 311 retired impressions forward here |

### Confounds

- Link edits change `seoPages.json`, so surviving stay pages get a new
  "Updated" date and sitemap date.
- Guide links changed on the same date, including the best-time guide. Its
  2027-01-04 watch ends before this change can go live.
- Two edited guides have open verdicts in the page ledger: AMI vs Longboat Key
  (2027-01-11) and rainy-day activities (2027-02-22). Only link targets and
  labels change there; note this publish date in both verdicts.
- Guest-savings lines came off the AMI vs Siesta Key, weather, best-time and
  shelling guides in #1372, merged 2026-12-29. Two of those guides also change
  links here, so do not credit a shift on them to the retirement alone.
- #1351, merged 2026-12-31 UTC, matched FAQ markup to visible answers on the AMI vs
  Siesta Key, weather, pet-friendly and Sarasota area guides. Treat a shift on
  those guides the same way.
- #1328 rebuilt the AMI beaches guide (live 2026-12-31, settling until 2027-01-28).
  This change repoints its links to retired pages (Settle-Override: link repair
  only), so treat a shift on that guide as confounded.
- January is peak planning season, so impressions may rise everywhere; the
  control covers that only partly.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Bradenton and near-Anna Maria Island vacation homes by pool, beach drive and group size |
| Searcher intent | Compare and book a private home |
| Current Seascape URL | https://seascape-vacations.com/stays/bradenton-vacation-rentals/ and the other destinations above |
| SERP observed date | 2026-12-29 |
| SERP stale after | 2027-01-29 |
| Current proof | Search Console by page, 2026-06-01 to 2026-12-26: 108 clicks across 40 stay pages, none on these 12 |
| Top visible competitors | annamarialifevacationrentals.com, islandvacationproperties.com, anchordownvacationrentals.com, vrbo.com, casamundo.com |
| Competitor angle | One collection page per town or amenity backed by many homes |
| Visual/format gap | Competitors show a large set of homes per page; Seascape repeats eight homes across dozens of pages |
| Seascape gap | Overlapping pages with the same homes and few outside links |
| Search fit | Fewer pages, each matching what the homes offer |
| Local/GBP proof | Not applicable: no local-pack or Google Business Profile claim |
| AEO/readback note | An AI Overview and a vacation rental pack appear for the inspected query. AI figures are information only and do not decide the verdict |
| Recommendation | 301 each page to its closest remaining page and repoint links |
| Attack status | completed |
| Query variants inspected | bradenton vacation rentals with pool |
| SERP source | OpenSEO live Google results, US desktop, depth 20, observed 2026-12-29 |
| Competitor URLs inspected | https://annamarialifevacationrentals.com, https://www.anchordownvacationrentals.com, https://www.vrbo.com, as listed in the observed results |
| Content gap and Seascape answer | Repetition, not missing copy. Keep one accurate page per need |
| Design/format strategy | No design change; destinations keep the shared stay layout |
| Seascape proof available | Verified home facts and drive times already on the destination pages |
| Tools/plugins used | OpenSEO Search Console, GA4 and live results; current source and Git history |
| OpenSEO evidence | report c60dfd65-0b6e-4796-9d71-95bc08610f94, 2026-12-29: decided which 12 pages to retire; guide edits only repoint links and their labels |
| Decision and reason | Retire. The pages earned no clicks in seven months, repeat other pages and can be restored from Git |

## Cluster In Scope

- canonical winner URL(s): the destinations above
- feeder pages: 28 guide files whose links or labels changed
- aliases or retired URLs: the 12 routes, plus older redirects that pointed at them
- money destination: property pages through `stay_view_property_click`
- active lane: direct-book stay intent

## Source And Proof Constraints

- property truth needed: capacity and amenities from `src/_data/properties-fallback.json`
- owner proof asset needed: none
- claims that are off-limits: see anti-claims
- Seascape-specific proof: the four near-island homes and their drive times,
  already on the destination pages

## Page Builder Tasks

- Source files changed in this batch:
  - `src/_data/seoPages.json`
  - `src/_data/staysPages.js`
  - `src/_redirects`
  - `scripts/redirects/retired-stays`
  - `src/_includes/partials/stay-family-homes.njk`
  - `src/_includes/partials/stay-faq-section.njk`
  - `src/_includes/partials/stay-hero-content.njk`
  - `src/_includes/partials/stay-intro-copy.njk`
  - `src/_includes/partials/stay-main-hero.njk`
  - `src/_includes/partials/stay-scripts.njk`
  - `src/_includes/partials/stay-weekly-booking.njk`
  - `src/_includes/partials/stay-weekly-hero.njk`
  - `src/guides/anna-maria-island-area-guide/index.html`
  - `src/guides/anna-maria-island-beaches.html`
  - `src/guides/anna-maria-island-noise-ordinance-guide.html`
  - `src/guides/anna-maria-island-vacation-cost.html`
  - `src/guides/anna-maria-island-vs-clearwater-beach.html`
  - `src/guides/anna-maria-island-vs-longboat-key.html`
  - `src/guides/anna-maria-island-vs-siesta-key.html`
  - `src/guides/best-restaurants-anna-maria-island.html`
  - `src/guides/best-time-visit-anna-maria-island.html`
  - `src/guides/best-waterfront-restaurants-with-boat-dock.html`
  - `src/guides/bradenton-area-guide/index.html`
  - `src/guides/bradenton-beach-area-guide/index.html`
  - `src/guides/bradenton-vs-sarasota-for-families/index.html`
  - `src/guides/bradenton-vs-tampa-vacation-rentals.html`
  - `src/guides/do-you-need-a-car-anna-maria-island.html`
  - `src/guides/dolphins-manatees-bradenton.html`
  - `src/guides/family-vacation-anna-maria-island.html`
  - `src/guides/holmes-beach-area-guide/index.html`
  - `src/guides/holmes-beach-vs-bradenton-beach.html`
  - `src/guides/index.njk`
  - `src/guides/rainy-day-activities-bradenton-sarasota.html`
  - `src/guides/siesta-key-area-guide/index.html`
  - `src/guides/siesta-key-vs-anna-maria-island-families.html`
  - `src/guides/snowbirds-guide-extended-stays-florida.html`
  - `src/guides/spring-break-activities-bradenton-anna-maria-island/index.html`
  - `src/guides/srq-airport-to-anna-maria-island.html`
  - `src/guides/things-to-do-bradenton-fl.html`
  - `src/guides/where-to-stay-near-anna-maria-island/index.html`
  - `src/llms.txt`
  - `src/stays/stays.njk`
- redirect work: one hop from each route with and without its trailing slash
- internal-link work: no link to a retired route remains in `src/`
- tracking: `stay_view_property_click` still fires on destination home cards

## Voice Editor Checklist

- link labels name what the destination shows
- no label promises beachfront, on-island or plural waterfront homes

## Release Gate Checklist

- routes to smoke test: the 12 redirects (`scripts/recovery/stay-wave1-live.js`)
- commands: `npm run verify:release`, affected Playwright specs
- regression risks: redirect chains, orphaned stay pages, a guide label that
  no longer matches its link

## Done When

- live: all 12 routes return one 301 to a page that loads, and the verdict is
  written here on its date

## Post-Reread Outcome

- pending: T, final read and verdict not yet recorded

## Not In Scope

- guide merges, owner page cuts, title or description changes
- new pages
