# Checks And Runners

Read this when a PR check is red, a self-hosted job is queued, or a visual
baseline needs refreshing. Moved from `AGENTS.md` on 2026-10-24; the test
gates stay in `AGENTS.md` -> Testing; the required checks are listed below.

Which local command proves what, and which CI job repeats it. Run the local
column before pushing; read the CI column when a PR check is red.

| Local command | What it proves | CI job that repeats it |
| --- | --- | --- |
| `npm run build` | Eleventy build under the worktree lock plus availability-output validation | inside `release-safety`, `performance-budget`, `preview-surface` |
| `npm test` (builds first) or `npm run test:unit` (uses the existing build) | `node --test` over `scripts/live`, `scripts/enforcement`, `scripts/recovery`, `scripts/evals` and `scripts/perf` tests | inside `release-safety` via `verify:release` |
| `node --test scripts/enforcement/<name>.test.js` | one gate from the `docs/status/current-state.md` -> Code map table, without rebuilding | same |
| `npm run lint:content` | `content-voice.test.js`, `content-gate-docs.test.js` and `p0-factual-integrity.test.js` without rebuilding | inside `release-safety` via `verify:release` |
| `npm run verify:release` | build, full suite and release checks under one lock | `release-safety` |
| `npm run verify:ci` | release checks, visual and functional tests, E2E, Lighthouse and the size ratchet. Run the dependency audit separately when applicable | `release-safety`, `browser-functional`, `visual-regression`, `e2e-flows`, `performance-budget` |
| `npm run audit:deps` | `npm audit` at moderate on production dependencies | `release-safety` on pushes to main and PRs flagged by its dependency change check |
| `node scripts/enforcement/run-visual-tests.js tests/visual/accessibility.spec.js` | existing desktop/mobile accessibility assertions with the installed lockfile | inside required `release-safety` when dependency manifests or that workflow change |
| `npm run test:e2e` | Guest and owner journeys plus booking state tests (desktop and mobile Chromium) against a fresh build | `e2e-flows` |
| `npm run test:visual` | everything in `tests/visual/`: both rows below in one run | split across the jobs below |
| `npm run test:visual -- --grep-invert @screenshot` | clicks, links, overflow, state, images and axe accessibility | `browser-functional-shard` (three machines), reported by `browser-functional` |
| `npm run test:visual -- --grep @screenshot` | screenshot diffs against `tests/visual/__screenshots__/` | `visual-regression` |
| `npm run perf:budget` / `npm run perf:ratchet` | Lighthouse budgets in `lighthouserc.js` and the byte-size ratchet | `performance-budget` |
| `npm run verify:preview-surface -- <url>` | homepage, property and booking-handoff assertions against a served `_site` | `preview-surface` |
| post-deploy smoke checks in `docs/process/post-merge-runtime-proof-checklist.md` | the live production site | `live-smoke` |

Once its tests ran, a red `browser-functional` is never a picture difference:
a page behavior, image or accessibility check failed. A red `visual-regression`
usually means a page looks different from its committed picture. It can also be
a one-off load timeout, which the summary lists under "Other test failures"; a
lasting load or image failure turns both jobs red. Either job can also fail
before its tests, on install or build; read the failed step first.

`browser-functional` runs no tests. It is green only when all three
`browser-functional-shard` jobs passed, so open the red shard for the failure.
Reproduce one shard with
`npm run test:visual -- --grep-invert @screenshot --shard=2/3`.
Re-running failed jobs repeats only the red shard and this check.

A test that compares pixels carries the `@screenshot` tag and lives in
`tests/visual/visual.spec.js`. `scripts/enforcement/visual-job-split.test.js`
fails when a test would run on no machine or on two, when an untagged test
compares pixels, or when a pictured route loses its functional image check.

The visual runner holds the existing `repo-build` lock through its build,
browser run and server shutdown. A competing build or safe-commit proof in
the same worktree waits, then reports the existing timeout if testing is still
running. Let the visual run finish before retrying that command.

