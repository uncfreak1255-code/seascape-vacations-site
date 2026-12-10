# Next Batch

The SEO & AEO Desk decides each week's changes (seascape-hub
`decisions/2026-12-10-seo-aeo-desk-is-the-strategist.md`); execution follows
`docs/process/batch-workflow.md`. The current
bounded measurement action is described in
`docs/briefs/2026-10-18-seo-measurement-closure.md`; its private owner handoff
tracks acknowledgement, source/release evidence and evaluation separately.

The current approved work queue is [December 2026 priorities](../plans/2026-12-content-priorities.md),
approved by Sawyer on December 2 and superseding November's queue. That approval
does not open expansion or alter the measurement receipt, gates or historical
execution record below.

## Reread Contract

- `docs/status/next-batch.md` is the only canonical reread handoff surface.
- Every reread update must write exactly one `Reread status` line and exactly one `Concrete next move` line in `Latest Execution Read`.
- Reread updates use the Analytics decision receipt sync; see [the freshness runbook](../runbooks/stale-analytics-receipt.md) for its required source and verification arguments.
- Every hold names the missing observation or data, its numeric/observable
  clearance threshold, one accountable owner and a dated next review. Include
  named checks already performed; waiting without a condition that would break
  the hold is incomplete. Unknown coverage stays unverified, distinct from zero.
- Read the Analytics report/decision receipt's `hold_diagnostics`,
  `ranked_opportunities` and `experiment_policy` alongside the generated status.
  See `seascape-analytics/docs/weekly-search-funnel-runbook.md` for the format.
  Before those fields are available, record the four hold fields explicitly in
  the existing private pilot handoff. The current sync script renders the legacy
  status block; it does not copy the new sections automatically.
- For each held cluster, include impressions, `OWNER_IMPRESSION_GATE` (1000),
  window length and equivalent volume weeks at the normalized weekly rate.
  More than eight volume weeks is `structurally blocked`: use permissioned owner
  intake or evidence for existing-page fixes. Volume weeks are not a forecast;
  rolling-window impressions do not accumulate toward the shipping gate.
- Carry at most three ranked opportunities, each with directional revenue lever
  (never dollar lift), evidence strength, cheapest test, kill rule, four-to-six-week
  time box, owner and status. Reuse/deduplicate existing proposals. These are
  evidence requests until the owning gate and brief permit a change.
- At most two experiments may be live; retain the stricter single unresolved
  Friday pilot limit. Read the existing private pilot handoff before starting
  one. Unknown live counts block starts; a ranked opportunity grants no start.
  Existing-page fixes logged in `page-ledger.json` are tracked fixes, not live
  experiments, and do not count toward these limits.
- Allowed reread statuses:
  - `blocked by freshness`
  - `fresh but below threshold`
  - `open next batch`
- `docs/status/current-state.md` should not repeat volatile reread windows or `data_date` details from this file.
- A freshness block stops new expansion branches and impact claims. It does not
  stop bounded rescue work for a confirmed winner or money-page regression under
  `docs/process/ranking-regression-rescue.md`.
