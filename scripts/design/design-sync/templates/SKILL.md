---
name: seascape-vacations-design
description: Seascape Vacations design system, synced from the seascape-vacations-site repo. v4 is the only current system. Use it for every new Seascape surface, whether a site page, a mock, an email, a slide deck or a one-pager.
user-invocable: true
---

Read `waterline/DESIGN.md` first. It is a verbatim copy of the repo's `DESIGN.md`, the visual source of truth, and it wins over anything else in this project. Then read `README.md` here for the folder map and the content rules.

Last synced {{SYNC_DATE}} from `seascape-vacations-site` commit `{{COMMIT}}` by `scripts/design/design-sync/build.js`. If a card here disagrees with the live site, the repo is right and the sync is stale; say so rather than inventing a bridge.

## Quick contract (v4)

Own the creative direction. In labeled nonpublic explorations, vary the
composition, typography, shapes and interactions under `waterline/idea-first.md`.
The defaults below govern approved builds. Preserve safeguards in every version.

- **Idea first** for a new page, redesign, guide, owner form, email or deck: follow `waterline/idea-first.md` before choosing layout or components.
- **Color** white `#FFFFFF` canvas, light gray `#F5F5F5` panels, near-black `#1B1B1B` text and primary buttons, muted `#5F6368`, dividers `#E4E4E4`, control borders `#8A9396`, blue `#1F6AE0` links, blue `#2B7FFF` for stars, icons and focus only.
- **Type** Plus Jakarta Sans everywhere; headings 600, tight tracking, one color, no italics. Instrument Serif is for the wordmark and at most one short headline per page (Regular, one color, no italics). Nothing renders below 12px.
- **Shape** buttons 4px, controls 8px, cards 12px, features 16px, pills for search and filters. Component specs in `waterline/v4-components.md` take precedence.
- **Buttons** one primary per view: near-black with white text. Min-height 48px, 44px floor on mobile. No shine, gradient or gold.
- **Guides** follow `waterline/guides.md`. Treat `waterline/guide-day-look.md` as one example.
- **Photography is evidence.** Only a real photograph of the named home may illustrate it. Never generate, retouch or substitute a room. Use the live photo URLs the cards use.
- **Motion** follows `waterline/pattern-motion.md`. Production motion is browser-native, never required, never auto-rotating. No popups in the guest journey; a sticky bar never covers the form.
- **Floors F1 to F6** (min 12px text, 44px hit boxes at 393px, no horizontal scroll at 360/375/393, hero contrast, one shell, link distribution) are enforced by tests. A mock that breaks one is not approvable.

## Do not add files to this project

It is generated. To save an idea for later, follow "Adding an idea" in `README.md`. Anything written here by hand (a `components/*.jsx`, an extra card, a mock saved into `live-mockup/`) is deleted by the next sync. Build mocks as their own design project that attaches this system, then hand the approved mock to the repo. The HTML cards in `preview/` are the validation surface; no compiled component bundle is needed.

## What is current and what is history

- **Current**: `waterline/`, `styles.css`, and every card in `preview/`. The component cards are the site's real built markup with the real CSS, so when reusing these components match their class names (`g-header`, `g-button btn-brand`, `g-trip-form`, `g-postcard`, `catalog-card`, `g-booking`) when the output is meant to go back into the site.
- **Nothing else is a source.** The April to June 2026 layers (teal, gold, Playfair) were removed on 2026-09-16, and the September cream, citron and clay look was replaced by v4 in December 2026. If an `assets/` or `uploads/` screenshot shows the old site, it is reference for what changed, not a direction. Do not reintroduce the retired palette, and do not blend it with v4.

## Voice

Unchanged by the redesign. Warm, specific local expert; "we" for Seascape, "you" for the reader; sentence case; named places, minutes and real numbers over adjectives; no "nestled", "hidden gem", "curated" or emoji. Start public copy with `waterline/CONTENT.md`. Full rules in `waterline/writing-style-guide.md` and the content section of `README.md`.

## How work flows back to the site

A mock or design Sawyer approves here becomes the implementation contract. It is implemented in `seascape-vacations-site` on a `codex/<task>` branch under the repo's design review workflow (`waterline/design-review-workflow.md`), proven with Playwright at 393px and desktop, and any deviation is named before it ships. If a new pattern or rule is needed, `DESIGN.md` in the repo changes first and this project is re-synced.
