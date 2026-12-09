# Page ledger rules

The machine-readable ledger is `docs/status/page-ledger.json`. This file holds
the field rules so that JSON can stay under the staged-file size gate.

Pages settling after a published SEO change. While an entry is inside its settle
window, `scripts/enforcement/page-settle-gate.js` fails a release range that
edits its sources unless a commit carries a `Settle-Override: <reason>` trailer.
Add an entry in the PR that ships a title, meta, heading or body change meant to
move rankings or that improves a `/stays/`, `/properties/` or `/property-management/` page; the gate reads the JSON at the range base, so the shipping PR is
not blocked by its own entry. Remove an entry once its window has passed and the
readback is recorded.

Verdict tracking (Sawyer, 2026-11-20, agent-issues #80): each entry also carries
`kind`, `baseline`, `verdictDue` (rounded up to a Monday; the Monday verdict task
judges it), optional `finalVerdictDue`, and `verdict` (null until written: keep,
keep-no-lift, revert, or replaced). Changes under the 2026-12-09 policy in `docs/status/next-batch.md` (`/stays/`, `/properties/`, `/property-management/`) are judged by property-view and booking clicks over 4–6 weeks, not impressions; name that metric in `baseline`. A revert needs evidence of harm, such as the
brief's position-loss limit or zero clicks above its impression floor; no lift
means keep-no-lift. One verdict per page: a later change on the same route
replaces the earlier entry's verdict. A harm verdict on a held guide or new page
goes to Sawyer as a proposal.

AI-surface numbers (Google AI Overview and AI Mode, Search Console
`scope: generativeAi`) are information only. Before/after figures for a ledger
page live in the analytics gen-AI receipts, starting with
`seascape-analytics docs/status/gsc-gen-ai-baseline-2026-12-09.md@3f8f0c5`; cite
the receipt and its SHA in a verdict that mentions them. They do not change
keep, keep-no-lift or revert: those criteria stay as written above.

`shipped` and `live` are the America/New_York date of the first production
publish that contains the change; `shipped` is the settle-gate switch; leave it
null for shared source files and put the live date in `live`. Fact fixes are in
`liveChecks`, which the gate does not read.
