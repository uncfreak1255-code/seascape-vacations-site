# v4 component specs

Use the root `DESIGN.md` for Seascape colors, type, accessibility and the phone review exception. Use these route patterns before generic component defaults. Airbnb supplies the interaction reference where a pattern is missing.

## Phone homepage list

At 700px and below, keep this order on [the homepage](https://seascape-vacations.com/). Search for dates and guests comes first, followed by the wordmark and phone, Owners and Menu controls, horizontal filters, count, rating attribution and a single column of homes.

**Filters.** Keep the row scrollable without wrapping. Draw the compact pill inside a 44px touch target (5px inset above and below, about 34px visible). Selected chips use white text on ink. Preserve `aria-pressed` and keyboard focus on the visible pill.

**Home card.** Compare the initialized list at 375px and 390px. Keep 16px side gutters and leave the card unframed.

1. Lead with the home’s swipeable 4:3 photo strip, 16px corners and pagination dots. Leave 16px before the facts.
2. Show the city and capacity in muted 12px text. Below, pair the 26px semibold name with the verified 13px rating on the right. Allow wrapping for long names. Follow the [rating and attribution rules](cards-and-phone-surfaces.md).
3. Follow with the distinguishing detail in 14px ink and a quiet “Explore this home” link beneath a thin rule. Keep trip selections when opening the home.

Check `.hd-ready.hd-open` in `src/css/home-deck.css` together with `trip-sheet.css` and `trip-sheet-cards.css`. The uninitialized list can use different proportions. Preserve access to every home without JavaScript and the static path under reduced motion. Keep desktop grid, catalog and compact recommendation styles separate.

## Components

Header: 80px white, 1px line bottom. Wordmark left (Instrument Serif logotype, accent), 4 nav links center 15/500, phone + 40px accent “Find your home” right; active link = 2px ink underline. Phone: the live homepage header on every page; detail pages on phone hide the header behind the photo and use a round back button.

Search pill: Desktop white 76px pill, float shadow, overlapping the hero by 44px: Arrival | Departure | Guests segments (13/600 label, 15 muted value) + 56px accent pill “Find my home”. Phone: one 56px pill “Dates and guests / Flexible dates” that opens a full-screen sheet.

Hero (desktop home): Inset 16px-radius photo of a named home, white Plus Jakarta Sans 600 H1 bottom-left over a left+bottom scrim, home name + tagline bottom-right. Manual scene control copies Airbnb photo arrows: solid white 32px circles (44px hit area) with thin ink chevrons and float shadow, no outline ring; small white dots centered on the photo bottom (active full white, others translucent); “Home N of 8” stays visually hidden / aria-live only. On hover-capable pointers the arrows appear on hero hover or focus; on touch they stay visible. Optional motion: 250ms crossfade on manual change only. Never autoplay; never hides the homes grid.

Desktop filter chips: 40px pills, 1px line, 14/500. Selected = ink fill, white text.

Desktop homepage grid card: photo (20:19), 12px radius, no frame or shadow; name 16/600 Plus Jakarta Sans + “★ 5.0 (113)” right; “Bradenton · Up to 12 guests” and tagline in 15 muted. Four columns at full width, two at narrower desktop widths.

Listing layout desktop (from 701px): compact Plus Jakarta Sans title/Share row and first-screen ink “Check availability” → 5-photo mosaic (large left, four tiles right) with gallery opener → facts/rating row → `1fr + 380px` content and sticky booking card. Sticky section tabs, room-photo row and full-width general-area map follow #1160. Source: `src/css/property-desktop.css`; the former 900/1025px booklet rule is retired.

Listing layout phone (`<=700px`): Full-bleed swipe photo with round back/share/menu controls → overlapping white title panel with tagline, facts and rating → highlights above About/Hosted-by → sleeping cards → amenities and room photos → “Where you’ll be” general-area map → reviews → Things to know → stay film → Ask about this home. Phone order comes from `src/css/property-phone.css`, not template order. Use the four highlights below on both layouts. Sleeping photos require a source caption naming that room; generic bedroom captions, bed type, decor or gallery order are not verification. Keep the bed icon when the match is unknown (#1160). Room photos use existing captions once; tap opens the gallery. Overview clamps at four lines, reviews at five, with Show more opening a sheet.

### Phone booking

At 700px and below, compare [Dockside Dreams](https://seascape-vacations.com/properties/dockside-dreams/) with no dates at 375px and 390px. Keep one fixed white bar with a thin top line, no shadow, 20px side padding and 12px top padding and bottom padding equal to the larger of 12px or the safe-area inset. Let the bar grow with content. The trip summary on the left uses 15px semibold above a 13px rating or fallback. On the right, use a fully rounded ink action, 48px minimum height, 15px semibold white text. Preserve narrow-screen adjustments for quote states in `property-phone.css` and the base rules in `property-sheets.css`.

The mid-page `.g-booking` card stays hidden; its form remains in the DOM for shared date/guest state. The sticky bar reads “Add dates for prices” or selected dates/guests above the rating (home name if unrated), with an ink-pill “Check availability”. Missing dates opens the calendar; a stay rule not met or rejected dates opens the calendar with the reason under the title; a group over the limit opens the guests sheet with the limit; dates without a guest count opens the guests sheet; only a complete trip continues to the booking page. Do not restore a hidden-anchor dead end. With a trip chosen, the bar's left side opens “Your trip”: dates and guests each with Change, whatever the availability check says, and the bar's own button. Guests is a minus/plus count with Cancel and Save. The calendar shows loading dots until the open nights are known (8 seconds at most, then every future night), and never changes a day already on screen. Back closes the top sheet and keeps the page; closing without Save keeps the previous trip. Source: `src/assets/js/property-sheets.js` (shared sheet), `property-trip-calendar.js` (dates), `property-trip-picker.js` (trip, guests, bar, Back) and `src/css/property-sheets.css`. The read-only availability calendar greys out taken nights and invalid arrivals/departures, preserves minimum-stay and 60-night bounds, and leaves final availability/terms to checkout. Phone sheets slide up in 300ms and support downward drag. From 701px, centered dialogs fade and scale in over 220ms. Close in 150ms with Escape, backdrop or Close and restore focus. Reduced motion removes travel and scaling. Keep the selected stay and keyboard date through resize.

### Booking-first phone screen

All eight homes use it (Sawyer, 2026-12-23). At 700px and below the photo grows into whatever height the name, dates and guests rows leave free (4:3 up to 5:6), with its caption, position marks and the gallery link on the photo. The name sits left and the Airbnb rating right. The dates row opens the calendar and the guests row opens the count, both above the bar without scrolling. The bar shows the price before taxes, then the total with taxes, at the same size and weight: the first is what Airbnb shows, the second is what checkout charges. Never make the total smaller. The desktop booking panel follows the same rule. The rating links to reviews only on homes that show them. The SAVE50 line appears only on homes listed in `src/_data/save50.json`, which mirrors the Hostaway coupon. When the dates are booked, the bar says “Booked” and “Next open dates” opens the calendar; “See homes open for these dates” stays under the rows. The calendar keeps its scrolling months and adds up to three next open stays above them, plus both prices for a finished draft. Suggestions show nights, not prices: every guest shares one quote budget, so a price is requested only for a finished draft. No autoplay. Source: `property-phone-booking.njk`, `property-phone-booking.css`, `property-phone-booking.js`; proof: `tests/visual/property-phone-booking.spec.js`.

### Listing details and shared components

Phone polish: after the photo leaves view, the slim back/share/menu bar appears (`property-topbar.js`); menu retains phone and Owners links, share uses the native share sheet or copies the link. The photo viewer covers the booking bar. Home-card photo transitions and press feedback retain reduced-motion/no-JavaScript paths. Things to know uses bold first-sentence titles, muted details and icon/chevron questions; section names are plain labels without final periods. Thin lines separate sections. Use `partials/ui-icon.njk` / `ui-icon-more.njk`; do not copy platform assets.

Trust row: Icon (24px line, ink) + 16/600 title + 15 muted line; max 3. Only facts already published on the site (local team + phone, full price incl. mandatory fees and taxes before paying, secure Hostaway checkout). No badges, awards or invented counts.

Booking card: 380px sticky for the listing columns, white surface, 1px line, 16px radius, float shadow, 24px padding: title 22/600, facts, combo field (Arrival|Departure / Guests with “Add date”, never `mm/dd/yyyy`), full-width 52px ink “Check availability”, 14px muted fine print (no Hostaway vendor name on the card), text link “A question before you choose?”.

Sticky bar phone: property pages use the dates/rating + ink-pill “Check availability” treatment above. Other routes keep their own approved CTA contract; do not copy a stale property “Choose dates / Check dates” label into it. Respect safe areas and never cover fields or dialogs.

Reviews: the property heading explicitly names Airbnb with the verified rating/count, else “Guest reviews”. Each review has a round initial, first name only, stars, month/year and text without decorative quote marks. Long text opens via Show more. The existing verified-source carousel stays horizontal: larger screens use white bordered cards and arrow controls; phones use open cards, one and a peek, separated by a thin vertical line, with controls hidden. Do not restore the old 280px bordered phone cards or desktop two-column grid. The full-width booking-page link reads “Show all N Airbnb reviews” when a verified count exists; fallback “Read reviews on the booking page”. Sources: `src/_includes/partials/property-reviews.njk`, `src/css/property-reviews.css`, `src/assets/js/property-reviews.js`. Only real published reviews.

Map: property “Where you’ll be” uses the approved static general-area image, full content width with 16px corners (desktop 2:1), visible General area label and OpenStreetMap credit at least 12px. Its privacy-preserving area must contain the actual home; no exact pin. Place/drive-time facts come from property data, never a guessed proximity claim. No runtime tile provider or new location promise (#1152/#1160).

Property highlights (approved December 18, 2026). Render one list above About. Pair a 48px decorative clay tile with a visible 14px bold label on phones in two rows of two. Stack labels below tiles from 701px. From 1050px use a single row with 64px tiles and 16px labels. Allow wrapping. No feature photos, repeated description rows or interactive effects on this list. Use the ordered selection in `scripts/property-amenity-items.js` and preserve qualifications in the amenity list. See [iconography](iconography.md).

Amenities: 2-col desktop / 1-col phone rows: 24px line icon + 16px label; show 8 then “Show all N amenities” opens a full-height sheet (phone) or modal (desktop) titled “What this place offers”, with search and groups by Seascape category. Labels and categories come from `scripts/property-amenity-items.js` only.

Info tile: 1px line, 12px radius, 18-20px padding, 15/600 title + 15 muted (bedrooms).

Things to know: Icon + title + muted line; 3 columns desktop, ruled rows on phone. Source: canonical property data / Before-you-book copy.

Buttons: Use the root primary token as the base. Existing listing actions use 15–16px semibold labels without arrows, 8px corners and 48px height (52px in the desktop booking card). The phone booking pill above has its own shape. Secondary = white with 1px ink border. Text link = 600 with 1px underline, 4px offset. One primary per view.

Forms: Airbnb host-onboarding pattern (Direction A) with the accent button. State and field rules: `docs/design/scales-states-forms.md`.

Owner pages: Same header, buttons, forms, cards, reviews and sticky bar. The form uses the Airbnb-host card style; [Idea first](idea-first.md) decides the opening and where the form sits. No near-black slab, no tinted bands.

Guide pages: Same shell and components. Default parts once the idea is chosen: left-aligned Plus Jakarta Sans title, one real photo (16px radius), 68ch reading column, optional contents rail, listing cards for homes, booking card or sticky bar for CTAs, 1px-line tables. No badges, stats strips, icon-card grids or centered hero overlays.

Divider: 1px line inside a content column (32px above/below); whitespace (96/48px) between page sections.

General type scale reference: display 96/0.98 desktop hero, 60 phone; h1-page 52/1.02 Plus Jakarta Sans (34 phone); h2 44/1.05 homepage, 28-34 inside detail pages, 26 phone; h3 22-24/1.25/600; body 16/1.6 (guides 17/1.7, 68ch); small 15/1.4 meta, 14 chips; label 12-13/16/600 sentence case inside fields only. Approved route-specific sizes take precedence: property titles are 26px on phone and 28-32px on desktop; property section headings are 22px in the listing styles. Do not enlarge them from this generic scale. No all-caps tracked eyebrows. A kicker is 15px 500-600 muted sentence case, and most sections need none. One color per heading.

Layout: general container 1360px max, 40px gutters desktop, 20px phone; section gap 96px desktop, 48px phone. Property listing columns instead follow `property-desktop.css`: content `1fr + 380px` sticky booking card, 48px row / 72px column gap. Phone property sections follow `property-phone.css`; do not reapply the general spacing over the approved listing.
