---
name: verify-seascape-site
description: Verify guest booking, saved homes, guide handoff, email capture, owner inquiry, navigation and attribution on the local website. Use for feature map upkeep and booking response races.
---

# Verify Seascape Site

## Launch and doctor

In a Site task worktree, check `git status -sb` and `git rev-parse HEAD`.
Use the Node version in `.nvmrc`, run `npm ci` in a fresh checkout and follow
`.github/workflows/e2e-flows.yml` for Chromium. Run one build at a time.

Run `npm run test:rules` for source checks. For maintenance, run
`npm run test:features`. It checks the [feature map](features/README.md)
against discovered tests, builds the site, then drives desktop and mobile
Chromium with caching disabled. Each target starts its own loopback server
and checks `/__health` before use. If a launch or drive fails, keep the
trace and diagnose it before starting a fresh session.

## Drive

Read the affected feature and compare its source entries with the current
UI. For one journey use `npm run test:e2e -- --grep 'saved homes keep'`
with an unambiguous title fragment. Confirm the expected tests ran.
For a single booking screenshot, run `npm run drive -- --list`, then
`npm run drive -- booking --home blue-house --state booked --device phone`.
Keep the fixed clock, synthetic data and local interception. No external
submissions, payments, bookings or live availability claims.

## Evidence and cleanup

Keep the printed evidence directory. Read `report.json` there after the
runner exits. Report commit, dirty state, target, journey, observed result
and any skip. Only the phone menu case skips desktop. The runner owns its
servers and browsers. Check the attempt cleanup fields and `.e2e/site.log`
after failures. Never kill a shared process. Keep earlier evidence when
reproducing a failure. Local checks cannot prove live delivery or attribution.

## Maintain on demand

1. Inspect the map and changed entry points since the previous verified
   revision. Release checks flag new features
   without matching test changes. Inspect existing handlers for changed behavior
   and verify that each assertion exercises the promised outcome.
2. Run `npm run test:features` once for the whole map. Correct stale steps
   or broken fixtures together and rerun. If the product broke, preserve
   the counterexample and report it separately. Never change expectations
   to match a regression.
3. Report due ledger rows separately. Check publication before measuring.
   Follow `docs/status/page-ledger.md` for evidence. A deadline alone cannot
   establish a verdict.
4. Report clean, changed or blocked with the evidence path. Name any
   unreachable route and missing prerequisite. On a repeated correction,
   retain the failing input and corrected control in the owning test.
   See `docs/process/site-rule-proof.md` for the replay convention.

## Booking response order

On changes to `src/assets/js/guest.js` run
`node --test scripts/enforcement/booking-order.test.js` with pinned Node.
Checked against 04790b86. Compare `requestStayCheck`, `showStay` and
`datesEdited` with section 2 of `docs/architecture/state-machines.md`.
The latest request alone may render or cache its result. Clearing the
dates revokes every pending reply. An old open answer could otherwise
invite checkout for unavailable dates.

The check runs the actual handlers with stubbed network and rendering.
Three distinct dates start before replies. Try all six completion orders,
27 combinations of open, booked and rejected, with and without clearing
the dates first. Another 3,435 traces start A, B, then A or B again.
Responses can finish between starts and include restricted arrivals. The
guest may clear dates just after starting B. Cache hits skip the fetch.
Promise handlers settle between actions. DOM effects, longer sequences
and real providers remain outside this check.
Reproduce it in the browser. If the harness assumptions changed, update the
bound and mutation controls, then advance the checked revision only after
the controls and real source pass. Report a real stale response as a bug.
