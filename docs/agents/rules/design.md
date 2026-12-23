---
paths:
  - "DESIGN.md"
  - "src/css/**"
  - "src/_includes/**"
  - "src/**/*.njk"
  - "src/**/*.html"
  - "src/assets/js/catalog.js"
  - "src/assets/js/conversion-tracking.js"
  - "src/assets/js/guide-contents.js"
  - "src/assets/js/guest-menu.js"
  - "src/assets/js/guest.js"
  - "src/assets/js/guest-signup.js"
  - "src/assets/js/home-deck.js"
  - "src/assets/js/home-scenes.js"
  - "src/assets/js/owner-heard-about.js"
  - "src/assets/js/photo-lightbox.js"
  - "src/assets/js/property-photo-tap.js"
  - "src/assets/js/property-booklet.js"
  - "src/assets/js/property-gallery.js"
  - "src/assets/js/property-reviews.js"
  - "src/assets/js/property-sheets.js"
  - "src/assets/js/property-trip-calendar.js"
  - "src/assets/js/property-phone-booking.js"
  - "src/assets/js/property-trip-picker.js"
  - "src/assets/js/property-topbar.js"
  - "src/assets/js/rainy-day.js"
  - "src/assets/js/stay-story.js"
  - "src/assets/js/stay-weekly.js"
  - "src/assets/js/trip-sheet.js"
  - "tests/visual/**"
---

# Design

Read this before UI, CSS, template or layout work. `AGENTS.md` points here.
Claude loads it when it reads a file matching `paths:` above, through the
`.claude/rules/design.md` symlink.

- For site design work, use the design craft skill your harness has: `emil-design` in Codex, `emil-design-eng` in Claude. If neither is available, name the gap; do not claim it was used.
- `DESIGN.md` is the visual law: read it before UI work and use only its
  colors, fonts, spacing, radius, shadows, and component styles in production.
  Isolated, explicitly labeled explorations may propose new geometry and motion
  under the component catalog; they do not change production defaults. Figma, Stitch,
  and other outside tools are donors; a new direction from any tool lands as a
  `DESIGN.md` change first. Claude Design is the approved mock surface only
  while synced by `npm run design:sync`.
- Any Seascape-branded surface, built in this repo or anywhere else (an
  artifact, a prototype, an email, a deck), takes colors only from
  `DESIGN.md` `system.colors` on `origin/main` (`system.sky` is for the drawn sky on the
  guide day look only). `system.legacy` holds pre-v4
  hexes still on unmigrated pages; never copy them into new work, and never
  pick colors by grepping hexes out of `DESIGN.md`. Run
  `npm run design:check -- <file>` on a new or restyled file before showing it.
- Meaningful visual work (mockups, page concepts, layout, type, color,
  imagery, CTA treatment, motion) follows Emil Kowalski's main flow
  (`.claude/skills/ask-emil/SKILL.md`): `prototype` for rendered variants,
  `animate`, `choreograph` or `gestures` to build motion, then `break-ui`,
  `mobile-native` and `review-animations` before calling it done, and
  `learn-taste` at the end of a session with design corrections. It ends with
  the `design-review` rendered QA loop. Visual changes also need
  `npm run test:visual` and fresh desktop and mobile screenshots;
  `docs/process/design-review-workflow.md` holds the full route.
- An approved mock or direction is the implementation contract: build it
  closely and name any deviation with its source, accessibility, performance,
  or responsive reason.
- Carve-out (Sawyer, 2026-12-02): for phone property pages and the phone home
  page, "copy Airbnb" is the spec (`DESIGN.md` -> Phone property pages). Do not
  ask for variants there; build the closest version and ask only for one phone
  check. Everywhere else the variants rule below still applies.
- Sawyer cannot steer design by describing it. For any visible design change,
  show two or three rendered variants (deploy-preview links or screenshots),
  each anchored to a named reference site you inspected, and ask
  only "which one" or "keep X, lose Y".
- When you open or update a design PR, or ask Sawyer to approve one, bring the
  before and after without being asked: one image per viewport (desktop and
  phone) with the live site beside the PR's deploy preview. Sawyer, 2026-11-08:
  "Need to quit having me go search for design changes bring me before and after".
  Bring a before-and-after recording of you using the page too (Sawyer,
  2026-12-15); `docs/process/before-user-review-checklist.md` section 6 says how.
- Choose by task. In assigned visual work, name the reader's job in each
  section you design (compare, narrow a set, read numbers, open detail, follow
  a photo sequence, act). Pick the pattern in the
  [component catalog](../../design/component-patterns.md) built for that job
  and say why it fits; the page's current pattern is one candidate among them.
  The catalog's statuses govern: a `reference` or `explored` pattern, or a new
  piece when none fits, enters as a labeled exploration. Render distinct
  alternatives and recommend one.
  Read the relevant Emil design, animation and mobile guidance; record what was
  actually used. A donor scan or installed skill is not evidence of invocation.
- For a new or materially changed guide component (including changes to the fields it displays),
  test difficult content in an isolated preview. Skip this step for routine copy edits.
  For a beach comparison, try the longest place name and a missing optional photo on a narrow phone.
  Use Emil’s `break-ui` guide for that check. Keep fixtures outside publishable
  `src/` and verify that the name, comparison and next action still work.
  In implementation, fix observed breaks before using `review-animations`
  on the final interaction. Skip the motion review for a static component.
  [Emil Kowalski’s component workflow](https://aiforui.dev/build-something-new)
- Keep UI lean: cut marketing filler and repeated labels; keep accessible
  names, essential instructions, errors, and required disclosures.
- Treat any edit to a shared header, footer or nav partial as an SEO change as
  well as a visual one: it redistributes internal links across every built
  page. Run `node --test scripts/enforcement/internal-link-floor.test.js`
  against a fresh build; a green visual gate is not proof a shell edit was
  safe — its per-route pixel tolerance absorbed an entire new footer column on
  2026-09-10 without a single diff.
- Treat a layout rebuild of a page that already gets search traffic (a guide,
  stay or owner page) as a search change too: before choosing its sections,
  read the page's Search Console queries and position through local OpenSEO
  (`docs/process/openseo.md` -> Read-Only Use) and keep a section that answers
  each query it earns clicks for.
- The bar each variant must clear before Sawyer sees it: a clear idea of what the
  page is for, before spacing details; no generic card grids, same-weight sections,
  badge clutter or anything `DESIGN.md` retires; hover, focus, pressed, empty,
  loading and error states plus the reduced-motion path checked on the rendered
  page; no new script or heavy asset past `npm run perf:budget`; reader copy that
  names no software or vendor. A variant shown only as prose is not ready.
- Claude: of Emil's sixteen skills only `emil-design-eng` and `mobile-native`
  load on their own. For the other fourteen, open
  `.claude/skills/ask-emil/SKILL.md`, which maps them by task, then read the
  `SKILL.md` in the folder it names. Codex reads the same files directly.
- Claude: when you delegate UI or visual work, run that subagent with
  `model: "sonnet"`. Whether to delegate is your call.
- For visitor-facing work, apply
  [Audience, benefit and next step](../../process/content-quality-gate.md#audience-benefit-and-next-step).
