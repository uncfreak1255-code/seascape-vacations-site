---
paths:
  - "src/**/*.njk"
  - "src/**/*.html"
  - "src/llms.txt"
  - "src/_data/seoPages.json"
  - "src/_data/guideStayHere.json"
  - "src/_data/guidePlaces.json"
  - "src/_data/properties-fallback.json"
  - "src/_data/propertyLocations.js"
  - "src/_data/site.json"
  - "src/_data/stayFacts.js"
  - "src/_data/stayStories.json"
  - "src/_data/staysPages.js"
  - "src/_data/ownerOperatorProofAssets.json"
  - "src/_data/ownerProofAssets.json"
  - "src/assets/js/catalog-trip-text.js"
  - "src/assets/js/catalog.js"
  - "src/assets/js/guest.js"
  - "src/assets/js/guest-menu.js"
  - "src/assets/js/home-deck.js"
  - "src/assets/js/home-scenes.js"
  - "src/assets/js/property-booklet.js"
  - "src/assets/js/property-reviews.js"
  - "src/assets/js/property-sheets.js"
  - "src/assets/js/property-trip-calendar.js"
  - "src/assets/js/property-phone-booking.js"
  - "src/assets/js/property-trip-picker.js"
  - "src/assets/js/property-topbar.js"
  - "src/assets/js/stay-story.js"
  - "src/assets/js/stay-weekly.js"
  - "src/assets/js/trip-sheet.js"
  - "docs/briefs/**"
---

# Content Gate

Read this before changing public copy in `src/`. `AGENTS.md` points here.
Claude loads it when it reads a file matching `paths:` above, through the
`.claude/rules/content-gate.md` symlink.

Read `CONTENT.md` first. It sets the voice, page patterns, trust-line rules and
the pre-publish checklist. `docs/style/` stays the source for banned patterns and
approved examples. If they disagree, the stricter rule wins.

The named data files and scripts hold or generate reader copy. Use this rule
for edits elsewhere that change the copy visitors see.

## Every guide starts with search research

Sawyer, 2026-12-29: "anytime a guide is worked on I want to ensure everything is
strategized seo seo use openseo tooling when needed without me being the expert
or telling agents to". Do this on every guide without being asked, redesigns
included, and never ask him which keywords to use:

1. Read the guide's Search Console queries and positions, its page-ledger row
   and saved OpenSEO reports. These are free.
2. If they do not show what people search, what they ask and who ranks now, run
   a lookup within the cost boundary in `docs/process/openseo.md` and save it as
   a report. Where that boundary says ask first, ask Sawyer to approve the cost
   and say what the free evidence cannot answer.
3. Decide which searches the guide should win, which questions it must answer
   and which sections must stay, before choosing copy or layout.
4. Record it in the brief's Gate 0 `OpenSEO evidence` row. A small factual,
   safety or typo fix writes `skipped:` and the reason instead. A rewrite or
   redesign never skips, and a reviewer treats a skip on one as a blocker.

The release check fails a guide change whose text changed and whose brief lacks
that row. It cannot see a layout-only change, so follow the steps there too.

## Before drafting

For new guides, substantive rewrites, and search-presentation changes, read
`docs/process/openseo.md` before drafting. Confirm the local Seascape project
and read relevant saved evidence through its tools. In the active brief, name
the report/run or query, observation date, target page and decision it informs.
A skill read or report title alone is not research execution. If evidence is
missing or stale, state the gap and follow the existing research cost boundary;
do not invent a keyword rationale.

For substantial drafting or sentence-level rewriting, apply Compound Writing's
`cw-draft` or `cw-line-edit`, including its referenced context and source checks.
Use the installed skill when available. If unavailable, report that capability
gap explicitly; native prose editing is not Compound execution. Keep the Site's
active brief, property truth and voice sources authoritative, and retain the
independent voice review. Small factual corrections, typo fixes and layout-only
work need only their existing focused route; record a skip reason when reporting
research or writing-skill use.

For any PR that changes public copy in `src/`, read in order:
`docs/status/current-state.md`, the active brief in `docs/briefs/`,
`docs/process/content-quality-gate.md`, the page-family file in
`docs/portfolio/`, `docs/style/voice.md`, `docs/style/banned-patterns.md`,
`docs/style/approved-examples.md`, then the source file. Then:

- run the visible-copy lane in order: **Draft the copy** for the draft, **Remove internal wording** to strip internal/process wording, then **Check voice and specificity** for the final pass on reader copy
- keep reader copy, proof copy, and agent copy separate
- pass `npm run lint:content` or the full `npm run verify:release` before push,
  PR, or merge; both run the same content checks against fresh rendered output
- when a required source is stale, refresh the affected evidence before scaling
  a measured batch or making an impact claim
- an ordinary copy edit needs no live-smoke change: the daily check compares
  each live page with its own build. `scripts/recovery/assert-live-smoke.js`
  holds only approved facts, retired claims and required controls, and
  `npm test` runs those rules on the built pages. Change a rule only when the
  approved fact changes
- `npm run check:brief -- <brief.md>` lists every content-gate and Gate 0
  problem at once, without a build