- Sawyer, 2026-12-09 (#1195): the 1,000-impression gate no longer blocks
  improving existing `/stays/`, `/properties/` and `/property-management/`
  pages; log each change in `docs/status/page-ledger.json` and judge it by
  property-view and booking clicks over 4–6 weeks, not impressions. Guide
  title/meta edits stay frozen unless that guide's ranking drops more than 2
  places. The four held guides (best time to visit, weather, Anna Maria vs
  Siesta Key, shelling) stay untouched until their 2026-12-21 verdicts. New
  pages still need `open next batch` or a founder exception.

## Current State — 2026-11-29

State refreshed: 2026-11-29 (Sawyer-approved housekeeping; gate policy
unchanged). No newer commit-pinned `seascape-analytics` next-batch decision
receipt has been synced, so the archived 2026-11-09 `Latest Execution Read`
below stays verbatim until `sync-next-batch-from-analytics-receipt.js` replaces
it and the expansion gate continues to hold.

- 90-day focus: guides to bookings on existing pages; no new guest pages while
  the gate holds.
- Held guides under measurement (all four tracked in
  `docs/status/page-ledger.json`; do not edit held page copy until measurement
  ends):
  - `/guides/best-time-visit-anna-maria-island/` (PR `#985`, shipped 2026-11-17;
    `keep-no-lift` on 2026-11-29 in `#1110`, final verdict due 2026-12-21)
  - `/guides/anna-maria-island-weather/` (PR `#998`, shipped 2026-11-19;
    `keep-no-lift` on 2026-11-29 in `#1110`, final verdict due 2026-12-21)
  - `/guides/anna-maria-island-vs-siesta-key/` (PR `#984`, shipped 2026-11-19;
    `keep-no-lift` on 2026-11-29 in `#1110`, final verdict due 2026-12-21)
  - `/guides/shelling-guide-florida/` (PR `#806`, shipped 2026-10-27;
    `keep-no-lift` on 2026-11-30. Final GSC recorded 16 clicks after publication
    versus 18 before. All 13 listed controls changed. The guide stays held.)
- Verified merges since 2026-11-09 (git history):
  - Published to `production` on 2026-11-29 (09:05 UTC daily run, tip
    `1433bc77`): `#1099` (`159ceef1`, existing-page GSC content-gap hygiene),
    `#1101` (`63e43703`, v4 design tokens, Inter, and `DESIGN.md`), `#1105`
    (`2eba5337`, guest-email domain check), and `#1097` (`1433bc77`, owner
    heard-about field and Direction A form restyle). Earlier post-Nov 9 SEO and
    truth merges already on `production` are recorded in
    `docs/status/page-ledger.json` and `docs/status/page-ledger-live-checks.json`.
  - Merged 2026-11-29 on `main`, queued to publish 2026-11-30 at 09:05 UTC:
    `#1095` (`ece1f8be`, Bradenton vacation rental management live copy),
    `#1108` (`32a921ec`, owner-form `?ref=` letter-code capture), `#1107`
    (`fab2c3a7`, desktop homepage and shared header/footer on v4 tokens),
    `#1106` (`7bd7948a`, AMI area-guide snippet truth fix), plus `#1109`
    (`64470cb1`, phone homepage inline email sign-up), `#1110` (`a203e481`,
    2026-11-29 SEO verdicts), and `#1111` (`70f38e47`, owner-page unsupported
    claim fixes).

## Latest Execution Read

Run date: 2026-11-09.

The targeted joined operator read was executed in `seascape-analytics` and
rendered here from its machine-readable next-batch decision receipt.

- Historical receipt: unverified. Do not use the numeric claims in this read as current decision evidence; the separate guide correction is documented in [Site #938](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/938).

- Requested last-7-complete-day window: 2026-11-01 to 2026-11-07.
- Latest BigQuery GSC `data_date`: 2026-11-07.
- Site work gate: `clear` - joined GSC + GA4 read covers the requested window.
- Reread status: `fresh but below threshold`.
- Concrete next move: open a bounded rescue brief through `docs/process/ranking-regression-rescue.md` (Gate 0 block first, draft PRs only) for the money guides: primary `/guides/best-time-visit-anna-maria-island/` (Nov 9 digest: clicks fell from 28 to 11, down 61%. 2026-11-11, after the bot exclusion: 16 sessions in Nov 1-7, not 209; Nov 2-8 receipt: 17 sessions, 0 stay-box and 1 book-direct click. Keep The Oasis in the box until the event window from Nov 10 has two weeks; no managed home is on the island); secondary `/guides/anna-maria-island-vs-siesta-key/` snippet CTR (1,307 impressions in the receipt. Nov 9 digest: 4 clicks, 0.31% CTR and 3.4x prior-week impressions). Expansion stays held. Owner-direct intake stays allowed as a parallel free-evidence path under the Owner-Direct Intake Escalation section, but it is not this week's default site action.
- Report recommendation: `hold-and-reread`.
- Reason: No cluster cleared the bar for a stronger next branch than holding for more readback.

Cluster read from the analytics receipt:

| cluster | pages | gsc_clicks | gsc_impressions | gsc_ctr | gsc_position | ga4_sessions |
|---|---:|---:|---:|---:|---:|---:|
| brand | 1 | 6 | 151 | 3.97% | 10.48 | 894 |
| catalog | 1 | 0 | 48 | 0.00% | 3.48 | 1325 |
| guide_support | 1 | 0 | 8 | 0.00% | 7.00 | 174 |
| guide_winners | 4 | 20 | 2975 | 0.67% | 6.13 | 787 |
| owner_hub | 1 | 0 | 43 | 0.00% | 10.35 | 4 |
| owner_money | 4 | 0 | 14 | 0.00% | 20.21 | 2 |
| owner_support | 1 | 0 | 5 | 0.00% | 24.00 | 1 |
| property_pages | 1 | 0 | 3 | 0.00% | 5.33 | 653 |
| stay_money | 2 | 0 | 14 | 0.00% | 37.79 | 856 |
| stay_support | 2 | 0 | 40 | 0.00% | 47.50 | 792 |

SEO queue read from the analytics receipt:

| queue_bucket | pages | gsc_clicks | gsc_impressions | ga4_sessions |
|---|---:|---:|---:|---:|
| too thin to call | 11 | 0 | 161 | 2951 |
| transfer/CRO issue | 5 | 16 | 1682 | 1415 |
| wait | 2 | 10 | 1458 | 1122 |

Do not open a new owner, stay, guide, GEO, or SEO expansion branch from this read.
Existing-page rescue and AEO drafts require Gate 0 or defect evidence. Ranked ideas and experiment proposals remain allowed during a hold.
If a tracked winner or money page has regressed, use `docs/process/ranking-regression-rescue.md` for a bounded rescue brief instead of waiting passively.
`docs/status/next-batch.md` should move to `open next batch` only when the analytics receipt says so.

## Likely Priorities

The combined-impressions `>= 1000` thresholds below are the ship-eligible
expansion gate for opening and shipping an expansion batch. Ranked ideas,
experiment proposals and evidence-backed existing-page drafts may proceed
while that gate holds; it does not block the 2026-12-09 page work above.

1. default next action (2026-11-29): focus the 90-day lane on guides-to-bookings
   conversion on existing non-held pages; no new guest pages while the gate
   holds. Keep the four held guides (best-time, weather, AMI vs Siesta,
   shelling) untouched while under measurement in `docs/status/page-ledger.json`.
   Use `docs/process/ranking-regression-rescue.md` when a fresh rank read
   confirms a winner or money-page regression
2. rerun the targeted operator read on the five tracked money pages after more recrawl time using the last 7 complete days:
   - `/property-management/vacation-rental-management-fees-florida/`
   - `/property-management/vacation-rental-licensing-florida/`
   - `/property-management/vrbo-management-services-florida/`
   - `/stays/anna-maria-island-vacation-rentals/`
   - `/stays/anna-maria-island-beachfront-rentals/`
3. open `owner-ctr-rewrite-round-2` only if all three owner money pages have a Search Console last crawl date later than the latest owner-page deploy and the joined 7-day read shows:
   - weighted owner-money CTR `< 0.20%`
   - weighted owner-money average position `<= 10`
   - combined `owner_form_submits = 0`
4. inside that owner batch, treat a page as a snippet problem only when the page-level read shows:
   - impressions `>= 500`
   - average position `<= 10`
   - CTR `< 0.30%`
5. treat an owner page as a page-CRO problem when:
   - GA4 sessions `>= 20`
   - `owner_primary_cta_clicks = 0`
6. treat an owner page as form friction or tracking-gap territory when:
   - `owner_primary_cta_clicks > 0`
   - `owner_form_submits = 0`
7. hold owner expansion (not drafts or ideas) if one or more owner money pages still have not recrawled after the latest deploy or the owner cluster has combined impressions `< 1000`
8. reconsider Holmes Beach only if the two AMI stay winners both have fresh crawls after the stay deploy and the joined 7-day read shows:
   - combined stay-money impressions `>= 1000`
   - combined `stay_view_property_clicks >= 1`
9. if the AMI stay winners still show `stay_view_property_clicks = 0`, open `stay-money-cro-round-2` instead of expansion
10. if any tracked page has GSC impressions `< 100` in the 7-day window, treat that page as too thin to call and do not let it drive the branch choice
11. keep Phase 4 and other entity-expansion work frozen unless the measured gates above move

Watchlist for later triage: `/guides/bradenton-vs-sarasota/` (265 sessions) and
`/guides/siesta-key-vs-anna-maria-island-families/` (85). The receipt flagged
both for zero stay or book-direct clicks.

## Hold follow-up requirements

As of **2026-11-29**, the expansion gate remains held under the existing policy.
**seascape-analytics** owns delivering a commit-pinned `next_batch_decision`
receipt to replace the archived 2026-11-09 `Latest Execution Read`. Missing
observation: verified current GSC/GA4 coverage and branch-qualified evidence.
Clearance threshold: the Analytics receipt must cover the requested window and
explicitly say `open next batch` for expansion; a numeric impression threshold
alone is insufficient. Keep the current dated read until a verified receipt
replaces it.

For held-guide measurement and alternate evidence, **seascape-vacations-site**
owns existing-page fixes on non-held pages and scheduled verdict passes in
`docs/status/page-ledger.json` (shelling `#806` recorded `keep-no-lift` on
**2026-11-30**, guide stays held; **2026-12-21** final 28-day verdicts for
best-time `#985`, weather `#998`, and AMI vs Siesta `#984`), and **seascape-hub** owns real permissioned owner-intake
signals meeting the existing validation standard. Qualification, test forms,
outreach and impressions are not owner demand or bookings. New live experiments
and guest or owner sends require Sawyer’s approval. Ranked proposals and
evidence-backed existing-page drafts can proceed.

## Owner-Direct Intake Escalation

The owner cluster is structurally sub-gate. Owner-money impressions sit far
below the 1000-impression gate in `## Likely Priorities`, and that gate cannot
clear by waiting — re-reading the same deadlocked cluster only produces another
hold. When the synced `## Latest Execution Read` shows the owner cluster
sub-gate in the current window, the report keeps `hold-and-reread` and the
reread status stays below threshold; it never moves to `open next batch` on the
strength of owner intake. Waiting has no lever here (owner-page fixes are not
gated; see Reread Contract), so owner-direct
intake is the preferred path: qualify a real owner-direct, permissioned signal
now rather than waiting for an impression number that is not coming or using
an OTA host-message path.

When this fires, the founder move is:

- qualify signals from a referral, owner form, invited public contact path
  (including referral partners), permissioned networking connection, direct
  inbound owner request, or a public county property record for a postal
  letter only
- apply `docs/status/owner-direct-intake-policy.md` and return a founder
  decision card for the current review; do not persist named candidate,
  receipt, fit, or contact-channel state in this public repository
- do not run an Airbnb, Vrbo, or other OTA outreach batch, and do not recreate
  drafts or follow-ups from the archived platform research
- treat a qualification decision as intake only: it is not a lead, does not move an
  owner gate, and does not authorize a message
- require Sawyer's batch approval of one template and one recipient list
  before any personalized draft or send (policy version 2, 2026-10-07); Sawyer
  sends, agents never do
- count only a real, unlabeled reply that meets the register Validation
  Standard as owner demand

This section is hand-authored and lives after `## Likely Priorities` on
purpose: `scripts/enforcement/sync-next-batch-from-analytics-receipt.js` only
rewrites `## Latest Execution Read`, so this guidance is never overwritten by a
reread. The synced next-move line points here when the owner cluster is
sub-gate; this section does not restate it, and it adds no second reread-status
or next-move line of its own.

## Founder Exception — Bradenton Head Term

Sawyer approved 2026-11-17 9:04 PM ET: ship `/stays/bradenton-vacation-rentals/`
for `bradenton vacation rentals`. Other expansion URLs stay held.

## Founder Exception — Bradenton Owner Page Refresh

Sawyer approved 2026-11-26 9:04 AM ET: activate `docs/briefs/2026-11-bradenton-owner-page-refresh.md` for `/property-management/vacation-rental-management-bradenton/`. Gate stays held. Service-area brief parked.

## Corrected SEO Decision Notes

- Authority order for this dispute: enforcement tests, rendered build output, live GSC/analytics, then agent opinion. `scripts/enforcement/owner-proof-clean.test.js` settles the AMI income guide: keep `src/guides/vacation-rental-income-anna-maria.html` noindexed and keep owner-income intent routed to `/research/owner-fee-revenue-leak-benchmark-2026/`.
- Do not force-reindex the pruned URL set from the June 2026 indexing drop. The June 3 rank tracker showed clicks and CTR rising while indexed pages shrank, so export the dropped URLs first and rescue only URLs with clicks, links, owner value, or a clear canonical mistake.
- `/guides/bradenton-vs-sarasota/` remains the defensible winner-defense target because the June 3 rank tracker recorded a #1 to #5 drop on the existing page. That supports a narrow rescue of the current page, not a new comparison page or broad expansion batch.
- `/stays/summer-vacation-rentals-florida-gulf-coast/` is resolved for now: keep it served but suppressed. Current source still puts it in `seoGovernance.staysNoindexSlugs`, `docs/portfolio/pseo-inventory-triage.md` classifies it as `noindex`, and `docs/portfolio/stay-money-pages.md` gives the stay winner lane to `/stays/anna-maria-island-vacation-rentals/` and `/stays/anna-maria-island-beachfront-rentals/`, not this seasonal slug. Retire it from the near-term July refresh queue unless a separate GSC + SERP proof pack and a defined money destination justify a rebuild.

## Planned Later: Real Stay Alerts & Stays Page A/B Test

Deferred build notes moved to [`docs/status/next-batch-history.md`](next-batch-history.md). Keep visible guide-capture copy on `Direct Booking List` until a real alert workflow exists, and hold any stays-page A/B test behind a separate experiment brief and traffic check.

## Do Not Start With

- another site-wide SEO audit
- random new guide volume
- Holmes Beach expansion before the AMI winners prove they can convert better
- another rewrite of an owner page still settling in `page-ledger.json`
- more agent docs or workflow theater beyond the five-role system

- Copy placing any Seascape home on Anna Maria Island.
- A licence trust strip.

## Index Finding And Target Searches — November 14, 2026

Moved to [`docs/status/next-batch-history.md`](next-batch-history.md). Summary
kept here: `/stays/anna-maria-island-homes-with-pool/` was requested for
indexing on Nov 14 (`Submitted and indexed`); the five saved OpenSEO target
searches are proposals only and open no batch.

## Bounded Attack Check — October 2, 2026

Moved to [`docs/status/next-batch-history.md`](next-batch-history.md). Verdict
kept here: attack `completed` for the AMI-versus-Siesta comparison; no title
rewrite, expansion or redirect repair was authorized by it.

## Confirmed Regressions — October 20, 2026

Moved to [`docs/status/next-batch-history.md`](next-batch-history.md).

## Truth Remediation Before Expansion — Pool Heat

Expansion stays closed until policy proof in `docs/plans/2026-11-content-priorities.md` §5 and an Analytics receipt open the next batch. Paid heat: **$40/night, capped at $280/stay**; preserve approved exceptions. The Coastal: no charge, automatic unless declined. Rescue work retains its own gates.

## Workflow Validation Outcome

Moved to [`docs/status/next-batch-history.md`](next-batch-history.md) (dated
2026-10-02).

## Historical September 13 Receipt

Moved to [`docs/status/next-batch-history.md`](next-batch-history.md) so this handoff file can stay under the staged-file size gate while still pointing at the dated receipt.
