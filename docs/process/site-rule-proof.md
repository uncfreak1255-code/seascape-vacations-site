# Site rule checks

After `npm ci`, run `npm run test:rules` in the task worktree. It runs
source tests without a site build, browser, live account or Git history.
Each replay uses the smallest input that exposed the problem. The same
tests run in `npm run verify:release`. Use the full release check before
opening a PR. The [entry point](../../AGENTS.md) owns policy.

When a bug repeats, reproduce it in the test that owns the behavior. Keep
the old input with its commit or issue number and run the corrected case
through the same check. Prefer the existing test suite over another job.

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
| Experiments and design | Ledger, baseline, screenshot and performance checks cover recorded data and rendered changes. Review the applicable freeze, approvals, judge independence, timing and outcome separately. | — |
| Release | `verify-release.js` checks changed files, property truth, build and tests. `verify:merge-live` checks branch inclusion. Netlify and live smoke still need separate evidence. | — |

Source checks cannot observe a message sent from another app, a payment,
an approval given in conversation, who read a document, or whether a new
claim is true. Keep the approval and evidence rules for those decisions.
Do not infer permission from a successful test.

For a changed guest or owner journey, follow the
[Site verification skill](../../.agents/skills/verify-seascape-site/SKILL.md).
It exercises the local site on desktop and mobile with intercepted services.
