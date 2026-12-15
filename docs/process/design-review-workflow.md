# Design Review Workflow

Use this workflow for any meaningful visual change in `seascape-vacations-site`.

That includes:

- layout or spacing changes
- typography or color changes
- imagery or art-direction changes
- iconography changes
- CTA treatment changes
- motion or interaction-polish changes

## Source Order

1. `AGENTS.md`
2. `CLAUDE.md`
3. `DESIGN.md`
4. `docs/agents/rules/design.md`
5. `docs/process/agent-evidence-routing.md`
6. this file
7. the task-relevant source file

## Design Authority

- `DESIGN.md` is the visual source of truth. New work, in this repo or on any
  other Seascape-branded surface, uses `system.colors` only; `system.legacy`
  is for unmigrated pages and `npm run design:check -- <file>` flags it.
- Emil Kowalski's skills (vendored in `.claude/skills/`, pin and attribution in
  `NOTICE.design-skills`) are the design workflow. `ask-emil` routes between
  them; the main flow is below. `design-review` stays the rendered QA gate.
- The agent owns the packet before design work starts: repo/source truth,
  page goal, audience, `DESIGN.md` constraints, existing route/component
  patterns, proof and copy boundaries, URLs or screenshots, implementation
  risks, and responsive requirements.
- Figma, Stitch, and other outside tools are reference surfaces only unless
  Sawyer explicitly approves them as the design source for a specific task.
- Claude Design is an approved mock surface when, and only when, the mock is
  built from the "Seascape Vacations Design System" project's synced layer,
  which `npm run design:sync` generates from this repo (`DESIGN.md`, the live
  guest CSS, the self-hosted fonts and the built shell markup). Prove the cards
  with `npm run design:sync:check` before pushing them with the DesignSync tool.
  Read the last sync from the `Synced <date> from ... commit <sha>` line in the
  project's README, not from memory; to roll back, rebuild at the previous sha
  and push again. Never prompt for a mock inside the design-system project's own
  chat: it writes files the next sync deletes. Build the mock as a separate
  design that attaches the system, then copy it to `docs/mockups/`. Subagents did
  not have the DesignSync tool when last checked (2026-10-11).
  When publishing to the design system artifact instead, read its live
  `components/<Name>/preview.html` files back and run
  `npm run design:sync:file -- --live <dir> --dest <dir>`: it converts the
  bundle cards to the published layout and writes only the cards that changed.
  A card newly added to `CARD_MAP` in `file-cards.js` has no live copy yet; add
  `--new` to file it as a new component, with its header taken from the bundle card.
  The artifact's preview blocks images from other sites, so the script points
  the cards' live-site photos at `images/` and copies those photos from the built
  `_site` into `--dest`; run `npm run build` first and publish `images/` with the cards.
  Re-sync after any PR that touches `DESIGN.md`,
  a stylesheet listed in `scripts/design/design-sync/stylesheets.js`
  (including `trip-sheet.css`, which holds the phone rules, and
  `trip-sheet-cards.css`, which is joined into it), a `docs/design/`
  file `DESIGN.md` links, or the guest partials.
  The project's `colors_and_type.css`, `design-system/`, `ui_kits/`,
  `explorations/` and `live-mockup/` folders are pre-v4 history and never
  a source. Sawyer's approval of a Claude Design mock is the implementation
  contract described below; the mock does not skip the variant bar, the floors or
  the Playwright proof.
- `npm run design:donors -- "<task>"` classifies the guide family (below) and
  scans local Codex and Claude plugin-cache skill metadata for an outside
  capability such as a map or chart. It ranks donors from name and description
  only, prefers `visualize`-style donors for maps, charts, comparisons and
  interactive artifacts, and never installs, copies or promotes one. Invoke a
  donor only when the current session exposes it, and rewrite its output into
  repo truth and `DESIGN.md`.
- Once Sawyer approves a design direction or mockup, that approved output
  becomes the implementation contract for the visual change. Codex should implement it
  closely, not reinterpret it, simplify it into a generic site pattern, or swap
  in a different art direction.
- Any necessary deviation from an approved direction or mockup must be named
  before or during implementation and limited to repo truth, `DESIGN.md`,
  accessibility, performance, responsive behavior, or source constraints.
- If a new pattern, visual direction, or design-system rule is needed, update `DESIGN.md` first.

## Guide Design Families

Guides share Seascape's design language, not one locked template. Pick the
family before concept work:

| Family | Visitor job | Flexible shape |
| --- | --- | --- |
| Comparison guide | Choose between two places | Verdict-led comparison axes, flexible photography, optional map or travel-time artifact |
| Field journal guide | Understand what a place or season feels like | Observation-led pacing, photography, local callouts |
| Planning guide | Finish a trip-planning task | Checklist, sequence, itinerary, timeline, or map |
| Destination overview guide | Orient to an area | Map-led browsing, varied photo rhythm, clear next paths |

Keep typography, palette, spacing, CTA, mobile, proof treatment and the booking
handoff consistent; let hero, photo placement, section order and the memorable
moment change with the guide's job.

## Required Execution Loop

1. Work on a task branch in a worktree, not root `main`.
2. Read `DESIGN.md` from `origin/main` before touching CSS, layout, templates,
   imagery, or any Seascape-branded surface outside the repo.
3. Prepare a concise packet: route or page family and business goal, audience
   and the job the page must do, current source truth and URLs or screenshots,
   the `DESIGN.md` constraints and patterns to keep, proof and copy
   boundaries, and responsive, accessibility, performance and implementation
   risks.
