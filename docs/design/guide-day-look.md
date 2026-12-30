# Guide day look: "Pick your day"

Sawyer selected this look on December 23, 2026 from rendered desktop and phone versions of
the Bradenton things-to-do guide. [The mock](../mockups/guide-day-look/README.md) is the reference
when implementing this treatment. Other guide concepts may differ. No page uses it yet. Follow [Idea first](idea-first.md) for each guide. The fresh judge compares versions. Send the winner to Sawyer as a ready PR with before-and-after pictures and a recording for him to merge.

## When to use it

For a guide whose reader is choosing what to do and whose answer changes with the kind of day:
time of day, weather, cost or who is coming. A guide about one place, a date, a route or a
price keeps the looks in [planning guides](planning-guides.md). The rainy-day guide keeps its
approved design until its measurement ends.

## What the reader sees

1. **A drawn sky.** The page opens on a full-width sky with a sun or moon and two bands of sea.
   The white title and one short intro sit on it.
2. **Two questions.** A white card overlaps the bottom of the sky: "What kind of day is it?"
   (Daytime, Sunset, After dark, Rainy) and "Show me" (Everything, Free, Family). A guide may
   change the wording and choices to fit its subject; it keeps two questions at most.
3. **The answer.** A heading counts the matches ("6 ideas for sunset"). One near-black lead
   card follows, then light gray cards.
4. **Homes.** The guide's existing links to homes, with real photographs of those homes.

The sky follows the first question. Sunset is the opening state in the mock.

## Values

| Piece | Value |
| --- | --- |
| Skies | `day`, `sunset`, `night`, `rain` under `system.sky` in `DESIGN.md`, top to bottom |
| Sun and sea | `sun`; `sea` at 55% behind, `sea-deep` at 75% in front |
| Title | Plus Jakarta Sans 800, `clamp(44px,7vw,100px)`, about 11 characters wide |
| Intro | 20px, 17px on phones |
| Question card | White, 24px corners, shadow `0 24px 70px rgba(10,20,60,.22)`, overlaps the sky by 150px |
| Choices | `surface` track, pill shape, 48px tall; the selected one is ink with white text |
| Results heading | Weight 800, `clamp(36px,4.6vw,62px)` |
| Lead card | Ink with white text, 20px corners, photo left and text right; stacked on phones |
| Other cards | `surface`, 20px corners, three across; one across at 700px and below |
| Homes | Three across; a sideways row at 82% width on phones |

The 800 weight, 20px and 24px corners and the card shadow are inside the box every idea-led guide may use ([Guides](guides.md)).
The sky colors belong to the drawn sky only: never on a button, link, card, panel or text, and
never as a page background elsewhere. The color checks reject them on purpose; the first page to
use this look allows them for its sky styles only.

## Motion

- Changing the first question crossfades the sky over `hero-scene-crossfade` (250ms) and moves
  the sun over `drift` (650ms) with the `out` curve. Opacity and transform only.
- Nothing moves until the reader chooses. The sky never changes by itself.
- Reduced motion swaps the sky and results at once. Results never wait for the sky.

The mock ran the crossfade at 500ms and the sun at 700ms; the values above are the ones to build.

## What a real page must fix

The mock is a picture, not code to copy.

- **Contrast.** White text must reach 4.5:1, or 3:1 at 24px and larger, measured on rendered
  pixels in all four skies at phone and desktop widths. The mock fails: its daytime title
  measured 2.67:1 on desktop, and its intro 2.17:1 by day and 2.62:1 at sunset. Darken the sky
  behind the words or move them higher; keep the bright band low, near the sea.
- **Everything in the page.** Every idea, heading, link and source is in the built HTML and
  readable without JavaScript. The questions only narrow what is already there.
- **Same words.** Keep the guide's search title, answer, facts, sources and links, and prove it
  with a text comparison. [Idea first](idea-first.md), step 8, covers the visible headline.
- **Controls.** Real buttons with `aria-pressed`, a visible group label, visible focus and
  keyboard use. The result count is announced. A choice with no match says so and offers a reset.
- **Floors.** F1, F2 and F3 in `DESIGN.md` hold across the whole page.

## Drawing and photographs

The sky is decoration and is hidden from screen readers. It names no place and shows no home, so
it is not a destination photograph. A card for a named place uses a real, sourced photograph of
that place or no picture. A home always uses its own photographs.
