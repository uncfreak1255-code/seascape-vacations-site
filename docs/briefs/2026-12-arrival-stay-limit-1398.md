# How long can I stay if I arrive that day?

- lifecycle: completed
- source: [Home limits](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1399), [checkout months](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1400) and [catalog limits](https://github.com/uncfreak1255-code/seascape-vacations-site/commit/ecfb3bad9e05794ed4f0c54ba121cc0f2552b43b). [Site #1398](https://github.com/uncfreak1255-code/seascape-vacations-site/issues/1398) records the release and live checks.
- task scope: Site #1398. Correct the answer on all eight home pages and in availability search. Keep the existing booking controls and the read-only contract in #1204.
- catalog scope: Keep a catalog search over 60 nights editable. State the Site limit, keep the group and omit rejected dates from booking links. A shorter search still checks each home. Keep the current fallback for an actual outage.
- persona: a guest with a long trip in mind who can move the departure date
- primary keyword: none. This is a booking accuracy fix.
- secondary keywords: none
- audience pattern: a guest chooses an arrival or opens a saved trip, then needs to know which departure dates can work
- proof source: the public booking engine calendar for the arrival date. On December 29, 2026 the booking page kept March 22 through April 15 at Sarasota Luxe and cleared April 16. See #1398 for two more pairs.
- required internal links: /properties/, /properties/sarasota-luxe/, /properties/relaxing-oasis/, /properties/bradenton-pool-home/
- CTA target: edit the departure in the existing calendar. Keep the group size and check the new dates before checkout.
- anti-claims: a stay above the limit is not proof of a reservation by another guest. A shorter stay still has to pass every other calendar rule. Do not promise a price or an open home.

## Guest answer

The arrival sets the limit. State it in nights and tell the guest how to shorten the trip. A later night can have a different limit for guests who check in then. The site checks at most 60 nights.

## Source files changed

- `src/assets/js/catalog.js`
- `src/assets/js/guest.js`
- `src/assets/js/conversion-tracking.js`
- `src/assets/js/empty-search.js`
- `src/assets/js/property-trip-calendar.js`
- `src/assets/js/property-phone-booking.js`
- `src/ai-discovery.json.njk`
- `src/llms.txt`

## Verification

Check a 61-night link on phone and desktop. Try a comparison link and then change only checkout to make it 60 nights. Verify that the calendar checks the new dates and that only an eligible home offers checkout.

Replay the dates in #1398. Check both screen sizes for each home. An extra night must remove checkout. A valid correction must keep the guest count. Compare the range answer with the single-home calendar and keep prices out of both.

This corrects a factual message and the field list for an existing endpoint. No guide, ranking target or design changes. OpenSEO research and a long-form writing pass are outside this correction. Keep the January 21 readback in the [live availability brief](2026-12-ai-live-availability-1204.md).
