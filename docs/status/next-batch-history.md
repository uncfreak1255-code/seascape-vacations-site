# Next Batch — Historical Receipts

Companion to `docs/status/next-batch.md`. Dated receipts and closed notes live here so the live handoff surface stays editable under the file-size gate.

## Historical September 13 Receipt

Run date: 2026-09-13 (historical receipt; freshness below applies only to its
2026-09-05 to 2026-09-11 window, not to the current execution date).
A current joined Analytics receipt is required before using this read to open a
measured batch or make a current performance claim.

The targeted joined operator read was executed in `seascape-analytics` and
rendered here from its machine-readable next-batch decision receipt.

- Requested last-7-complete-day window: 2026-09-05 to 2026-09-11.
- Latest BigQuery GSC `data_date`: 2026-09-11.
- Site work gate: `clear` - joined GSC + GA4 read covers the requested window.
- Historical verdict: `fresh but below threshold`.
- Historical next move: owner cluster cannot clear by waiting - qualify one owner-direct, permissioned signal (see the Owner-Direct Intake Escalation section in seascape-vacations-site/docs/status/next-batch.md and seascape-vacations-site/docs/status/owner-direct-intake-policy.md). Do not use Airbnb or Vrbo host messaging; qualification is not a lead, named candidate state does not belong in the public site repo, and any one-to-one message still requires Sawyer's separate approval.
- Report recommendation: `hold-and-reread`.
- Reason: No cluster cleared the bar for a stronger next branch than holding for more readback.

Cluster read from the analytics receipt:

| cluster | pages | gsc_clicks | gsc_impressions | gsc_ctr | gsc_position | ga4_sessions |
|---|---:|---:|---:|---:|---:|---:|
| brand | 1 | 7 | 145 | 4.83% | 8.81 | 132 |
| catalog | 1 | 0 | 31 | 0.00% | 11.06 | 34 |
| guide_support | 1 | 0 | 66 | 0.00% | 7.21 | 0 |
| guide_winners | 4 | 23 | 3202 | 0.72% | 5.25 | 61 |
| owner_hub | 1 | 0 | 42 | 0.00% | 13.90 | 8 |
| owner_money | 4 | 0 | 25 | 0.00% | 11.60 | 2 |
| owner_support | 1 | 0 | 4 | 0.00% | 14.00 | 1 |
| property_pages | 1 | 0 | 1 | 0.00% | 8.00 | 10 |
| stay_money | 2 | 0 | 236 | 0.00% | 65.67 | 11 |
| stay_support | 2 | 0 | 34 | 0.00% | 18.26 | 3 |

SEO queue read from the analytics receipt:

| queue_bucket | pages | gsc_clicks | gsc_impressions | ga4_sessions |
|---|---:|---:|---:|---:|
| measurement issue | 1 | 7 | 1510 | 13 |
| too thin to call | 13 | 2 | 257 | 73 |
| wait | 4 | 21 | 2019 | 176 |

Do not open a new owner, stay, guide, GEO, or SEO expansion branch from this read.
If a tracked winner or money page has regressed, use `docs/process/ranking-regression-rescue.md` for a bounded rescue brief instead of waiting passively.
`docs/status/next-batch.md` should move to `open next batch` only when the analytics receipt says so.

## Bounded Attack Check — October 2, 2026

Attack status: `completed` for the existing AMI-versus-Siesta comparison.
Query variants checked: `Anna Maria Island vs Siesta Key vacation families` and
`best time visit Anna Maria Island`; guest destination-choice intent. Free web
search and competitor-page reads were used, not paid DataForSEO or a new rank
check. Search results are research evidence, not a Google rank-tracker receipt.

