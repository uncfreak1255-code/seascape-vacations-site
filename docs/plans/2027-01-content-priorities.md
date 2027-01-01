# Content Priorities — January 2027

> Status: **APPROVED by Sawyer on 2027-01-01** as the January queue (project chat: "yes but can you bring me the before and after or help me understand the work"). It supersedes the [December plan](2026-12-content-priorities.md), whose approvals and policy evidence remain.
> This queue approves no live-page change, send, spend, new page or early publish. Items marked **needs Sawyer yes/no** wait for that answer. This project asks before a live-page change, which is stricter than the standing SEO authority in `AGENTS.md`.
> Homes: **8 published homes**, all in Bradenton or Sarasota; **none on Anna Maria Island** (Hub `context/seascape-properties.md`, read 2027-01-01; Site property data agrees).

## 1. Gate status and authority

[`next-batch.md`](../status/next-batch.md) is the only measurement gate. **Expansion stays held.** Its last execution read is from November 9 (`fresh but below threshold`) and is marked unverified. Clearance needs a commit-pinned Analytics receipt that says `open next batch`. `blocked by freshness` stops measured expansion only. Repairs to existing pages continue.

- Guide titles and descriptions stay frozen unless that guide drops more than 2 places.
- `/stays/`, `/properties/` and `/property-management/` pages can be improved under #1195. Log each change in the page ledger.
- A page with an open ledger row is not edited before its verdict, except for a safety or truth repair.
- Each guide change needs an `OpenSEO evidence` row in its brief (#1384). A small truth repair writes `skipped:` and the reason.
- The SEO & AEO Desk makes the weekly picks and calls the verdicts. This file gives it an order; it does not replace it.

## 2. Evidence

[KPI receipt, December 21–27](https://github.com/uncfreak1255-code/seascape-analytics/blob/c779f2c49b3cc0121adb738470546b9ea19532cc/docs/status/weekly-kpi-receipt-2026-12-21-to-2026-12-27.md). Search is `ok` and compares November 28–December 25 with October 31–November 27. The funnel is `partial`, final through December 26.

| Guide | Clicks (prior) | Position (change; minus is better) |
|---|---:|---:|
| Best time to visit | 49 (61) | 4.5 (-0.5) |
| Shelling | 26 (19) | 8.6 (+1.1) |
| Bradenton vs Sarasota | 19 (19) | 6.1 (+0.6) |
| AMI vs Siesta Key | 16 (14) | 7.4 (-0.6) |

- No watched guide crossed the 1.5-place flag. AMI vs Clearwater Beach lost 33.3% of its clicks.
- The five tracked guides recorded **0 clicks to a home** and 3 book-direct clicks. Clicks are not bookings.
- Owner-page volume is too thin to judge the page; the counts stay in the private receipt. GA4 can miss real inquiries. Use the server lead receipts for lead counts.
- Google's December core and spam updates overlap the December comparisons. Do not claim that a page change caused a gain or loss.

## 3. Sub-markets

Order and scores stay as in December: Bradenton private-pool homes (20), Sarasota Luxe (16), large groups and Dockside Dreams (12), AMI-adjacent from mainland Bradenton (8). No December readback supports a new score yet.

## 4. Work queue

### Growth: three ranked priorities

| Rank | Why | Next action | Stop or wait condition |
|---|---|---|---|
| 1 | **Owner inquiries.** Hub priority order puts new owners first. The December 27 competitor watch (project note) opened rival owner pages for three searches; none showed an example listing review. | Finish the Sarasota owner page with a real example review, draft #1376. **Needs Sawyer yes/no** on the finished page. Do not merge it before the #1121 read is final: that issue allows no page change while it compares December 16–January 12 with October 11–November 7. Write the overdue #926 verdict from that read. Repair lead-email claim recovery, #1274 (code only). | Leave `/property-management/` (#1375) unchanged until its verdict, except for a break or truth defect. #1312 proposes another look for the same page, and a follow-up is set for January 17: keep it held while the #1375 row is open, and check whether #1375 replaced it. |
| 2 | **Decide the December results.** Undecided rows block the next edit on those pages. | The Desk works through #1396 (14 decisions). Nine have final data, including the Sarasota area guide, #1394. Five wait for a full window: #926, #1095, #1106, #1119 and the `/properties/` catalog row. | Do not judge a window before its data is final. Record `keep-no-lift` or missing evidence plainly. Do not restore a false claim to recover rank. Homepage changes (#994) stay Sawyer's decision. |
| 3 | **Help guide readers open a home.** Current traffic is on guides, but the recorded home clicks are 0. | Read best-time on January 4, then release its rebuild, draft #1327. Sawyer approved it on December 23 for release after January 4. Follow the release steps in the PR comment: record the read, freeze the baseline, set a verdict date, refresh and review the final commit. Assess one useful link for the four lightly linked guides, #1393. | No title change. No rebuild before January 5. Ask Sawyer again only if the design or wording changes materially, or if the January 4 read argues against it. Judge by opened homes and booking handoffs, not by link count. |

### Maintenance: truth and safety first

| Item | Evidence | Approval |
|---|---|---|
| Add the Bean Point swim warning to three pages, #1409 | Two are known test exceptions; the third is in the Clearwater Beach comparison | Sawyer approved on January 1 |
| Remove Mixon Fruit Farms from four guides. Correct Duffy's Tavern to Holmes Beach in the family, best-restaurants and Bradenton vs Sarasota restaurants guides. Repair the broken family-guide description | [Farm closed in July 2023](https://fox13news.com/news/floridas-sweetest-attraction-mixon-fruit-farms-closes-doors-after-more-than-80-years); [county bought the site](https://www.mymanatee.org/mixon). The lines are on `main` at `3a29c65` | Farm removal: Sawyer approved on January 1. Duffy's Tavern and the description: **needs Sawyer yes/no**; the description repair is an exception to the guide freeze |
| Retire 12 stay pages that had no clicks, draft #1397 | 0 clicks on 678 impressions, November 29–December 26 | Sawyer approved on December 29. Hold until January 5, then refresh, recheck and review the final commit |
| Replace the dead airport source link, #1243 | The source page returned 404. The same guide has an open January 18 row | Truth repair. Recheck against #1373 before merge |
| Restore email sign-up reads, #1413 | #1414 merged January 1. Publication and live counts still need proof | No new approval; existing owner continues |
| Old review dates: rental companies, SRQ airport, market report, AMI vs Siesta Key | [Decay patrol](../status/content-decay-patrol.md), as of December 16. Age alone is not a defect | Check the facts first. Change a date only after a real review |

The Anna Maria Island trolley opening (#1330) is already approved. It waits for the #1106 verdict.

### Dates

Keep the original windows in [`page-ledger.json`](../status/page-ledger.json) and [`page-ledger-live-checks.json`](../status/page-ledger-live-checks.json).

| Date | Read or action |
|---|---|
| January 3 | Monthly verdict run: page rows with final data, and overdue live checks |
| January 4 | Best-time clean read; live checks #1372, #1373, #1374 |
| January 5 | First day #1397 and #1327 can leave their holds |
| January 11 | AMI vs Longboat Key |
| After January 12 | Sarasota owner page read, #1121, when its data is final |
| January 14 | Live check #1335 |
| January 17 | Scheduled #1312 recheck; the open #1375 row still blocks it |
| January 18 | Flights and how-to-get guides |
| January 21 | Live check #1334 |
| After January 23 | AMI area guide #1106, if no earlier post-change crawl is confirmed |
| February 8 | Beaches guide #1328, and owner hub #1375 as the ledger stands. The ledger's own 42-day rule moves the owner hub to February 15 if its first publish was December 30 |
| February 22 | Rainy-day guide, longer follow-up |

## 5. Pool-heat truth

Use the current rule in `next-batch.md` and [November §5](2026-11-content-priorities.md#5-pool-heat-truth-and-verification-block-expansion-not-rescue). Both are newer than December §5. This queue changes no wording, price or checkout rule.

## 6. Do not start this month

- New guest pages, or a title test on a frozen guide.
- A second redesign of the owner hub or the beaches guide before their verdicts.
- The withdrawn spring-training page (#1317).
- A second Holmes Beach vs Bradenton Beach review; it already has an owner.
- New paid lookups outside the Cost Boundary, paid directories, or sends from this queue.
