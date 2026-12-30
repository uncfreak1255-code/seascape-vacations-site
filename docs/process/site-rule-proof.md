# Site rule checks

After `npm ci`, run `npm run test:rules` in the task worktree. It runs
source tests without a site build, browser, live account or Git history.
Each replay uses the smallest input that exposed the problem. The same
tests run in `npm run verify:release`. Use the full release check before
opening a PR. The [entry point](../../AGENTS.md) owns policy.

When a correction repeats, reproduce it in the owning test. For a source-only
case name the test `replay #123: short description` with the actual issue or
PR number. Keep the old input and a passing control. The rule suite checks
that these cases stay in its fast path. For a browser failure, keep the case
in the journey suite and link it in the feature map. Never save real form data.

## New features

Release verification compares the same Git range as the other path checks.
It reports new page templates, browser scripts, public functions, generated
home and SEO routes, and increases in form control or event listener counts.
Run `npm run verify:release -- --paths-only` after staging new files.

Put each reported path, separated by spaces, in the title of the test
that exercises it. For example, use `test("src/assets/js/room-filters.js filters photos", ...)`.
Add a one-line assertion with the observed value first. Reference a new
selector or text from the changed source, such as
`await expect(page.locator(".room-tabs")).toBeVisible()`.
For a generated route, assert its URL, for example
`await expect(page).toHaveURL("/properties/new-home/")`.
For a module, exercise its export directly in the assertion, for example
`assert.equal(require("../../src/assets/js/example.js").count(), 3)`.
Use a literal test title in a unit, visual or e2e suite.
Update the feature map for e2e titles. A single test can cover several paths.

This is a source check. It can flag a rename or a moved control. It cannot
detect all changes inside existing handlers, prove a test ran or tell whether
the assertion checks the right outcome. Review the behavior and run its suite.

Maintenance checks linked Search Console readbacks for the same route,
final data and equal comparison windows. It reports due rows without linked
comparisons separately. Consult Analytics for those records and use the
brief's decision rule. A past deadline or a valid file cannot decide a verdict.

## What the checks see

Files below are under `scripts/enforcement/` unless a path is given.
An example in the last column means the old input was tested. A dash means
no historical failure was established for that row.

| Rule | Check and limit | Historical input |
| --- | --- | --- |
| Source checkout | `pre-commit.js` rejects main and master. Guardrail preflight checks the checkout. The source guard rejects the retired deploy tree. | `8d085642` tracked the old deploy folder. |
| Push checks | `pre-push.test.js` runs the shell hook with two readers. A failed first reader stops the second. | At `1a113b32` the first reader consumed both refs. |
| Production | `pre-push.js` rejects any production destination. `site-workflows.test.js` checks the daily schedule and target. `workflow-contract.test.js` tests dispatch identity and force pushes. | The planner at `1a113b32` accepted a mixed push. This was a simulation. No actual unauthorized publish is claimed. |
| PR evidence | `pr-for-sawyer.js` warns about missing fields. GitHub enforces draft status. Overlap warnings require coordination. | The YAML parser rejects the broken hold job at `a359d61e`, line 26. |
| Instructions | `agent-text-pointers.test.js`, `agent-rules.test.js` and `verify-ci.test.js` check references, shared rules and local commands. | `19d6aeec` promised cache sync and CI parity. The old verification command also claimed CI equivalence. |
| Property claims | `property-truth-invariants.test.js` compares the catalog and generated surfaces. `property-dock-copy-invariants.test.js` checks named guides and dock fishing claims. | Blue House had 10 guests at `c464b163`. The guide at `259b01f7` said “pools, docks”. |
| Owner proof and copy | `owner-proof-freshness.js` checks expiry. The full suite adds owner proof, fee, content and brief checks. They cannot verify a new business promise. | The pack at `8d085642` expired on May 26, 2026. The replay uses May 27. |
| Release | `verify-release.js` checks changed files, property truth, build and tests. `verify:merge-live` checks branch inclusion. Netlify and live smoke still need separate evidence. | — |

## Outstanding evidence for #1387

These checks need evidence beyond the local test run. No confirmed historical
violation is recorded here for these rows. Keep each open until the cited
evidence can be checked against a real failure and a passing control.

| Rule | What to check and why local tests cannot settle it |
| --- | --- |
| Guide title and description freeze | Compare the same page and query over the approved rank windows. A diff shows the rewrite but cannot establish a drop of more than two positions without the dated search data. |
| Measurement outcome | The ledger check replays the missing homepage baseline and deadline at `9376072e`. It validates dates and notes. Check the actual comparison, publication and approval records separately. |
| Owner page exception | Confirm the page type and check the reviewer's identity against the author. A shared Git account cannot distinguish agents. Keep the independent review of voice, indexability, usefulness and inquiry path with the PR. |
| Design alternatives | Check the reader’s decision and how the rendered challenger compares with the current experience. A single winning diff omits rejected versions and cannot show the judge had fresh context. |
| Design approval | Read the PR for the comparison pictures and recording, then verify Sawyer's merge on GitHub. Local screenshots and performance results do not establish approval. |
| Unanswered design PRs | At 14 days check GitHub for Sawyer's response and the PR state. For a closed proposal confirm the idea in `docs/design/explored-concepts.md`. A checkout has no reply history or timer. |
| Weekly results | Compare actual owner inquiries and guide-to-home opens with the frozen baseline and the weekly report. Event tests cannot count real outcomes or show that the report arrived. |
| AI referral work | Check the dated OpenSEO visibility baseline before work starts. A source diff cannot establish when the external measurement ran. |
| PR coordination and cleanup | Inspect open PRs, drafts and responses, then check worktree status at closeout. A pre-commit hook cannot prove later coordination or cleanup. |
| External code and business decisions | Review provenance for copied code, the Hub for business changes and original approvals for restricted actions. Names in a diff cannot prove authorship or consent. |

Source checks cannot observe a message sent from another app, a payment,
an approval given in conversation, who read a document, or whether a new
claim is true. Keep the approval and evidence rules for those decisions.
Do not infer permission from a successful test.

For a changed guest or owner journey, follow the
[Site verification skill](../../.agents/skills/verify-seascape-site/SKILL.md).
It exercises the local site on desktop and mobile with intercepted services.