If a property film plays to the end but fails on Replay, check the local
server's response to a byte-range request for that MP4. The public host
returns `206 Partial Content` with `video/mp4` and a `Content-Range`.
Chromium's seekable range should span the film when it ends.

The required Performance Budget job checks the built pages on full PR and manual runs.
The existing daily run checks production instead, using the deployed manifest even if
main is ahead. A miss fails the run. See the job summary for missed routes and the
`page-loads` artifact for all timings, retained for seven days. Docs and test-only
changes keep the existing performance scope.

The local `npm run perf:budget` also runs `npm run perf:pages` after Lighthouse.
For the page check alone, build first and install Chromium with `npm run test:visual:install`.
Run `node scripts/perf/page-load.js > /tmp/pages.json` to save the results.
It serves the build on loopback and checks every HTML file in fresh phone and desktop
Chromium contexts. Both loadEventEnd and the largest contentful paint observed by
1.1 seconds (or load, if later) must be positive and below 1,000 ms. Missing timings,
unexpected routes and HTTP failures fail the command. Inspect the JSON rows for details.

For a live comparison, use `node scripts/perf/page-load.js --origin https://seascape-vacations.com`
to read the production manifest. It visits one page at a time with the developer
marker. Both modes block analytics and Airbnb requests. These are single lab
samples on the runner’s connection. They cannot establish a visitor percentile
or predict later paints. Check the slow routes again against the same build
and connection when investigating variation.

Before publishing browser JavaScript or CSS changes, run `npm run perf:budget`
and then `npm run perf:ratchet` against the fresh reports from that same source.
`verify:release` does not include these performance checks. Inspect byte growth;
use `perf:ratchet:update -- --allow-raise "<reason>"` only for an intentional,
measured increase. The existing commands and required CI check own this proof.
Lighthouse collects the performance category on all eight configured routes,
with three samples per route. The visual and dependency lanes own the separate
axe accessibility checks.

Dependency-manifest and release-workflow changes also install locked Chromium and run the complete existing accessibility spec inside `release-safety`. A failed browser result fails that required job; optional or cancelled visual results do not substitute for it. The dependency comparison fails when its Git range cannot be read.

