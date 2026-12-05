# Seascape Vacations Site — Agent Entry Point

Every harness, cloud included: without Sawyer's explicit approval, never write to Hostaway, message a guest,
owner or other third party (issues, comments and review requests on Sawyer's own GitHub repositories that tag
no outside person are fine), change pricing, deploy outside this repo's rules, or spend beyond a standing
approval recorded in the owning repo. No agent issues a refund, even with approval.

## Load context for the task

- UI, CSS, templates or layout: `DESIGN.md`
- Public copy or SEO copy: select the brief through `docs/briefs/README.md`; voice and examples in `docs/style/`
- Behavior diagnosis, a focused fix or tests: `docs/status/current-state.md` -> Code map names each flow's source and existing tests
- Measured SEO expansion, title or meta rewrites, or prioritizing from analytics: `docs/status/next-batch.md`, the canonical reread handoff surface for measurement truth, `docs/status/current-state.md`, the matching brief and `docs/portfolio/` file
- Vocabulary and decisions: root `GLOSSARY.md`, `docs/agents/domain.md`, `docs/architecture/`

## Ownership

This repo owns page source, SEO/GEO, owner- and guide-page CRO, schema,
internal links, site-side tracking hooks and deploy readiness. Analytics and
proof systems belong to `seascape-analytics`, strategy to `seascape-hub`, and
email delivery to `seascape-ops`. Email lock (2026-08-20; policy in
`seascape-hub/context/operating-canon.md#business-email`): Mailchimp is the
paid guest-marketing sender (Journey 8592, tag `guest-capture`); Outlook
`info@` campaigns and post-stay email stay hard-disabled (do not activate);
owner `info@` mail is transactional only (form confirmations and
founder-approved replies); personal Gmail is prohibited.

## Business Priorities And Experiments

Standing SEO authority (Sawyer, 2026-11-18, #1008): agents own SEO/AEO fixes
to existing pages end to end, with no preview or merge approval from Sawyer.
Simulated phone checks count. Each fix freezes its
baseline and gets a keep-or-revert date, so it is a tracked fix, not a new
live experiment. Write the verdict on its date; Sawyer gets
one weekly note of what shipped, what each change did and what was reverted.
Sawyer still decides: anything
sent outside the business (guest/owner sends included), Seascape fee,
rental-price and legal wording, new pages, spending, Hostaway, the Google
Business Profile, early publishes, and the held
guides (weather, best time to visit, Anna Maria vs Siesta Key, shelling) until
their measurement ends.

## Non-Negotiable Rules

- Root `main` is sync-only. Non-trivial work happens on a task branch.
- Amenity and capacity claims trace to `src/_data/properties.js` (and
  `properties-fallback.json`). Owner-proof claims trace to
  `src/_data/ownerProofAssets.json`. No invented equipment, waterfront spread,
  padded sleeping capacity, or recycled review counts.
- Use seomachine only as a reference for context rules, brief shape, rewrite
  workflow and prioritization; never import its code, publishing assumptions
  or folder structure.
- No local dirt: a task is not complete while its checkout is dirty, its
  worktree sits on detached `HEAD`, or cleanup is left for Sawyer.

## Testing

- Fast gates: `npm run lint:content` for copy-only work; `npm run build` (worktree
  lock, Hostaway cache sync, Eleventy, availability validation) for structural
  source work.
- A lone `node --test` skips `pretest`. Tests that read `_site/` fail in a
  fresh worktree until `npm run build` has run once.
- `npm run verify:release` is the one full pre-PR gate. On a dirty worktree,
  stage new files first: the gate then diffs the working tree from where the
  branch left `origin/main`, and it stops and names any untracked file.

## Deploy

- A merge is not live. `publish-production.yml` fast-forwards `production` to
  `main` daily at 09:05 UTC, and Netlify publishes from `production`.
- Agents never push to `production` and never dispatch Publish Production. An
  early publish costs a Netlify build and is Sawyer's to run from his account.

## Writeback Boundary

Changes to Seascape's business understanding are written back to
`seascape-hub`, without implementation logs. Land writebacks to any other repo
through a branch or PR from that repo's `origin/main`, never by mutating a
local sibling checkout.
