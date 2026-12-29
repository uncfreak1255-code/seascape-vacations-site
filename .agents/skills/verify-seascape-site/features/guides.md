# Follow a guide and keep the trip

## Sub-features

Follow guide links and carry trip details and referral information.

- Source: `src/assets/js/conversion-tracking.js`
- Source: `src/_includes/partials/guide-conversion-kit.njk`

## How to get to it (user POV)

Use the sticky button in the Bradenton activities guide. Try both rainy-day links to The Coastal. For trip memory, start at home with dates, eight guests and SAVE50, then go through Bradenton vs Sarasota and the stay collection to Dockside Dreams.

## Driving it with e2e

One guide event carries the same click ID as the destination. The detour preserves dates, party, promotion and campaign into the checkout link.

- Test: Bradenton guide sticky CTA records one handoff and carries its lineage to the catalog
- Test: Rainy-day guide main CTA records one legacy handoff and carries its lineage to The Coastal
- Test: Rainy-day guide sticky CTA records one legacy handoff and carries its lineage to The Coastal
- Test: a guide detour through a stay collection preserves the trip and campaign into property checkout

## Gotchas

Inspect the intercepted event and URL. The suite never proves GA4 ingestion or live campaign conversions.
