# Seascape Vacations Site — Agent Entry Point
Decisions follow seascape-hub `context/how-we-manage-agents.md`; success is measured by seascape-hub `projects/seascape-project-goals.md`.

Every session first follows `docs/process/git-session-rules.md` -> Source currency (read the rest before edits or publication), then reads `docs/process/agent-safety-standard.md`.

Every harness, cloud included: without Sawyer's explicit approval, never write to Hostaway, message a guest, owner or other third party (issues, comments and review requests on Sawyer's own GitHub repositories that tag no outside person are fine), change pricing, deploy outside this repo's rules, or spend beyond a standing approval recorded in the owning repo. No agent issues a refund, even with approval.

## Load context for the task

- Creative work: `docs/design/idea-first.md` within its scope. Decide how to achieve the outcome without asking Sawyer to specify techniques.
- UI, CSS, templates or layout: `DESIGN.md`, then `docs/process/design-review-workflow.md`
- Output that is not a website page (owner statement, email, document, deck): `brand/README.md` (the `seascape-brand` skill)
- Public copy or SEO copy: `CONTENT.md` first, then select the brief through `docs/briefs/README.md`, then the content gate
- Behavior diagnosis, a focused fix or tests: `docs/status/current-state.md` -> Code map names each flow's source and existing tests
- Measured SEO expansion, title or meta rewrites, or prioritizing from analytics: `docs/status/next-batch.md`, the canonical reread handoff surface for measurement truth, `docs/status/page-ledger.json` (finished rows: `page-ledger-verdicts.json`) for each existing page's settle window and keep-or-revert verdict before editing it, `docs/status/current-state.md`, the matching brief and `docs/portfolio/` file, and the `next-batch-gate` skill
- Business-priority, experiment or capability-trial advice: `docs/process/learning-contract.md`
- Browser, DOM, screenshots, Playwright, web search, desktop automation: `docs/process/agent-evidence-routing.md` first
- Commit, push, PR or merge: review the diff, then `docs/process/git-session-rules.md`, `docs/process/before-merge-checklist.md`, and after merge `docs/process/post-merge-runtime-proof-checklist.md`
- Red or queued CI, visual-baseline refresh, missing Netlify deploy: `docs/process/checks-and-runners.md`
- Codex cloud task: `docs/process/codex-cloud-handoff.md`
- SEO/AEO research, skills, tooling or workflow changes: `docs/process/skill-policy.md`, `docs/process/learning-contract.md`, `docs/process/openseo.md`; `docs/process/seo-workflow-map.md` routes research skills
- Before proposing any new Mac job, script, cron, or bot: follow the reuse-first rule in seascape-hub `AGENTS.md`.
- Issues, triage labels and domain docs: `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`

Conditional reading never waives a content, design, safety, measurement or release requirement. If a workflow doc conflicts with repo safety docs, the stricter repo rule wins. A skill never replaces the gates, approval or proof requirements here.

## Ownership

This repo owns page source, SEO/GEO, owner- and guide-page CRO, schema, internal links, site-side tracking hooks and deploy readiness. Analytics and proof systems belong to `seascape-analytics`, strategy to `seascape-hub`, and email delivery to `seascape-ops`. Email follows seascape-hub `context/operating-canon.md#business-email`.

## Business Priorities And Experiments

