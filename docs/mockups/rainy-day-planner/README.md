# Rainy day planner: guide design bar

**Status: nonpublic prototype. Nothing in this folder is published or linked from the site.**

Sawyer liked this design on 2026-12-13. He decided not to publish it now and to treat it as
**the design bar for activity and planning guides**, available to reuse when a guide redesign is
justified. The live guide `/guides/rainy-day-activities-bradenton-sarasota/` keeps the approved
Rainy Day C (`docs/design/activity-guides.md`) until its measurement ends (verdict 2026-12-28,
follow-up 2027-02-22, `docs/status/page-ledger.json`).

The source of record is also a private Claude artifact, "Seascape rainy day planner"
(https://claude.ai/artifact/Q5VEm2cMXzJmJv9wNx2RBn, version `1797188200-c9b8`). `index.html` here
is a byte-identical copy of that version, so the design survives if the artifact does not.

## Look at it

    cd docs/mockups/rainy-day-planner && python3 -m http.server 8766

Then open http://localhost:8766/. `homes/` holds the eight home photos the page uses. `proof/`
holds phone (375) and desktop (1280) screenshots of the top of the page and the full page.

## What makes it the bar

- **One first screen does the job.** A drawn sky hero holds the H1 and a single card with three
  segmented questions (how long the rain lasts, where you are staying, who is with you), and the
  answer ("Start with …") sits right under it. On a phone it all fits above the fold.
- **The choice changes the mood.** The sky, rain density and text colour follow the rain
  length: a light sky for a shower, a dark one for all day. Reduced motion paints it still.
- **The plan is written to the reader.** A sentence heading ("A rainy afternoon in Bradenton with
  young kids.") then one lead pick and two lighter "also a good fit" rows.
- **A map a guest can read.** A sketch map at area level beside the cards on desktop. Every
  Seascape home and every plan stop is named in all 27 choice combinations, at phone and desktop
  width, with collision-checked labels and leader lines, I-75, bridges, water labels and a legend.
  Home markers show the area, never the address.
- **The homes row carries the trip.** Dates and guests sit with a full-width photo rail; a phone
  bar ("Stay here · Sleeps 10 / Check dates") appears only once the rail is in view.
- **Craft details.** One tab stop per radiogroup, a dedicated `aria-live` region, focus
  restoration after redraws, 44px targets, hover only on `(hover:hover) and (pointer:fine)`,
  motion within Emil Kowalski's limits and `DESIGN.md`.

## Before it can go on the site

This is a prototype, not a page. A real guide built from it must still:

- keep title, meta, canonical, indexing, FAQ schema, tracking events and placement identities,
  related-stay links and the shared shell (`docs/design/activity-guides.md`);
- render every suggestion and the comparison without JavaScript (the prototype builds its cards in
  script);
- take home facts from `src/_data/properties.js` and pass the content gate;
- resolve the `DESIGN.md` conflicts below through `docs/process/design-review-workflow.md`;
- respect the measurement freezes in `docs/status/next-batch.md`.

## Known `DESIGN.md` conflicts

Since December 26, 2026, [Guides](../../design/guides.md) allows the serif headline or answer, the
`system.sky` backdrop, a 36px phone H1 and the drawn area map. The remaining conflicts are the
sky gradients that are not in `system.sky` and the map's label type.

- Headings and labels use Instrument Serif and Plus Jakarta Sans, not the v4 all-sans Inter stack.
- The sky gradients are off-token colours.
- The phone H1 is 38px, not 44px, so the questions and answer fit on one screen.
- The hero is drawn, not a real photograph.
- Map water labels are sans, not serif italic; map area names stay uppercase.

## History

Built 2026-12-13 in a Claude session: the original prototype, eight bug fixes and motion fixes,
Sarasota map framing, a guest map upgrade after Sawyer's comment "think as if a guest was reading
this", then a full design pass by a fresh agent. Verified at 375 and 1280: 0 console errors, 0
horizontal overflow, all eight homes and three plan stops named in all 27 combinations.