Each browser job uses two workers and a 60-minute budget. Functional shards 1 and 2
use hosted Ubuntu with Chromium system dependencies. Shard 3 stays on macOS
because the mobile price and guide checks failed on Linux in run 51484862655.
The split test flags changes that move these checks off that shard.
Screenshot comparisons stay on macOS with the same baselines.
The functional suite took 12-16 minutes per PR in one job, so since 2026-12-22 it
runs as three shards (#1318). Check mobile test placement when changing the `shard` list in
`playwright-visual.yml`; Playwright splits the tests by it.
One worker timed out at 30 minutes on 2026-12-02 (834 tests). A four-run, counterbalanced local trial on 2026-11-03
reduced median full-suite time from 934.9s to 470.4s (49.7%) with identical
616 passed / 38 skipped results and no retries. Assertions, baselines and
tolerances stayed fixed. Local defaults remain one worker; use `--workers=2`
to reproduce the measured concurrency. CI uploads the native JSON results as
`functional-results-<shard>` and `visual-results` for seven days on success or failure,
alongside each job's failure reports. Visual jobs keep full commit history for
page dates, defer historical file contents with `filter: blob:none`, and fetch
the versions Eleventy needs in one batch through `prefetch-page-history.sh`.
The earlier blobless trial skipped that prefetch, so on-demand date reads ate
the checkout savings.

The hosted release and performance jobs keep full commit history for range
checks and page dates. They defer historical file contents during checkout and
fetch the versions Eleventy needs for per-page dates in one batch before a
build. A PR confined to Markdown documentation or test entry points skips the
performance build and Lighthouse. The exact file patterns are in
`scripts/perf/performance-scope.js`. Shared test helpers, site inputs,
workflow configuration, and unknown paths still trigger the full audit.
Scheduled and manual runs always audit all configured routes.

The three browser jobs decide the same way through
`scripts/enforcement/browser-scope.js`, except that any change under `tests/`
runs them. Green with the suite steps skipped means the PR changed only
documentation or the unit tests listed in `performance-scope.js`; other paths,
`scripts/live/` tests included, run the suite. When the script cannot read the changed files, the
job fails at "Determine browser scope".

The `main-protection` ruleset on `main` requires six status checks:
`build`, `release-safety`, `performance-budget`, `browser-functional`,
`e2e-flows` and `sawyer-hold`. Holds now use GitHub drafts, so `sawyer-hold`
always passes and does not read labels. Every other job is informational and a
red one does not block a merge by itself; read it anyway. A PR whose branch
predates `browser-functional` needs `main` merged in before that check can
report. Sawyer can later remove `sawyer-hold` from the ruleset in GitHub
settings.

| Workflow | Job (check name) | Runs when | Runner | Required |
| --- | --- | --- | --- | --- |
| `release-safety.yml` | `release-safety`, then `build` | every PR to `main` and every push to `main` | `ubuntu-latest` | yes, both |
| `performance-budget.yml` | `performance-budget` | every PR to `main` (no paths filter, so it always reports), daily 09:17 UTC, manual | `ubuntu-latest` | yes; docs/test-only PRs report without running Lighthouse |
| `playwright-visual.yml` (Playwright Visual Gate) | `browser-functional-shard` (three) and `visual-regression`, in parallel, then `browser-functional` | every PR to `main` (no paths filter, so both always report) | Ubuntu for shards 1 and 2 and the aggregate, macOS for shard 3 and screenshots | `browser-functional` yes, the shards only through it, `visual-regression` no; docs/unit-test-only PRs report without running the suite |
| `e2e-flows.yml` (E2E Guest Flows) | `e2e-flows` | every PR to `main` (no paths filter, so it always reports) | `macos-latest` for every PR | yes; docs/unit-test-only PRs report without running the suite |
| `preview-surface.yml` | `preview-surface` | every PR to `main` | `ubuntu-latest` | no, by design |
| `pr-file-overlap.yml` | `pr-file-overlap` | every PR event to `main`, including close; warning only | `ubuntu-latest` | no; names other open PRs that change the same files and never blocks merge. Drafts, Dependabot PRs and lockfile-only overlap are ignored |
| `pr-for-sawyer.yml` | `pr-for-sawyer` | every PR open, edit, or ready event to `main`; warning only | `ubuntu-latest` | no; warns when the body does not start with What / Risk / You and never blocks merge |
| `hold-check.yml` | `sawyer-hold` | every PR open, push, or ready event to `main` | `ubuntu-latest` | yes; always passes. Holds now use drafts |
| `live-smoke.yml` | `live-smoke` (`report-failure` on `ubuntu-latest`) | daily 10:17 UTC; manual dispatch by Sawyer's account only | self-hosted `[self-hosted, macOS, arm64]` | not a PR check |
| `publish-production.yml` | `publish` | daily 09:05 UTC; manual dispatch by Sawyer's account only | `ubuntu-latest` | not a PR check |
| `update-visual-baselines.yml` | `generate-baselines`, `review-baselines`, then `commit-baselines` | manual dispatch by any agent with write access; commits without a manual approval, only from the workflow on `main` | `macos-latest`, then `ubuntu-latest` | not a check; see Refreshing visual baselines below |

Only `live-smoke` still runs on the Mac. A self-hosted job that sits in
`queued` means the Mac runner is offline, not that the check failed; it does
not fall back to GitHub-hosted compute. PR checks no longer use the Mac: every
agent PR carries Sawyer's account, so routing by actor sent them all there.

## Measuring the visual gate (#1332)

Use the first attempt of each completed Playwright Visual Gate PR run. Exclude
cancellations and runs where browser scope skipped the suite. Include failures.
Measure from workflow creation to the last job finishing, including queue time
and uploads. The target is at least 18 of 20 runs strictly below 600 seconds.
Record the runner layout with each sample. For a slow run, separate the last
browser job’s start delay, test step, and time spent collecting failure evidence.

Count runs with Playwright-reported flakes even when the check passes. Separate
reproducible bugs from intended design changes and intermittent failures. Keep
unexplained differences open. For example, the 16 property differences in
[run 51484862655](https://github.com/uncfreak1255-code/seascape-vacations-site/actions/runs/51484862655)
also appeared on unchanged main. Every changed pixel was inside the map area
updated by #1320. The [scoped refresh](https://github.com/uncfreak1255-code/seascape-vacations-site/actions/runs/51488250186)
matched those actual images exactly.

## Refreshing visual baselines and live smoke

- Refresh a committed visual baseline only when the screenshot change is
  intended. Start the `update-visual-baselines.yml` workflow for your task
  branch (`gh workflow run update-visual-baselines.yml -f branch=<branch>
  -f grep=<route-slug>`). Any agent may start it from a cloud thread. It
  regenerates the pictures on a hosted macOS runner and uploads a
  `baseline-review` artifact (`before/` and `after/` copies of each changed
  picture). The commit job then commits without a manual approval (Sawyer,
  2026-12-03; he checks design changes on his phone before merge). Dispatch it
  from `main`; on any other ref the commit job skips. It accepts only `.png` files under
  `tests/visual/__screenshots__/`. The bot commit does not start the PR checks
  again; push one real commit, or close and reopen the PR, to
  run them. Use only your own PR branch and report the run ID and the pushed
  commit. Never use it to clear a diff you did not intend; that is a
  regression to fix.
- A PR that changes how a pictured page looks refreshes that page's pictures in
  the same PR, before merge. Skipping it turns every later PR red: #1320 did,
  and its 16 stale pictures were in 19 of 26 red `visual-regression` runs sampled
  2026-12-24 to 2026-12-26.
- When `main` itself has stale pictures: on 2026-11-23 it failed on every PR for that reason (42
  routes, reproduced locally on the runner Mac). Before refreshing, run
  `npm run test:visual` on `main`; if the failing routes match merged intended
  changes, refresh them in one PR. For an interaction or accessibility failure,
  reproduce the user action and compare it with the design contract. Fix the
  page when its behavior is wrong, or update a stale test to exercise the
  current interaction. On 2026-12-07 all 68 screenshots
  failed on every PR: #1154 committed pictures rendered outside the workflow
  (Linux text rendering), which never match hosted macOS. Only the workflow's
  bot commit may change a baseline.
- Each `npm run test:visual` (and each CI job summary) ends with "Visual run
  observation", which compares the run with
  `tests/visual/known-failures.json`, the failures `main` already had. Only
  "New" ones can come from your PR. The exit code is unchanged. A PR that
  refreshes baselines or fixes a listed test removes those entries in the same
  PR; the summary lists known failures that now pass.
- The post-deploy smoke checks (`docs/process/post-merge-runtime-proof-checklist.md`) also run daily via `.github/workflows/live-smoke.yml`
  (dispatchable manually); a red scheduled run means a live page differs from its build,
  the published build is behind `production`, or a redirect, booking check or runner
  failed, not necessarily an outage. A scheduled run that does not pass opens a `Daily live smoke failed` issue, or comments on the open one.

## How production publishes

Netlify builds the `production` branch using `netlify.toml` (`npm run build`,
publish `_site`). Merges to `main` do not deploy on their own;
`.github/workflows/publish-production.yml` fast-forwards `production` to `main`
once a day at 09:05 UTC, so every merge since the last publish ships in one
build. `scripts/enforcement/netlify-ignore-build.js` still skips that build
when only agent-only paths changed; a missing deploy is usually the skip or a
day with no merges, not an outage. Diagnose with
`docs/runbooks/failed-netlify-deploy.md`.