4. Choose by task, as `docs/agents/rules/design.md` sets out: the reader's job
   in each section picks the pattern from the catalog in
   `docs/design/component-patterns.md`, and the packet says why. Name what
   feels weak today. Exploration is not selection or permission to migrate
   other pages.
5. Render the variants with `.claude/skills/prototype/SKILL.md`: two or three
   genuinely different versions behind its picker, each anchored to a named
   reference site you inspected, kept outside publishable `src/`. Each must
   clear the variant bar in `docs/agents/rules/design.md` before Sawyer sees
   it. Recommend one. Report the skills and references actually read, not
   just those discovered.
6. Wait for Sawyer's pick when the change alters layout, hierarchy, art
   direction, or component treatment. Do not implement a materially different
   direction after approval.
7. If the approved direction changes the visual law, update `DESIGN.md` first,
   then re-run `npm run design:sync` and push so Claude Design follows the law.
8. Implement the pick closely in source, preferring existing components.
   Build motion with `animate`, several moving parts with `choreograph`, and
   touch-driven motion with `gestures`, all inside `DESIGN.md` motion limits.
   Preserve the approved hierarchy, spacing intent, imagery direction, CTA
   treatment, and interaction intent unless a named constraint requires
   adjustment.
9. Rebuild the branch output locally.
10. Try to break it: `break-ui` with worst-case content, `mobile-native` for
    the phone, and `review-animations` on any motion. Then run the repo-local
    `.agents/skills/design-review/SKILL.md` against the affected routes, or its
    diff-aware mode when the change scope is branch-specific.
11. Fix any high- or medium-impact rendered issues it finds before asking for
    human review.
12. If the change is being justified as `citation-ready` or `AI-search-ready`,
   pair the rendered review with `docs/process/ai-citation-audit-usage.md`.
   Screenshot proof alone is not enough for that claim.
13. Capture or retain fresh desktop and mobile proof artifacts for every changed
    route. If a full-page capture lies about a fixed or sticky element, also
    capture viewport-level screenshots that show the real behavior.
14. Verify the complete desktop and mobile guest journey through the existing
    tests and rendered review: accessibility, property facts, pricing disclosures,
    and booking handoffs. Run the relevant build and release checks for the lane.
15. Use `docs/process/before-user-review-checklist.md` before asking Sawyer to
    review.
16. Before the session ends, run `learn-taste` if Sawyer corrected the design.
    It proposes rules and writes only the ones he approves, preferring a check
    in code over a sentence in `DESIGN.md`.

## Upkeep

Outside feature work, Emil's upkeep skills audit what already ships:
`improve-animations` (bad motion), `find-animation-opportunities` (missing
motion) and `remove-animations` (too much motion). The first two are
read-only and file their plans as issues; the third only subtracts.

## Iconography Rule

- Live site iconography must use SVGs from source.
- Preferred source is `src/_includes/partials/ui-icon.njk`.
- If a needed icon is missing, add an approved SVG from the design system or Figma export to source. Do not use emoji on the live site.

## Review Standard

Before human review, the handoff must show:

- the exact route or routes to check
- fresh desktop and mobile screenshots or saved artifact paths
- any known screenshot artifact called out plainly
- what changed visually
- if AI-search or citation fit is part of the claim, whether that proof is
  visible route copy, a machine-readable surface, or analytics-later work
- what is still known-bad, if anything

If the rendered surface still needs the user to discover basic bugs, the review is not ready.

## Browser And Proof Defaults

- Use `docs/process/agent-evidence-routing.md` as the tool-choice router:
  Browser explains, Chrome diagnoses, DOM confirms structure, Playwright
  proves, web search updates current external truth, and Computer Use handles
  edge cases.
- Use the in-app Browser as the default live inspection surface for website
  visual review. Keep it in the background unless Sawyer asks to watch, inspect,
  or drive the page with you.
- Use DOM snapshots, Playwright locators, or the accessibility tree for
  structure: headings, visible text, links, buttons, forms, hidden state, and
  machine-readable page state.
- Use Chrome DevTools or the Chrome browser surface when the work depends on
  real Chrome state, console output, network requests, storage, extensions,
  authenticated sessions, or CSS/layout debugging that is easier to diagnose in
  DevTools.
- Use Computer Use only for OS-level or native-app flows, permission prompts,
  QR-code flows, or browser surfaces that Browser and Chrome cannot control.
- Use web search when the visual or content claim depends on live SERPs,
  competitors, current platform docs, pricing, laws, or other volatile external
  facts. Cite the source in the handoff when web search informs the decision.
- Do not use Browser or Chrome as a replacement for the deterministic visual
  gate. `npm run test:visual`, committed Playwright baselines, and the CI
  visual proof bundle remain the acceptance proof.
- Iterate with the in-app Browser while making visual changes. Before
  claiming the work done, run `npm run test:visual` (which includes the
  design-floor checks) and `npm run test:unit`.
- Treat screenshots as receipts, not chat clutter. Keep them in local artifacts,
  CI artifacts, or PR proof when needed; paste them into chat only when the
  visual call is subjective, surprising, or Sawyer asks to see the pixels.

## Visual Regression Failures

- A red visual regression gate is evidence, not a bypass target. Before changing any baseline or threshold, rebase or merge current `main`, inspect the CI artifact and local rendered screenshots, update only an approved failing baseline or route-specific tolerance, rerun local targeted visual verification and GitHub checks, and verify the live route or endpoint after deploy before calling it shipped.
