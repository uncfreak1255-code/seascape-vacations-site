# Dockside booking check · December 12, 2026

Guest task on a 390 × 844 Chromium phone simulation: open Dockside Dreams with June 21–28, 2027 and 11 guests already selected. Click as soon as the hosted booking link is available. Stop at the visible hosted total and confirm the trip, guest count and Continue to payment. No reservations or payments were submitted.

The original and proposed pages ran locally against the same public availability service. The proposed page used Hostaway's live price calculator. Its shared traffic store ran locally with Netlify's emulator. The checkout reference for 11 guests was $7,393.01. The reference for 10 was $6,942.14. The preview matched both. Optional extras are separate.

[Phone comparison](api-side-by-side.png) · [Desktop before](original-desktop-api.png) · [Desktop after](api-1360.png)

The [initial series](final-api-results.json) had four immediate clicks per version and four failure drills. Median time to hosted total was 4,743.5 ms originally and 4,745 ms with quotes. The [confirmation series](confirmation-api-results.json) repeated each case once after adding the shared traffic limit and stabilizing the booking bar at 7c9e97be. All four reached the correct hosted total. This small sample tests independence from the quote and cannot predict production latency or booking lift.

All times are milliseconds from property navigation. The ready field marks the first visible checkout link, checkoutMs the outbound request, opened the browser handoff, total the hosted amount and quoteMs the property quote response, if any. The stalled route never answered. The failed route returned HTTP 503.

The Netlify deploy preview intentionally has no production credential. Production requires a separate readback of the published revision, displayed price, trip and hosted checkout.
