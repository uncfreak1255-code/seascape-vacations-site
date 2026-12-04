# Seascape Vacations Site — Agent Entry Point

Eleventy site. Edit `src/`; `_site/` is build output.

Every harness, cloud included: without Sawyer's explicit approval, never write to Hostaway, message a guest,
owner or other third party (issues, comments and review requests on Sawyer's own GitHub repositories that tag
no outside person are fine), change pricing, deploy outside this repo's rules, or spend beyond a standing
approval recorded in the owning repo. No agent issues a refund, even with approval. Never commit secrets or
`.env` values.

Before a push, PR or merge, read `docs/process/agent-safety-standard.md` and
`docs/process/git-session-rules.md`. Paid lookups follow `docs/process/openseo.md` -> Cost Boundary. If a
doc conflicts with the safety standard, the stricter rule wins; no skill replaces an approval.

## Email lock

Mailchimp is the paid guest-marketing sender (Journey 8592, tag `guest-capture`; locked 2026-08-20, policy
in `seascape-hub/context/operating-canon.md#business-email`). Outlook `info@` campaigns and post-stay
email stay hard-disabled (do not activate). Owner `info@` mail is transactional only (form confirmations
and founder-approved replies). Personal Gmail is prohibited.

## What agents may do without asking

Standing SEO authority (Sawyer, 2026-11-18, #1008): agents own SEO/AEO fixes to existing pages end to end,
with no preview or merge approval from Sawyer. Each fix freezes its baseline and gets a keep-or-revert
date; write the verdict on its date. Sawyer gets one weekly note of what shipped, what each change did and
what was reverted.

Sawyer still decides: anything sent outside the business (guest and owner sends included), Seascape fee,
rental-price and legal wording, new pages, spending outside the Cost Boundary, Hostaway, the Google
Business Profile, early publishes, and the held guides (weather, best time to visit, Anna Maria vs Siesta
Key, shelling) until their measurement ends. A triage label never authorizes a send, spend, production
change or gate bypass. Changes to another repo land through a branch or PR from that repo's `origin/main`,
never by editing a local sibling checkout.

## Checks

Setup: Node from `.nvmrc`, then `npm ci`. `npm run verify:release` is the one full gate before a PR.
Faster loops: `npm run build`, and `npm run lint:content` for copy. The checks explain what they block:
a public copy change needs an active brief in `docs/briefs/`, and facts on a page must match
`src/_data/`. Stage new files before the full gate on a dirty worktree.

## Deploy

A merge is not live. `publish-production.yml` fast-forwards `production` to `main` daily at 09:05 UTC, and
Netlify publishes from `production`. Agents never push to `production` and never dispatch Publish
Production; an early publish is Sawyer's to run. After a merge, `npm run verify:merge-live -- <squash-sha>`
exits 0 once `production` contains it; `docs/process/post-merge-runtime-proof-checklist.md` lists the
live proof. "Shipped" means merged, published, built by Netlify and passing live smoke.

## Pointers that tools and skills read

- UI, CSS, templates or layout: `DESIGN.md` and `docs/agents/rules/design.md` (required Emil craft skill).
- Measurement truth: `docs/status/next-batch.md` is the canonical reread handoff surface.
- Issue tracker: GitHub issues on `uncfreak1255-code/seascape-vacations-site`; see `docs/agents/issue-tracker.md`.
- Triage labels: `docs/agents/triage-labels.md`. Domain docs: root `GLOSSARY.md`; see `docs/agents/domain.md`.
- Review guidelines: every reviewer, `@codex review` included, follows `REVIEW.md` from the base branch.
