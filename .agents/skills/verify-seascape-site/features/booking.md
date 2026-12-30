# Check dates and guest limits

## Sub-features

Check dates, choose guests, correct invalid input and recover from calendar errors.

- Source: `src/assets/js/guest.js`
- Source: `src/_includes/partials/guest-trip-form.njk`

## How to get to it (user POV)

Open Blue House. Choose Nov 7–14, 2026 for two guests. Use `npm run drive -- booking --home blue-house --state booked --device phone` to inspect a rejection.

## Driving it with e2e

Only open exposes a checkout link. Pending, missing guests, invalid, oversize, restricted, booked, empty and failed states must never expose a checkout URL. An intentionally mismatched recipe reports the observed state.

- Test: booking recipe reaches none
- Test: booking recipe reaches invalid
- Test: booking recipe reaches oversized
- Test: booking recipe reaches pending
- Test: booking recipe reaches open
- Test: booking recipe reaches needs-guests
- Test: booking recipe reaches booked
- Test: booking recipe reaches restricted
- Test: booking recipe reaches failed
- Test: a booking state the page never enters is reported as the state it did reach
- Test: browser date fixture is installed before site date validation runs
- Test: invalid dates and an unavailable calendar keep guests on the property until corrected dates pass a fresh check
- Test: oversized groups cannot reach a property checkout and correcting the group restores the listing link

## Gotchas

The clock is fixed at Oct 4, 2026. Never use visual-test=1 for availability. A failed check can link to the listing. The calendar and checkout are fixtures.
