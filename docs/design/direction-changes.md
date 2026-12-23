# Revising the Seascape design direction

`DESIGN.md` records deliberate current choices; it is not proof that a choice is good. Authorized product/design work may revise it after examining a rendered alternative, the guest task, truth, accessibility and performance. A specific model, external design app, color, font, button shape, or template is not an approval authority.

Follow the Emil workflow in `docs/process/design-review-workflow.md` and use the browser and Playwright for proof. The fresh judge in [Idea first](idea-first.md) is the only added review; do not add another. For material changes capture the actual desktop/mobile route, important interactive states, and real photos. Label mocked availability or pricing. Inspect images and page identity before updating any baseline.

## Design history only

Use the root `DESIGN.md` and [v4 components](v4-components.md) for current work. The following records explain earlier choices. Their fonts, colors, rollout plans and approval holds describe those dates.

### September layout studies
The September 4 Open House draft preserved useful guest behavior but was visually too restrained. On September 5, two new real-photo slices were rendered on desktop and mobile: cinematic Waterline and Spatial Atlas. Waterline won for photographic presence and a clear active home; the atlas won for personality but obscured adjacent cards on a narrow screen. The chosen direction combines Waterline's opening with a readable, responsive postcard collection. The prior draft remains in Git and the before/after proof; its existence is not a reason to keep weak composition.

### v4 (2026-11-27)
Sawyer approved the v4 token pass on 27 November 2026: white canvas, Inter body, and `#173D42` as the single action color. On 28 November 2026 at 6:57 AM ET he picked ALL-SANS: Inter 600 for headings and the hero (tight tracking, one color, no italics). Instrument Serif remains only on the wordmark. Airbnb is the default pattern. On 3 December 2026 he retired the desktop property booklet as the default hero in favor of the Airbnb mosaic + sticky booking card on desktop; phone property pages use the photo-first listing and sticky dates/availability bar. The later #1152/#1160 layout details supersede #1148's mid-page phone booking card. Visual baselines change at each step and refresh on a Mac-only workflow.

### v4 Air palette (2026-12-02)
Sawyer picked the Air palette on 2 December 2026 and called cream, dark navy and dark teal-green the reason designs looked poor. The accent `#173D42`, cream `#F6F3EB` and tinted `#F0F3EE` are retired everywhere, and design-lint rejects them in new code. Tokens: white base, `#F5F5F5` flat panels, ink `#1B1B1B` text and primary button, muted `#5F6368`, divider `#E4E4E4`, control border `#8A9396` (3.14:1 on white), link `#1F6AE0` (5.0:1), blue `#2B7FFF` for stars, icons and focus only (3.76:1, never text). Inputs and buttons use 8px corners. Plus Jakarta Sans replaces Inter sitewide (Sawyer approved 2026-12-03; self-hosted variable latin woff2, weights 400–800, headings 600). Guide stylesheets that still carry cream or teal keep their baseline entries and move with the guide conversion.

Note (2026-12-03): the 27-28 November paragraph above is history. `#173D42` is retired and the lint rejects it. Phone property and home pages follow the Airbnb app look (`DESIGN.md` -> Phone property pages). Stay-weekly, stay-story and some guide styles still use teal until their migration PR.

### From the November prototypes to the current layouts

The [manual hero study](homepage-controls.md) and [focused deck](home-focused-deck.md) explored how to feature one home without losing the collection. The desktop grid replaced the focused deck. The phone homepage moved from a token-only pass (#1104) to the stacked photo list (#1146). The desktop hero kept manual arrows and dots (#1158).

The v3 review found oversized headings, competing colors and inconsistent spacing. The v4 migration covered shared tokens, the shell and homepage, then property pages. Owner forms and guides have their own route specifications. On December 3, Plus Jakarta Sans replaced Inter (#1154). The wordmark kept Instrument Serif. The phone listing evolved through #1148, #1152 and #1160, followed by the trip picker in #1269.

### Guide day look (2026-12-23)

Sawyer rejected a plain white restyle of the older guides (#1321) as "very blah and dull and basic feel". From new rendered versions of the Bradenton things-to-do guide he picked "Pick your day", a drawn sky with two questions. He preferred it to a version made with the Impeccable design skill, which was not adopted. The current rule is the [guide day look](guide-day-look.md).

### Idea first (2026-12-23)

Three idea-led versions of the best-time-to-visit guide, headlines included, landed with Sawyer where restyles had not. He made [Idea first](idea-first.md) the step before layout or component choice. Airbnb went from the default for every component to the default for booking and basic controls. The logo font, limited to the wordmark since November 28, may now also set one short headline per page.
