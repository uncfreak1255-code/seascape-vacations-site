# Seascape layout stability audit — December 1, 2026

Implementation and browser evidence are prepared locally. No GitHub branch or pull request was published, and nothing was merged or deployed to production. Production verification remains a separate step after the normal publication window.

Source repository: https://github.com/uncfreak1255-code/seascape-vacations-site

Pre-fix source: `c53faba4b543ffa6358f95c8bfdf752e468a8b07`.
Implementation source: `ef4020750083a3dbb478f1c130bafdbd5a13e1b5` (later commits, if present, contain only this report and the measured performance baseline).
Branch: `codex/layout-stability`. Main was fetched again and still matched the pre-fix source.

## Scope and conditions

- Every one of the 168 HTML routes in the current source inventory was loaded on the public site at both widths, then scrolled through to trigger lazy content. The inventory includes the new `/reviews/` route: it returned 404 on production and 200 in the source preview. This existing publication difference is separate from the layout repairs.
- Two viewports: mobile 390 × 844 with touch and mobile emulation; desktop 1440 × 900. The repository regression suite also uses its existing Pixel 5 emulation. These are Chromium checks, not physical iPhone or Safari verification.
- Browser: official Chrome for Testing headless shell 156.0.8078.4. Cache explicitly disabled through CDP, fresh contexts per page, service workers blocked, 150 ms RTT, 1.6 Mbps download and 0.75 Mbps upload. Animation preference remained normal in the audit recordings.
- Layout-shift observation starts before navigation. Logs retain time, phase, input flag, source element, old/new rectangles, and scroll position. Entries following recent input were retained and inspected, too.
- Main flows: homepage scenes/menu and trip search; catalog filters, selection and comparison; property gallery/booklet and review navigation; video metadata; booking answers for open, restricted and failed requests; owner form steps and a growing character count; delayed email signup completion.
- Booking availability and signup responses were synthetic fixtures. No actual lead, signup, reservation, charge or payment was submitted. The repository's existing handoff tests cover the booking destination; this task does not modify or certify the third-party checkout UI.
- Before/after video comparisons use source previews built before and after each repair. The public-site scan is a separate measurement set. Clips are real recordings; comparison editing only trims, scales, labels and holds a pane's final frame when needed. The review counter is explicitly cropped and enlarged.

## Changes and causes

