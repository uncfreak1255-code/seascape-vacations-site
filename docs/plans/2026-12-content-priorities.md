# Content Priorities — December 2026

> Status: DRAFT for Sawyer's review. Drafted 2026-12-01 by the monthly priorities routine (R4).
> Replaces on approval: `docs/plans/2026-11-content-priorities.md` (approved 2026-11-18). Until Sawyer approves this file, the November plan stays the work queue.
> Canon: `seascape-hub/context/seascape-properties.md` (8 published homes (7 in the sitemap: Relaxing Oasis is hidden from search on purpose, Sawyer 2026-12-02), all in Bradenton or Sarasota; **no home on Anna Maria Island**). North star: direct-booking revenue.

## 1. Gate status

Source: `docs/status/next-batch.md`, Latest Execution Read, run 2026-11-09 (historical receipt, marked unverified), and its Hold follow-up requirements as of 2026-11-29.

- Reread status: `fresh but below threshold`. Report recommendation: `hold-and-reread`.
- Expansion stays held. It opens only when a commit-pinned Analytics `next_batch_decision` receipt covers the requested window and says `open next batch`.
- Allowed now: bounded rescue of a regressed winner or money page (`docs/process/ranking-regression-rescue.md`), existing-page fixes on non-held pages, truth fixes, tests, readbacks, drafts and ranked proposals.
- Held guides: AMI vs Siesta Key (`#984`), best time (`#985`), weather (`#998`) until their final 28-day verdicts on **2026-12-21**. The shelling guide (`#806`) recorded `keep-no-lift` on 2026-11-30 and stays held.
- The weekly KPI receipt for 2026-11-23 to 2026-11-29 (`seascape-analytics`, `kpi-receipts` branch, commit `cdc12c5`) has Search `ok` and GA4 funnel `partial`. It does not open a batch.

## 2. Business evidence

Internal booking and revenue figures are omitted from this public document. Verify any booking-value ranking against private Analytics and Hub evidence before approval.

## 3. Sub-markets

Unchanged from the November plan §3 (Bradenton private-pool homes 20, Sarasota Luxe 16, large groups and Dockside Dreams 12, AMI-adjacent from Bradenton 8). No newer receipt changes the scores. November shipped the authorized `/stays/bradenton-vacation-rentals/` page and the heated-pool and IMG stay pages (`#1035`, live 2026-11-22, verdict due 2026-12-21). Use those verdicts to rescore rows 1 and 3 in January.

## 4. Work queue (ranked)

| # | Item | Type | Starts without asking? | Source |
|---|---|---|---|---|
| 1 | Fix the color-contrast accessibility failures on 9 home and owner pages that came with the v4 design tokens | Defect fix + test | Yes. A fix that changes colors on a live page shows Sawyer before and after screenshots | `tests/visual/known-failures.json` (`#1115`); weekly report 2026-11-30, Part C1 |
| 2 | Write the final 28-day verdicts on 2026-12-21 (`#984`, `#985`, `#998`, `#1035` pages) and on 2026-12-28 (`#1056`, `#1066`, `#1082`, `#1095`, `#1106`) | Readback | Yes (Sunday verdict task) | `docs/status/page-ledger.json` |
| 3 | Continue the old-design guide moves (variant A), family guide first | Layout | Sawyer chose variant A on 2026-11-14. **Each merge that changes a live page needs Sawyer yes/no** | `docs/briefs/2026-11-old-design-guide-moves.md` |
| 4 | Diagnose the click drop on `/guides/holmes-beach-vs-bradenton-beach/` (clicks -36%, page dated 2026-03-03) before any edit | Investigation (Mac, read-only) | Yes | weekly report 2026-11-30, Part B; KPI receipt click-drop flag |
| 5 | Fact reviews for the 7 high decay-patrol findings: AMI rental companies, SRQ airport and market report guides (AMI vs Siesta waits for its 12-21 verdict) | Truth fix | Review yes. **New dates or copy on a live page need Sawyer yes/no** | `docs/status/content-decay-patrol.md` (as of 2026-11-25) |
| 6 | Owner directories: findrentals Bradenton and the Wheelhouse Sarasota list hold page-one owner slots without Seascape | Local / listings | **No. A listing may cost money and needs an outside account: Sawyer yes/no** | `/mnt/project-files/notes/competitor-watch-2026-11-27.md` move 2 |
| 7 | Draft one owner outreach letter batch (template and recipient list) | Draft | Draft yes. **Any send needs Sawyer** | Sawyer "Approve all" 2026-11-18; no batch existed |
| 8 | Sarasota Luxe answer page; Bradenton private-pool answer page | Expansion | **No.** Blocked until Analytics opens the next batch | November plan §4 items 5 and 6 |
| 9 | GBP primary category and completeness audit | Local | Audit yes; changes need Sawyer | November plan §4 item 7 |

Carried from November with status not verified in this draft: property-page rescue (`docs/briefs/2026-10-property-pages-rescue.md`) and the Google VR channel diagnosis. Confirm their state before work starts.

Needs Sawyer's Mac: the visual baseline refresh after the v4 design change (`update-visual-baselines.yml`). Agents never dispatch it.

## 5. Pool-heat truth and verification

Unchanged from the November plan §5. Paid pool heat is optional at **$40 per night, capped at $280 per stay**. The Coastal has no charge (heat on unless the guest declines). Relaxing Oasis includes pool heat for every guest at no extra charge (`#1100`, Sawyer 2026-11-25). Water temperature remains weather-dependent. Confirm the published pool/hot-tub stay page, Dockside Dreams and The Coastal before any claim of live completion.

## 6. Candidate tests

Unchanged from the November plan §6. None ships without a brief, a PR and Sawyer.

## 7. Do not start this month

- A new broad site-wide SEO audit.
- Any page that places a managed home on Anna Maria Island or promises pool-heat inclusion without an approved property or reservation exception.
- Any waterfront, dock, or canal claim for a home other than Dockside Dreams.
- A second search-text change on a held guide before its 2026-12-21 verdict.
