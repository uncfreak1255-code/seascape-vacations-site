# Pick your day: the selected guide look

**Status: nonpublic mock. No page uses it, and nothing in this folder is published.**

Sawyer picked this look on December 23, 2026 from rendered versions of the Bradenton
things-to-do guide. The rules for building it are in
[the guide day look](../../design/guide-day-look.md); this folder is the picture they describe.

## Look at it

From the repository root:

    python3 -m http.server 8766

Then open http://localhost:8766/docs/mockups/guide-day-look/index.html. Add `?t=day`,
`?t=night` or `?t=rain` for the other skies. `proof/` holds the sunset page on desktop and
phone, the night page on a phone, and the four skies side by side.

## What the pick does not cover

- The photographs. They fill the layout; each one still needs its own source and place check.
- The place facts and home facts. They were copied from the site for the mock; a real page
  takes them from the published guide and `src/_data/properties.js`.
- The code. The mock draws its results with JavaScript and misses contrast on two skies. A real
  page follows the rules in the design doc instead of copying this file.
