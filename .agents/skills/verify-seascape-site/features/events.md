# Attribute property actions

## Sub-features

Associate actions with the home being viewed.

- Source: `src/assets/js/conversion-tracking.js`
- Source: `src/_data/properties-fallback.json`

## How to get to it (user POV)

Start at /properties/. Open every listed home, suppress navigation and exercise tracked property links.

## Driving it with e2e

Catalog slugs must match the source. Each placement is unique, with six non-review events per home. Events retain the property slug and stay suppressed.

- Test: all property CTAs retain their home in suppressed analytics events

## Gotchas

This caught an incomplete fixture list. The old loop missed Relaxing Oasis. No third-party analytics or checkout traffic is expected.
