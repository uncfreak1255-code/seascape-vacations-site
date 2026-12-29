# Use the menu and contact links

## Sub-features

Reach owner services from guest navigation and ask about a property.

- Source: `src/assets/js/guest-menu.js`
- Source: `src/assets/js/guest.js`

## How to get to it (user POV)

On a phone open the homepage menu and choose property management, then the review form. On Dockside Dreams choose a contact topic with trip dates set.

## Driving it with e2e

The menu exposes the owner form. The contact link carries only the selected question and trip details without private URL fields.

- Test: guest contact link carries only the chosen question and trip context
- Test: phone-sized visitors can open navigation and reach the owner review

## Gotchas

The phone menu case skips desktop by design. Inspect the mail link without sending.
