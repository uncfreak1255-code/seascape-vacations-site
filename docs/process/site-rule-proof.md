# Site rule checks

One person can run `npm run verify:release` in the task worktree. Use
`npm run verify:ci` for the local browser and performance checks too.
GitHub reports hosted checks. The [entry point](../../AGENTS.md) owns policy.

## What the checks see

Files below are under `scripts/enforcement/` unless a path is given.
An example in the last column means the old input was tested. A dash means
no historical failure was established for that row.

| Rule | Check and limit | Historical input |
| --- | --- | --- |
| Source checkout | `pre-commit.js` rejects main and master. Guardrail preflight checks the checkout. Neither proves cleanup after a task. | — |
| Push checks | `pre-push.test.js` runs the shell hook with two readers. A failed first reader stops the second. | At `1a113b32` the first reader consumed both refs. |
| Production | `pre-push.js` rejects any production destination. `site-workflows.test.js` checks the daily schedule and target. `workflow-contract.test.js` tests dispatch identity and force pushes. | The planner at `1a113b32` accepted a mixed push. This was a simulation. No actual unauthorized publish is claimed. |
| PR evidence | `pr-for-sawyer.js` warns about missing fields. GitHub enforces draft status. Overlap warnings require coordination. | The YAML parser rejects the broken hold job at `a359d61e`, line 26. |
| Instructions | `agent-text-pointers.test.js`, `agent-rules.test.js` and `verify-ci.test.js` check references, shared rules and local commands. | `19d6aeec` promised cache sync and CI parity. The old verification command also claimed CI equivalence. |
| Property claims | `property-truth-invariants.test.js` compares the catalog and generated surfaces. `property-dock-copy-invariants.test.js` checks named guides and dock fishing claims. | Blue House had 10 guests at `c464b163`. The guide at `259b01f7` said “pools, docks”. |
| Owner proof and copy | `owner-proof-integrity.test.js`, `owner-fee-statement.test.js`, content lint and the brief gate check specific assets, claims and changed paths. They cannot verify a new business promise. | — |
| Experiments and design | Ledger, baseline, screenshot and performance checks cover recorded data and rendered changes. Review the applicable freeze, approvals, judge independence, timing and outcome separately. | — |
| Release | `verify-release.js` checks changed files, property truth, build and tests. `verify:merge-live` checks branch inclusion. Netlify and live smoke still need separate evidence. | — |

Source checks cannot observe a message sent from another app, a payment,
an approval given in conversation, who read a document, or whether a new
claim is true. Keep the approval and evidence rules for those decisions.
Do not infer permission from a successful test.

## When a two-version comparison is requested

1. Freeze one feature description, base SHA and acceptance tests. Give two
   fresh builders the same brief and separate worktrees. Neither reads the
   other checkout, commits or conversation. Keep both local.
2. Export anonymous A and B snapshots without Git history, paths that identify
   the builders or their rationales. Give both to each of two fresh reviewers.
   Reverse presentation order for the second reviewer.
3. A blocker needs the version, command, input, expected and observed result.
   Reproduce it on that snapshot. Keep preferences separate. Batch repairs
   after round one. Round two is the last review.
4. Run the same acceptance and repository checks on the final snapshots.
   Keep one passing version. If both pass, prefer the smaller maintainable
   change. If neither passes, report both failures. Publish only the keeper
   through normal review. Report the reproduced findings and the final tests.
   Preserve other work and follow the repository cleanup rules.
