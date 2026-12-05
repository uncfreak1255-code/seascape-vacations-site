# How the Waterline direction changes

Moved out of `DESIGN.md` in October 2026 to keep it under the file-size cap.
`DESIGN.md` stays the visual law; this file covers how it may be revised and why
the current direction was chosen.

## Revising the direction
`DESIGN.md` records deliberate current choices; it is not proof that a choice is good. Authorized product/design work may revise it after examining a rendered alternative, the guest task, truth, accessibility and performance. A specific model, external design app, color, font, button shape, or template is not an approval authority.

Use the existing design specialist/critic for useful challenges and the existing browser/Playwright workflow for proof. Do not add a new review layer. For material changes capture the actual desktop/mobile route, important interactive states, and real photos. Label mocked availability or pricing. Inspect images and page identity before updating any baseline.

## Direction decision
The September 4 Open House draft preserved useful guest behavior but was visually too restrained. On September 5, two new real-photo slices were rendered on desktop and mobile: cinematic Waterline and Spatial Atlas. Waterline won for photographic presence and a clear active home; the atlas won for personality but obscured adjacent cards on a narrow screen. The chosen direction combines Waterline's opening with a readable, responsive postcard collection. The prior draft remains in Git and the before/after proof; its existence is not a reason to keep weak composition.

## v4 (2026-11-27)
Sawyer approved the v4 token pass on 27 November 2026: white canvas, Inter body, and `#173D42` as the single action color. On 28 November 2026 at 6:57 AM ET he picked ALL-SANS: Inter 600 for headings and the hero (tight tracking, one color, no italics). Instrument Serif remains only on the wordmark. Airbnb is the default pattern. On 3 December 2026 he retired the desktop property booklet as the default hero in favor of the Airbnb mosaic + sticky booking card on desktop; phone property pages use the photo-first listing and sticky dates/availability bar. The later #1152/#1160 layout details supersede #1148's mid-page phone booking card. Visual baselines change at each step and refresh on a Mac-only workflow.

## v4 Air palette (2026-12-02)
Sawyer picked the Air palette on 2 December 2026 and called cream, dark navy and dark teal-green the reason designs looked poor. The accent `#173D42`, cream `#F6F3EB` and tinted `#F0F3EE` are retired everywhere, and design-lint rejects them in new code. Tokens: white base, `#F5F5F5` flat panels, ink `#1B1B1B` text and primary button, muted `#5F6368`, divider `#E4E4E4`, control border `#8A9396` (3.14:1 on white), link `#1F6AE0` (5.0:1), blue `#2B7FFF` for stars, icons and focus only (3.76:1, never text). Inputs and buttons use 8px corners. Plus Jakarta Sans replaces Inter sitewide (Sawyer approved 2026-12-03; self-hosted variable latin woff2, weights 400–800, headings 600). Guide stylesheets that still carry cream or teal keep their baseline entries and move with the guide conversion.

Note (2026-12-03): the 27-28 November paragraph above is history. `#173D42` is retired and the lint rejects it. Phone property and home pages follow the Airbnb app look (`DESIGN.md` -> Phone property pages). Stay-weekly, stay-story and some guide styles still use teal until their migration PR.