| # | Reproduced cause | Repair | Evidence |
|---|---|---|---|
| 01 | Homepage enhancement changed the initial collection/card geometry and removed a picker after paint. On desktop the trip section moved about 199 px; mobile card text moved about 108 px. | Render the settled deck state in the initial HTML. Reserve scene-control geometry with `inert` until enhancement; preserve the no-JavaScript links. | `01-home-mobile.mp4`, `01-home-desktop.mp4` |
| 02 | Catalog enhancement revealed 44 px controls in a roughly 20 px row, pushing card text down about 24 px. | Give the top row its actual 44 px minimum before JavaScript arrives. | `02-catalog-mobile.mp4`, `02-catalog-desktop.mp4` |
| 03 | The asynchronously loaded desktop booklet stylesheet repositioned the gallery trigger. | Include the trigger's final position in the blocking gallery stylesheet. | `03-gallery-desktop.mp4` |
| 04 | Video intrinsic dimensions changed a mobile flex child's width as metadata arrived, moving the play button and the following section. | Constrain the story section to its available width with border-box sizing, retaining its declared video ratio. | `04-story-mobile.mp4` |
| 05 | Pending, open and error answers had different heights; the mobile trip summary wrapped into a different arrangement; action labels resized. | Reserve status/summary line slots, use a predictable mobile grid and reserve booking-action width. Responses can grow without clipping. | `05-booking-mobile.mp4`, `05-booking-desktop.mp4` |
| 06 | Review counter `01 / 03` widened from 42 to 45 px at `02 / 03`. | Use tabular figures. The patched counter stays 43 px across both values. | `06-review-digits.mp4` (3× close-up) |
| 07 | Web fonts and late print/onload font declarations changed text metrics after paint across legacy guides, stays and research pages. | Declare committed font faces before paint, add measured local fallback metrics, and use `font-display:optional` to prevent a missed font from replacing already-painted text. | `07-fonts-mobile.mp4`, `07-fonts-desktop.mp4`; all-page JSON logs |
| 08 | Lazy local images lacked intrinsic dimensions. One guide expanded the mobile layout viewport from 390 to 1024 px when related photos arrived. | Add actual local asset dimensions during the build using existing Sharp metadata, preserve declared crops, and constrain responsive guest images. | `08-lazy-image-mobile.mp4` |
| 09 | The rainy-day planner initially showed all plans, then collapsed to the selected plan after enhancement. | Establish the initial selected state before paint. Retain all suggestions when JavaScript is disabled. | `09-planner-mobile.mp4`, `09-planner-desktop.mp4` |
| 10 | `Compare` becoming `Selected` shrank a control by 3 px. Changing the shortlist count and hint also moved the comparison actions. | Give each toggle a fixed inline size; reserve the desktop hint column and a stable mobile flex slot; use tabular figures. | `10-compare-mobile.mp4`, `10-compare-desktop.mp4` |
| 11 | A failing external photo could collapse an inline replaced-image frame and pull following content upward. | Make property-card photos block-level so their existing explicit frame survives failure. This is a controlled failure case, not a claim that production photos are down. | `11-image-failure-mobile.mp4`, `11-image-failure-desktop.mp4` |
| 12 | A delayed signup success response shortened the homepage signup section by about 127 px on mobile. | Reserve the live form frame's intrinsic height before submitting. Existing signup activation moved into a small native view module, keeping the shared scripts within their existing size contracts. Mobile section remains 604.609 px; desktop remains 330.313 px through ready, pending and complete states. | `12-signup-mobile.mp4`, `12-signup-desktop.mp4` |
| 13 | During streamed HTML, the 44 px phone action painted before the larger 48 px booking action, growing the bottom bar from 68 to 72 px. | Reserve the bar for the largest action plus its padding and safe-area inset from its first partial render. | `13-streamed-cta-mobile.mp4` (actual HTML chunk boundary delayed 2.5 seconds) |

| 14 | Partial owner-form markup was incorrectly treated as a later step before the initial panel arrived. Its padding/navigation changed, and missing search/caption rows moved the bottom-aligned hero. | Default partial markup to the initial state; confirm later steps positively. Define grid tracks for the known 56/124 px initial search controls and the caption, preserving settled geometry while their HTML arrives. The final hero rectangle is identical before and after the repair at both widths. | `14-owner-stream-mobile.mp4`, `14-owner-stream-desktop.mp4` |

No new package, framework, background agent, schedule, database or service was added. The image and font work are ordinary build transforms; the signup module is native JavaScript. Property facts, prices, policies and marketing copy were not changed.

Font tradeoff: on a cold, slow visit, the adjusted local fallback may remain for that entire page visit if the web font misses its first rendering window. This avoids a late reflow. A warm visit can use the committed web font. This behavior is recorded in DESIGN.md. Font payload assets were not regenerated or replaced.

## Results and checks

The interaction logs also retain intentional changes when a visitor selects a different owner-form step or filters the result list. Those directly requested changes are distinct from late responses moving an existing control. The patched booking, review/gallery, signup, comparison and controlled streamed-HTML recordings have no layout-shift entries.

The original public-site scan recorded 643 layout-shift entries across 331 of 336 page/viewport checks, including font swaps, load enhancement and lazy content. These are browser observations under these test conditions, not field Core Web Vitals measurements.

`page-results.csv` joins every route and viewport's public baseline with the final local sweep. The full patched sweep recorded zero layout-shift entries in all 336 checks, with no fatal errors. A separate Lighthouse run then exposed an intermittent owner-hero event (0.0395 in one run). After cause 14 was repaired, all 28 pages loading the changed owner stylesheet were rechecked at both widths: 56 further checks with zero entries. The CSV uses the latest applicable observation for each route and records its source commit. The exact counts are also in `audit-summary.json`. Raw JSON includes all observed entries, not only the largest one. `shiftTotal` is the sum of captured entries and is not Google's maximum-session-window CLS calculation.

