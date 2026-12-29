# Find, save and compare homes

## Sub-features

Search by dates and party size. Save a home separately from its comparison selection.

- Source: `src/properties/index.njk`
- Source: `src/assets/js/catalog.js`
- Source: `src/assets/js/discovery.js`

## How to get to it (user POV)

Start at / with Nov 7–14, 2026 and 14 guests. On a phone open Dates and guests. Open The Oasis and continue to the simulated checkout. In a fresh catalog with two guests, save and compare Dockside Dreams, filter to saved homes, visit it and return.

## Driving it with e2e

Only The Oasis matches the large party. Dates and group reach the property and exactly one checkout is intercepted. The second trip keeps one saved card and its comparison selection.

- Test: guest searches, chooses the matching home, and reaches only the intercepted checkout
- Test: saved homes keep the comparison and group size after a property visit

## Gotchas

The heart and Compare use separate storage. See tests/visual/dual-journey.spec.js for room, amenity and map filters outside this suite.
