# Seascape planning guides

A planning guide finishes one trip-planning task: when to come, how to get there, what a week costs. A guide in this family converts to the frame below one guide at a time; a converted guide carries `planning-guide` on its `body` and renders its body with the approved route styles. Use v4 tokens for new work. The design launcher's `planning` family (`scripts/design/design-donor-router.js`) names the candidates; each conversion names its guide and is its own approval from Sawyer. Sawyer approved the direction on October 2, 2026 from desktop and phone boards of the weather guide. The build contract for each conversion is a mock built in the synced Claude Design project.

- **Frame, same words.** This frame sets order and content; its look is [the current look](#the-current-look) below, never the old sheet. It is for moving a guide to v4 as it is; a redesign starts with [Idea first](idea-first.md) and uses only the parts its idea needs. Conversion keeps the title, description, headings, answer, table figures, sources and links identical; prove it with a text diff against the page it replaces.
- **Opening.** Label and Plus Jakarta Sans title on the left, the quick answer as a lede on the right, stacked on a phone. Rules separate the parts; the legacy banner, pill badge and boxed answer are retired on a converted guide.
- **One image style per page.** A moved long-read guide opens with type, like the other planning guides. It may keep one editorial illustration beside the content it explains; it does not pair a photograph with an illustration. Sawyer chose this on November 14, 2026 after seeing the family guide's photograph above its painted packing illustration; scope lives in `docs/briefs/2026-11-old-design-guide-moves.md`.
- **Instrument.** One figure directly under the answer, specific to the guide's subject and drawn from data the guide already publishes (weather: a twelve-month strip of normal highs, lows and rain days). It is static markup generated at build time, carries a text label, and the full table stays on the page as its data source. Use ink for primary marks and label cautionary readings such as rain and storm season directly. The instrument is a data figure, separate from the editorial illustrations below; a guide's existing illustrations and photographs stay as they are through a conversion. A guide with no dataset of its own uses the steps alone.
- **Steps.** On desktop an "In this guide" rail lists the sections and stays in view. No 01, 02, 03 numerals; guides still on the old look keep theirs until they move.
- **Tables.** Every column is visible at 360, 375 and 393px wide, so a converted guide has no swipe hint.
- **Your dates.** When the site's trip memory holds dates, the instrument marks those months with a distinct v4 surface and an ink "Your dates" label. It is a progressive enhancement reading only the stored arrive and depart dates; the figure is complete without it, and the mark states the guest's dates only, never an opening or a quote.
- **Booking box and close.** The guide booking box keeps its position, content and tracking through a conversion. On a guide with the current look it is a soft gray panel with ink buttons and the email form on a white card, styled by `guide-v4.css`. The older restyle (October 24, 2026) stays only on guides that have not moved. The closing band is solid ink with the paper button and ink text guides already use there (10.62:1 against the band, so it needs no hairline).
- **Floors.** A converted guide is held to F1, F2 and F3 across the whole page; see the scope note under Floors.
- **Measurement.** A guide inside an open readback window converts after that window is read.

## The current look

A guide on `layouts/guide-planning.njk` sets `guideLook: v4`. The page then loads
`src/css/guide-v4.css` in place of `planning-guide.css`, the old fonts, and the old styles of the
booking box and email popup. The beaches guide is the first. A guide without the switch still
wears the old look; [the whole page moves](guides.md#the-whole-page-moves) says when it must change.

- White page, Plus Jakarta Sans, ink text, `system.colors` only. Headings 600; section titles 28px
  on a phone, 36px on desktop.
- A named list (`<li><strong>Name:</strong> text`) reads as rows, the name in its own column on desktop.
- The section a reader must not skim past takes `pg-panel`, a soft gray panel. One per page.

## Two guide looks

A third, the [guide day look](guide-day-look.md), is for guides that help a reader choose what to do.

Sawyer chose these on November 22, 2026 from still pictures of the beaches guide ("I like the map", then "Yes to both", agent-issues #90 and #91). On November 23, 2026 he approved building the first one on the beaches guide, to be shown to him before it merges (agent-issues #92). Spec: site issue #1043. Picture: PR #1042. Each guide's conversion is still its own approval. The weather, best time to visit, Anna Maria vs Siesta Key and shelling guides finished measurement on 2026-12-21 with `keep-no-lift`; the standing guide title/meta freeze still applies unless rank drops more than 2 places.

**Place look (map with toggle).** For a guide whose main sections are each one place a reader could find on a map, each opening with labelled fact lines. No guide uses it since the beaches guide moved to Photo day. It uses three catalog pieces, defined once in [the component catalog](component-patterns.md): Island locator, Fact strip and Disclosure. Four written exceptions to the frame above:

1. *Map under the answer.* The `islandMap` key map is this guide's Instrument: one static, labelled figure under the quick answer (from 1050px it sits beside the title and answer, the study's view a). It is drawn from OpenStreetMap data and carries its credit.
2. *Comparison moved up.* The guide's comparison table sits under the map as the chooser and drops its section numeral; the rail lists it first, unnumbered.
3. *Folded paragraphs.* In each place section, everything after the fact lines sits inside one Disclosure row labelled for the place type ("More about this beach"). The heading and the fact lines stay outside it. The quick answer, every heading, the topic sections, the FAQ and the comparison stay open.
4. *Photograph with the island on it.* Each place section takes `pg-place` and opens with a Fact strip panel: the place's licensed photograph (`pg-photo`) with the `islandInset` pinned to its corner, beside the fact lines. A place with no licensed photograph shows the island alone, larger, on gray.

The map, insets and folded text are in the built HTML, and no script moves content. No pattern motion ships beyond the press and hover feedback each piece already has: the markers' explored entrance and the row's explored opening stay unbuilt until Sawyer selects them from a working preview ([pattern motion](pattern-motion.md)).

**Photo day.** The beaches guide leaves the place look for the [Photo day](component-patterns.md): it opens on a drawn sky that follows the sun, names each beach once and draws one small map lower down. On December 29, 2026 Sawyer found a map everywhere on the earlier version, so do not open a guide on a map and then repeat it in each section.

**Fact-strip look.** For a guide not about places: each section opens with its labelled facts as a `factStrip`, and the rest of the section sits behind the same Disclosure row. No map. No guide qualifies without a copy change today, so the first one comes back as a picture and a brief (site issue #1047).