Repository release validation at the implementation commit passed: 1,720 unit/enforcement tests, recovery/build checks, internal links across 168 pages, and 690 JSON-LD blocks. SQLite was supplied by the official Debian CLI binary because the environment lacked it; no gate shim was used.

Targeted final browser regression tests: 29 passed, three skipped (desktop-only exclusions for mobile cases). All 25 applicable layout regression cases failed against builds without their corresponding repairs, across four baseline runs. The last four isolate the owner CSS against the pre-owner-fix build. These include the later signup, shortlist and streamed-HTML cases; they are not tests that merely mirror the patched implementation.

The broad existing visual suite was also run: 659 passed, 100 skipped, 89 failed. Its failure summary classified 87 as already documented in `tests/visual/known-failures.json`, and two as additional failures. The mobile AMI sticky-link tracking timeout also reproduces on the untouched baseline. The desktop trip-continuity failure passed on both the baseline and patched isolated replay, indicating a timing-sensitive result rather than a verified new regression. Screenshot baselines and failure lists were not rewritten to make this run green. This task does not claim a green broad visual suite.

`design:sync` generated the component cards; `design:sync:check` failed on missing Inter face declarations in those cards and external image loads. This is an unresolved limitation of that separate rendering check. No component-library publication was performed.

The final native Lighthouse run passed every budget assertion across 24 runs and eight routes; every run recorded zero CLS. The largest measured LCP was 3.53 seconds. The stylesheet increase is 1,000–1,748 uncompressed bytes per budgeted route, and the homepage script increase is 425 bytes; other budgeted scripts shrank. The measured byte baseline was updated with the rationale and passes its ratchet. Full details are in `performance-summary.json` and the logs. Raising any stylesheet baseline is limited to the measured fallback stacks and reserved geometry; it does not waive Lighthouse assertions.

## Source, review and publication status

The source changes are committed in an isolated worktree. The repository remains based on current main. Overlap was checked against open PRs: #1132 is an architecture refactor and #1092 separately changes the gallery contact sheet; this repair does not duplicate their implementations. Other current review/date, about-page and guide work is separate.

An automatic approval review rejected the attempted Git push. Its stated reasons were that the remote was unverified and that GitHub publication was outside the audit/fix authorization. The destination was subsequently verified through the authenticated GitHub connection as the user's public Seascape repository with push/admin access. No indirect publication route was used to bypass the rejection. The patch and evidence are deliverable without publishing the branch.

Remaining delivery steps are distinct: publish the branch and open a reviewable PR; request the repository's required version-specific Codex review; reconcile any review/CI findings; merge when its actual gates are satisfied; allow the normal daily publish window; then repeat the live checks against the deployed commit. No early publish was triggered. Local success is not proof that production changed.

## Evidence and reproduction

Open `videos.html` for all 23 labeled comparisons, covering all 14 causes. `raw-recordings/` preserves each comparison's original before/after capture; `evidence/` holds route and flow JSON. `source/seascape-layout-stability.patch` applies the complete change to the baseline; the mbox preserves the individual commits.

Run the repository's ordinary commands after applying the patch:

```sh
npm ci
npm run verify:release
npx playwright test tests/visual/layout-stability.spec.js tests/visual/rainy-day-plan.spec.js --workers=2
npm run test:visual -- --workers=2
npm run perf:budget:check
npm run perf:ratchet
```

The saved audit harness under `harness/` documents the slower, cache-disabled sweep and controlled interaction fixtures. Set its repository/snapshot paths for the checkout being reviewed. Do not send the synthetic signup or availability fixtures to production services.

## Publication preparation — December 2

Sawyer explicitly approved publishing the tested branch as a draft PR. The original temporary checkout was unavailable, so the saved source patch was restored from the verified evidence archive. It applies without conflicts to current main `1ff87648035eded2ed7a062c931c35f1285d7b21`. The six upstream changed paths do not overlap this patch. The original local measurements above remain historical evidence; current-head release validation and GitHub review are separate. Open palette and baseline work (#1140/#1138/#1142) is independent and must not be replaced by this repair.
