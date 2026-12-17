# Catalog cards and phone surfaces

Use [v4 components](v4-components.md) for the homepage grid, phone list and booking bar. On the catalog, keep the reason to choose a home beside its name, one primary date action and a quiet details link. Keep the photo clear of a photo-number badge. Use Plus Jakarta Sans for card text.

## Airbnb rating on home cards (Sawyer, November 7 2026)

- **Value:** each home's real Airbnb rating, one decimal with standard rounding and no floor (4.96 shows 5.0, 4.88 shows 4.9). Values come from the dated snapshot in `src/_data/airbnbRatings.json`; only the rounded value reaches the page. No structured-data rating.
- **Under 3 reviews:** the card shows `★ New` until the home reaches 3 Airbnb reviews, then switches to the rating.
- **Layout.** Pair the star, score and count with the home name. Use Plus Jakarta Sans 500. The shared rating is 15px, with a 13px rating on the initialized phone homepage. Keep the rating together when the name wraps.
- **Label:** each card list carries one "Ratings from Airbnb" line in muted 13px; the cards themselves do not repeat it.
- **Screen readers:** the visible line is hidden; a sentence after the name says "Rated 5.0 out of 5 from 44 Airbnb reviews" (or "New home, not yet rated on Airbnb").

The markup is `src/_includes/partials/card-rating.njk`, the logic `scripts/enforcement/airbnb-rating.js`, the CSS `src/css/trip-sheet-cards.css`.

## Phones, 700px and narrower (Sawyer, November 7 2026)

- **Canvas:** white at every width so the photos carry the color.
- **Corners:** photos 16px; panels such as the email signup and the catalog help band 20px; retain 12px corners on existing phone fields and buttons styled by `trip-sheet.css`; the property booking action is a pill; small toggles (Compare, chips, the header phone button) are pills.
- **Depth:** the search pill, Compare toggles and the header phone button sit on a soft shadow ring instead of an outline. Dividers between sections and list items stay plain lines.
- **Fields:** 16px text so iPhone does not zoom on focus.
- **Photos:** a 1px neutral inner outline (`oklch(0 0 0 / .1)`) so light photos keep their edge.
- **Press.** Preserve the existing press feedback and turn it off under reduced motion. See `src/css/trip-sheet.css` for catalog surfaces and `src/css/home-deck.css` for homepage overrides.
