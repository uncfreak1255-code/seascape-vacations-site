# Guides: creative direction and production safeguards

`DESIGN.md` points here. This file has the same authority as `DESIGN.md`.

## Why this file exists

Booking pages copy Airbnb. A guide is different. A worried person reads it once to make
one decision: when to come, what to do when it rains, which beach. In December 2026
Sawyer rejected a plain white restyle of the guides as "very blah and dull and basic"
(#1321) and chose idea-led designs instead: the [rainy day planner](../mockups/rainy-day-planner/README.md)
as the design bar (December 13), the [guide day look](guide-day-look.md) (December 23),
and [Cross off what you cannot stand](explored-concepts.md) from the fresh judge (86 of 100).
Use these as examples of solving a travel decision. The next guide may need
a different visual world, structure or interaction. Explore it under
[Idea first](idea-first.md) and [pattern motion](pattern-motion.md).

## Search comes first

Before choosing an idea or a layout, follow "Every guide starts with search
research" in [the content gate](../agents/rules/content-gate.md). A redesign
keeps every section that answers a search the page already earns.

## Where it applies

- A guide page built or redesigned through [Idea first](idea-first.md): planning, activity,
  comparison and area guides.
- Not the shared header and footer, not the booking controls inside a guide (dates, guests,
  "Check dates": [v4 components](v4-components.md), Airbnb pattern), and not the homes rail
  cards (v4 components).
- A guide moved to v4 as it is, with no redesign, keeps the section order in [planning guides](planning-guides.md)
  and wears [the current look](planning-guides.md#the-current-look).

## The whole page moves

Sawyer, December 29, 2026, on the beaches guide, whose new map opened a page still in cream, clay
and Poppins: "my old legacy design system keeps getting incorporated". So:

- When any part of a guide's design changes, the whole page moves to the current look in the same
  PR: sections, tables, booking box, popup and every sheet the page links. A new opening on an
  old page is not a finished redesign.
- Before starting, open the live page and look at all of it. Cream, clay, teal, gold, Poppins,
  Playfair, uppercase spaced labels or big 01/02/03 numerals mean it is on the old look.
- Never copy a style from another guide; most still wear the old look. Take it from `DESIGN.md`
  `system` and `src/css/guide-v4.css`.
- A wording, link, title or fact fix does not trigger this.
- `scripts/enforcement/guide-redesign.test.js` fails a branch that adds design to a guide (a
  switch, class, style, sheet or partial) while the built page still ships a retired color or font.

## Approved production options

These are reusable options. Choose, combine or omit them to suit the reader.
The conditions on each apply when using it. A departure can be prototyped
before requesting a production exception. The safeguards below always apply.

1. **A drawn backdrop.** A sky, weather, water or time of day behind the opening. Colors come
   from `system.sky` in `DESIGN.md`. It depicts no place and no home, so it is not a
   photograph of anything and is hidden from assistive technology. It may change when the
   reader makes a choice. It never appears on a button, link, card, panel or text, and never
   as the page background below the opening. Check the file with
   `npm run design:check -- --guide <file>`, which allows `system.sky` on a guide.
2. **Display type.** Plus Jakarta Sans 600 to 800, tight tracking, one color. Instrument Serif
   Regular for the headline or the quick answer, one of the two, one color, no italics. On a
   phone the H1 may go down to 36px when that keeps the questions and the answer on the first
   screen. Floor F1 holds.
3. **Interactive planning.** Use the controls that help someone decide.
   They can work together, for example a route and a linked itinerary.
   Keep every idea, heading, fact, link and source readable in the built HTML
   without JavaScript. Interactions must use the same verified content.
   Use real buttons with `aria-pressed` for toggles or native inputs, visible
   group labels, visible focus, keyboard support and 44px targets. Announce
   results. Explain an empty result and offer a reset. Apply the [guide figures](guide-figures.md)
   checks to charts of published data.
4. **Shape.** Corners up to 24px on the question card and panels, 20px on result cards, pills for
   choices. One shadow from `system.shadow`. Primary buttons keep the v4 button.
5. **Motion.** Coordinate useful feedback and transitions with `system.motion`.
   Follow [pattern motion](pattern-motion.md) for exploration and production
   approval. Standard guide motion uses opacity and transform in response
   to the reader. Reduced motion swaps at once. Results never wait.
6. **A plan written to the reader.** A sentence heading ("A rainy afternoon in Bradenton with
   young kids.") then one lead pick and lighter "also a good fit" rows. The visible headline
   may change; the search title, description, facts, sources and links stay the same
   (Idea first, step 8).
7. **A drawn area map.** Allowed when every Seascape home and every stop is named at 375 and
   1280, home markers show the area and never the address, labels do not collide, and map data
   carries its credit. A card for a named place uses a real, sourced photograph of that place or
   no picture. A home always uses its own photographs.

## What does not change

- **Same words.** Title, meta, canonical, indexing, FAQ schema, tracking events and placement
  identities, related-stay links and the shared shell stay as they are. Prove it with a text
  comparison against the page it replaces.
- **Truth.** Home facts come from `src/_data/properties.js`. Copy passes the content gate
  (`CONTENT.md`). No invented score, price, rating or availability.
- **Color.** Every text, control, link, card and panel uses `system.colors`. `system.legacy`
  never. `system.sky` only as item 1 says.
- **Floors.** F1, F2 and F3 hold across the whole page. White text on a backdrop measures 4.5:1,
  or 3:1 at 24px and larger, on rendered pixels in every backdrop state at 375 and 1280.
- **Weight.** No new framework or paid tool. `npm run perf:budget` passes.
- **Photography is evidence.** `DESIGN.md` rules apply unchanged.
- **Measurement.** The page ledger freezes and the guide title/meta freeze in
  `docs/status/next-batch.md` still decide when a guide may change. Owner acquisition pages
  come before guides in the queue.

## The whole page moves

When adding a new guide or changing a guide’s design, check the whole built page,
including inherited stylesheets. Do not layer a new idea over retired colors or
Poppins or Playfair. Choose the composition freely within the production safeguards.
A title, link or wording fix alone does not trigger a redesign. The
`guide-redesign.test.js` check catches additions to guide source and rechecks
`guideLook: v4` pages. Review shared layout and CSS changes on affected routes too.

## How a guide ships

1. [Idea first](idea-first.md), steps 1 to 9. Render the strongest ideas for the decision.
2. The fresh judge (step 10) ranks the versions beside the current page. The current page can win.
3. The winner goes up as a ready PR under the standing design authority in `AGENTS.md`: no
   preview approval, Sawyer merges. The PR carries the before-and-after pictures, the recording,
   one sentence on why it won, the frozen baseline and the page-ledger row with its
   keep-or-revert date.
4. The judge's pick is the implementation contract. It also selects every catalog piece the
   picture shows within these production limits for that guide only. New motion beyond
   those limits still needs [pattern motion](pattern-motion.md) approval.
   Record each new piece in [component patterns](component-patterns.md) as `implemented`
   when the guide merges.
5. Build it closely. Name any deviation with its reason: truth, accessibility, performance,
   responsive behavior or a rule in this file.
6. `docs/process/design-review-workflow.md` for the rendered QA, `npm run test:visual`, and the
   content gate.

## The bar

Before a version ships, it clears all of these:

- The first phone screen gives a true, useful answer before any field, button or claim about us.
- A stranger, shown the first screen for five seconds, can say what the page is for and what
  they would do next, and remembers the idea, not a color or an effect.
- A competitor could not use it by swapping the logo.
- Hover, focus, pressed, empty and no-match states, and the reduced-motion and no-JavaScript
  paths, checked on the rendered page.
- No generic card grid, no same-weight sections, no badge clutter, nothing `DESIGN.md` retires.