Inspected competitors: [Compass Hotel](https://www.compasshotel.com/anna-maria-sound/anna-maria-island-vs-siesta-key),
[Vacation Florida](https://vacationflorida.tv/anna-maria-island-vs-siesta-key/), and
[Mousin Around](https://mousinaround.com/siesta-key-vs-anna-maria-island/).
They compete on destination fit, family logistics and accommodation choices.
Current Site source already supplies a verdict, comparison table, parking and
stay-base choices; preserve that decision format rather than add another page.

The Analytics September 24–30 read reports 888 impressions, 12 clicks and
14 impressions on the no-slash variant. Source already has the trailing-slash
canonical and 301 rule; an October 2 live HEAD read of that exact variant returned
301 to `/guides/anna-maria-island-vs-siesta-key/`. No redundant redirect repair is
warranted from this evidence. It does not prove Google has recrawled the variant.
Next bounded proof action: Analytics should compare variant rows on the next
complete window before proposing any consolidation change. No title rewrite,
new expansion, design change or booking-PR overlap is authorized by this check.

OpenSEO configuration readback showed the optional localhost MCP and exactly
six allowed saved-state reads with approval mode `prompt`; the local endpoint
responded. This task exposes no OpenSEO tool calls or browser-control execution
surface, so `list_projects` and two saved-tracker reads remain unverified. Do not
replace them with guessed rank history or invoke paid lookup tools.

## Index Finding And Target Searches — November 14, 2026

- `/stays/anna-maria-island-homes-with-pool/` read `Discovered - currently not
  indexed` with no crawl date on Nov 14 (Search Console URL inspection through
  local OpenSEO `inspect_urls`). Sawyer requested indexing that day; the same
  read then returned `Submitted and indexed`, last crawl 2026-11-14T20:19Z. A
  source search ruled out missing internal links. Indexed is not ranked; no
  position is claimed.
- Rechecks are Claude scheduled tasks: `pool-lander-index-recheck-2026-11-21`
  (once) and `weekly-index-coverage-check` (Mondays; inspects every sitemap
  stay and guide page and files an `Index check:` issue here for any page not
  indexed). Its first run is not yet observed.
- Five target searches are saved in OpenSEO under the tag
  `reverse-engineer-seo`; evidence and proposed moves are in OpenSEO report
  `06315225-b08e-46b5-8f4d-7d493b88d84a`. They are proposals: they open no
  batch and are not ranked opportunities under the Reread Contract.
- One ChatGPT run is noise: Seascape was cited in 0 of 19 answers on Nov 14
  and 4 of 19 on Nov 9 with no site change between (OpenSEO report
  `4dfd4da9-f54d-4526-809c-188bd1b8083d`). Judge a page change on two or more
  consecutive checks.

## Confirmed Regressions — October 20, 2026

Proof (GSC domain property, all page rows, 2026-08-21–2026-09-17 vs 2026-09-18–2026-10-15):
- Money pages: the supplied group had clicks 14 → 7 and impressions 675 → 370. The claim that it contains seven observed GSC URLs is **(unverified — needs receipt)**; attach the exact URL list and aggregation method. The source scope is eight routes: seven property-detail routes plus the `/properties/` catalogue; do not assign these totals to all eight without that receipt. The Oasis 197 → 41 impressions; Sarasota Luxe 198 → 45.
- Winner guide: `/guides/anna-maria-island-vs-siesta-key/` (all variants) clicks 51 → 29, impressions 6,712 → 5,002 (≥30% click decline trigger).
Rescue briefs: `docs/briefs/2026-10-property-pages-rescue.md`, `docs/briefs/2026-10-ami-vs-siesta-key-rescue.md`. Both remain research until actual SERP competitors and inspected URLs are recorded and every Gate 0 field, including the nine attack fields, is complete. A SERP read alone does not complete the gate.

## Workflow Validation Outcome — October 2, 2026

| Date | Owner surface | Result | Exact remaining proof |
|---|---|---|---|
| 2026-10-02 | Site next-batch handoff; Analytics receipt above | Current existing-runtime read retrieved; exact guide variant already 301s. Fixture-built desktop/mobile homepage → owner form navigation passed; fresh pixels inspected with no blocking issue in those states, no submission. | GSC trailing day; approved OpenSEO project and two saved-tracker reads; required current-head source checks/review before source-only publication. No runtime or impact claim. |

## Planned Later: Real Stay Alerts

The shared guide conversion kit now uses a simpler `Direct Booking List`
offer because repo evidence only proves Mailchimp signup plus
`email_capture_submit` tracking. Do not treat the capture as a real alert
product yet.

Keep the idea, but build it deliberately after the current proof-clean,
owner-benchmark, and chart-pack work:

- keep visible copy on the simpler direct-booking list unless the real alert
  workflow exists
- collect actual trip intent fields: travel month or date range, area,
  guest count, and needs such as pool, dock, pet-friendly, or large group
- pass guide/page context and trip-intent fields to the email/CRM destination,
  not only GA4
- prove the downstream workflow: tag/segment creation, first email, owner of
  follow-up, unsubscribe path, and test submission evidence
- only then use language like `Stay Alerts`, `matching homes`, or
  `date alerts`

## Planned Later: Stays Page A/B Test

Keep the A/B test as a separate CRO build task. Do not let it block bounded SEO
regression rescue work, and do not run it on the low-volume owner page first.

Open the test only after the next joined read confirms which stays URL has
enough traffic to conclude cleanly. The current candidate is
`/stays/anna-maria-island-vacation-rentals/`, but use the highest-impression
direct-booking stays page if the read points elsewhere.

Before implementation, write a short experiment brief with:

- hypothesis, control, and one headline variant
- primary metric tied to direct-booking action, not vanity page views
- secondary and guardrail metrics
- estimated sample-size or duration check from the current traffic
- implementation path: Netlify split testing or a lightweight client-side
  variant with sticky assignment and no layout flicker