Standing SEO authority (Sawyer, 2026-11-18, #1008): agents own SEO/AEO fixes to existing pages end to end, with no preview or merge approval from Sawyer. Simulated phone checks count. Each fix is tracked, not a new live experiment: freeze its baseline, set a keep-or-revert date, and write the verdict on that date. Sawyer gets one weekly note of what shipped, what each change did and what was reverted. A merge follows its PR class. A paid lookup follows `docs/process/openseo.md` -> Cost Boundary. Sawyer still decides: anything sent outside the business (including guest/owner sends), Seascape fee, rental-price and legal wording, new pages except the owner pages below, spending outside the Cost Boundary, Hostaway, the Google Business Profile, and early publishes. The standing guide title/meta freeze still applies unless rank drops more than 2 places.

New owner pages (Sawyer, 2026-12-11; Hub `decisions/2026-12-11-owner-content-pages-and-social-batch-approval.md`): agents may publish three page types without asking him: how management fees work, how to choose a vacation-rental manager, and Bradenton and Sarasota manager comparisons. Before publish, a reviewer who is not the author must pass the page on all four of his tests: it does not read as agent-written, Google would index it, it is useful to an owner, and it leads a qualified owner to the inquiry path. These pages state no Seascape percentages, fee amounts, admin fees or minimums. This founder exception to the new-page gate applies to those types only; the brief, content gate, page ledger and keep-or-revert date still apply.

Standing design authority (Sawyer, 2026-12-26): on guides and the owner acquisition pages (the owner inquiry page, the property management hub and the three owner page types above), agents own the design end to end, with no preview approval from Sawyer; Sawyer merges. Follow the fresh judge review in `docs/design/idea-first.md`: it ranks versions against the current page and asks whether each still reads as the same site beside two live pages; the current page can win. Open the winner as a ready PR with before-and-after pictures and recording. Sawyer merges it or says what to change; a PR he has not answered in 14 days is closed and its idea kept in `docs/design/explored-concepts.md`. Each merge is a tracked change: frozen baseline, page-ledger row, keep-or-revert date. Measure owner inquiries on owner pages and readers who go on to open a home on guides. Owner pages come before guides. Sawyer gets one weekly note of what he merged and what each change did. Sawyer still decides: fee amounts, legal wording, anything an owner signs, the homepage, property pages and shared shell, and any new script or asset past `npm run perf:budget`. Work justified as "for AI referrals" starts only after an AI-visibility baseline exists in OpenSEO (`docs/process/openseo.md`). The box for guides is `docs/design/guides.md`.

## Non-Negotiable Rules

- GBrain has no index of this repo's code: search code and docs with Grep and Glob.
- If the `pr-file-overlap` check warns that another open PR changes the same files, read that warning and coordinate before continuing.
- Holds are drafts, never labels; follow the hold rule in seascape-hub `AGENTS.md`.
- Never merge without Sawyer's yes, except the standing approvals under Business Priorities And Experiments.
- Every PR body starts with a For Sawyer block: What, Risk, and You. Changes Sawyer must read first are pool heaters, pool-heat billing, charges or refunds, guest messages, Hostaway writes, owner money, or anything guests see on the website.
- Amenity and capacity claims trace to `src/_data/properties.js` (and `properties-fallback.json`); owner-proof claims trace to `src/_data/ownerProofAssets.json`. No invented equipment, waterfront spread, padded sleeping capacity, or recycled review counts.
- Use seomachine only as a reference for context rules, brief shape, rewrite workflow and prioritization; never import its code, publishing assumptions or folder structure.
- When code changes affect active instructions, runbooks, status or briefs, update them in the same branch and run their focused check; label dated reports historical only when they could pass for current guidance. At closeout, check the touched area for stale instructions, dead code and agent-navigation obstacles, fix stale pointers and leftovers your task caused, verify source and consumers before removal, and report unrelated ones.
- A task is not complete while its checkout is dirty, its worktree sits on detached `HEAD`, or cleanup is left for Sawyer. The worker owns verification, the keeper branch or PR, and branch and worktree cleanup unless a named blocker stops the lane.

## Testing

- Run `npm run test:rules` for [source checks and replays](docs/process/site-rule-proof.md). For copy use `npm run lint:content`. For structural work and before standalone tests that read `_site/`, run `npm run build`.
- `npm run verify:release` is the one full pre-PR gate. Use standalone `npm test` and `npm run lint:content` only for iteration, not before an unchanged full verification. On a dirty worktree, stage new files first: the gate then diffs the working tree from where the branch left `origin/main`, and it stops and names any untracked file.
- `npm run verify:ci` runs `verify:release`, `test:visual -- --workers=2`, `test:e2e`, `perf:budget`, and `perf:ratchet`. Screenshot comparison stays authoritative on hosted macOS.
- Do not add a slow or AI-powered check. These are the typical budgets; explain any check that slows PRs past them in the For Sawyer block: `release-safety` about 1 minute, `build` a few seconds, `browser-functional` about 8 minutes of shard work, `e2e-flows` about 3 minutes, `performance-budget` about 5 minutes, `sawyer-hold` a few seconds.
- Before closing a guest or owner journey change, load `verify-seascape-site`. Run `npm run test:features` for a full [feature map](.agents/skills/verify-seascape-site/features/README.md) audit.

## Deploy

- A merge is not live. `publish-production.yml` fast-forwards `production` to `main` daily at 09:05 UTC, and Netlify publishes from `production`.
- Agents never push to `production` and never dispatch Publish Production. An early publish costs a Netlify build and is Sawyer's to run from his account.
- After every merge, run `npm run verify:merge-live -- <squash-sha>` (exit 0 = `production` contains the merge; 1 = merged, queued, not live). Live also needs the completed Netlify deploy and the post-merge checklist's proof commands. Every merge report names the live check and exit code, or says "not yet live". "Shipped" means merged, published to `production`, built by Netlify, and passing live smoke.

## Required Batch Workflow

Route by `docs/process/batch-workflow.md`. For visible copy, follow `CONTENT.md` and the visible-copy order in `docs/agents/rules/content-gate.md`, then run `npm run lint:content`.

## Path-scoped rules

Read the matching rule before touching its area (Claude auto-loads them via `.claude/rules/`):

- Public copy in `src/` and briefs: `docs/agents/rules/content-gate.md`
- UI, CSS, templates, layout, browser scripts, shared shell: `docs/agents/rules/design.md` (required Emil craft skill: `emil-design-eng`)

## Writeback Boundary

Changes to Seascape's business understanding are written back to `seascape-hub`, without implementation logs. Land writebacks to any other repo through a branch or PR from that repo's `origin/main`, never by mutating a local sibling checkout.

## Review guidelines

Every reviewer, `@codex review` included, follows `REVIEW.md` from the base branch, not the PR.
