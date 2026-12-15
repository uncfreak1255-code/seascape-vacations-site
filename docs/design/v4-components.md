# v4 component specs

Authority: root `DESIGN.md`. This file holds the Airbnb-pattern component catalog so `DESIGN.md` stays under the file-size gate. Keep #1150's phone carve-out; current listing details follow merged #1148/#1152/#1160, typography #1154 and homepage controls #1158. Do not build a new surface from a retired pattern.

Default pattern source: Airbnb. Copy Airbnb’s pattern, behavior and proportions first, then apply Seascape tokens. Deviate only where this file names an exception.

## Current phone pattern and retired exception

### Phone homepage list
At `<=700px`, follow the approved Airbnb-style home list and `src/css/home-deck.css`: dates/guests search, wordmark with phone / Owners / Menu, horizontal chips, count and full-width real-home photo cards. Plus Jakarta Sans, ink actions and selected chips, white canvas. The old `<=600px`, token-pass-only instruction is superseded; do not freeze the pre-redesign layout. Phone home and property work retains #1150's no-variants carve-out.

### Retired: booklet gallery
The page-turn booklet was a temporary desktop property exception. Sawyer, 2026-12-03: desktop homes use the Airbnb mosaic + sticky booking card instead. Keep `property-booklet.css` / `property-booklet.js` in the repo only as optional secondary code; do not load them as the default hero.

## Components

Header: 80px white, 1px line bottom. Wordmark left (Instrument Serif logotype, accent), 4 nav links center 15/500, phone + 40px accent “Find your home” right; active link = 2px ink underline. Phone: the live homepage header on every page; detail pages on phone hide the header behind the photo and use a round back button.

Search pill: Desktop white 76px pill, float shadow, overlapping the hero by 44px: Arrival | Departure | Guests segments (13/600 label, 15 muted value) + 56px accent pill “Find my home”. Phone: one 56px pill “Dates and guests / Flexible dates” that opens a full-screen sheet.

Hero (desktop home): Inset 16px-radius photo of a named home, white Plus Jakarta Sans 600 H1 bottom-left over a left+bottom scrim, home name + tagline bottom-right. Manual scene control copies Airbnb photo arrows: solid white 32px circles (44px hit area) with thin ink chevrons and float shadow, no outline ring; small white dots centered on the photo bottom (active full white, others translucent); “Home N of 8” stays visually hidden / aria-live only. On hover-capable pointers the arrows appear on hero hover or focus; on touch they stay visible. Optional motion: 250ms crossfade on manual change only. Never autoplay; never hides the homes grid.

Chips: 40px pills, 1px line, 14/500, horizontal scroll on phone (no wrap). Selected = ink fill, white text.

Listing card: Airbnb card: photo (20:19 desktop grid, live ratio on phone), 12px radius, no frame or shadow; name 16/600 Plus Jakarta Sans + “★ 5.0 (113)” right; “Bradenton · Up to 12 guests” and tagline in 15 muted. Desktop 4 columns.

Listing layout desktop (from 701px): compact Plus Jakarta Sans title/Share row and first-screen ink “Check availability” → 5-photo mosaic (large left, four tiles right) with gallery opener → facts/rating row → `1fr + 380px` content and sticky booking card. Sticky section tabs, room-photo row and full-width general-area map follow #1160. Source: `src/css/property-desktop.css`; the former 900/1025px booklet rule is retired.

Listing layout phone (`<=700px`): Full-bleed swipe photo with round back/share/menu controls → overlapping white title panel with tagline, facts and rating → highlights above About/Hosted-by → sleeping cards → amenities and room photos → “Where you’ll be” general-area map → reviews → Things to know → stay film → Ask about this home. Phone order comes from `src/css/property-phone.css`, not template order. Highlights use the approved soft-clay assets where mapped, otherwise the home's matching feature photo or a line icon; facts come from property data. Sleeping photos require a source caption naming that room; generic bedroom captions, bed type, decor or gallery order are not verification. Keep the bed icon when the match is unknown (#1160). Room photos use existing captions once; tap opens the gallery. Overview clamps at four lines, reviews at five, with Show more opening a sheet.

Phone booking: the mid-page `.g-booking` card stays hidden; its form remains in the DOM for shared date/guest state. The sticky bar reads “Add dates for prices” or selected dates/guests above the rating (home name if unrated), with an ink-pill “Check availability”. Missing dates opens the calendar; a stay rule not met or rejected dates opens the calendar with the reason under the title; a group over the limit opens the guests sheet with the limit; dates without a guest count opens the guests sheet; only a complete trip continues to the booking page. Do not restore a hidden-anchor dead end. With a trip chosen, the bar's left side opens “Your trip”: dates and guests each with Change, whatever the availability check says, and the bar's own button. Guests is a minus/plus count with Cancel and Save. The calendar shows loading dots until the open nights are known (8 seconds at most, then every future night), and never changes a day already on screen. Back closes the top sheet and keeps the page; closing without Save keeps the previous trip. Source: `src/assets/js/property-sheets.js` (shared sheet), `property-trip-calendar.js` (dates), `property-trip-picker.js` (trip, guests, bar, Back) and `src/css/property-sheets.css`. The read-only availability calendar greys out taken nights and invalid arrivals/departures, preserves minimum-stay and 60-night bounds, and leaves final availability/terms to checkout. Sheets enter at 300ms and exit at 150ms, close on backdrop/Esc or downward drag, become centered cards from 701px, and fade only under reduced motion.

Phone polish: after the photo leaves view, the slim back/share/menu bar appears (`property-topbar.js`); menu retains phone and Owners links, share uses the native share sheet or copies the link. The photo viewer covers the booking bar. Home-card photo transitions and press feedback retain reduced-motion/no-JavaScript paths. Things to know uses bold first-sentence titles, muted details and icon/chevron questions; section names are plain labels without final periods. Thin lines separate sections. Use `partials/ui-icon.njk` / `ui-icon-more.njk`; do not copy platform assets.

Trust row: Icon (24px line, ink) + 16/600 title + 15 muted line; max 3. Only facts already published on the site (local team + phone, full price incl. mandatory fees and taxes before paying, secure Hostaway checkout). No badges, awards or invented counts.

Booking card: 380px sticky for the listing columns, white surface, 1px line, 16px radius, float shadow, 24px padding: title 22/600, facts, combo field (Arrival|Departure / Guests with “Add date”, never `mm/dd/yyyy`), full-width 52px ink “Check availability”, 14px muted fine print (no Hostaway vendor name on the card), text link “A question before you choose?”.

Sticky bar phone: property pages use the dates/rating + ink-pill “Check availability” treatment above. Other routes keep their own approved CTA contract; do not copy a stale property “Choose dates / Check dates” label into it. Respect safe areas and never cover fields or dialogs.

Reviews: the property heading explicitly names Airbnb with the verified rating/count, else “Guest reviews”. Each review has a round initial, first name only, stars, month/year and text without decorative quote marks. Long text opens via Show more. The existing verified-source carousel stays horizontal: larger screens use white bordered cards and arrow controls; phones use open cards, one and a peek, separated by a thin vertical line, with controls hidden. Do not restore the old 280px bordered phone cards or desktop two-column grid. The full-width booking-page link reads “Show all N Airbnb reviews” when a verified count exists; fallback “Read reviews on the booking page”. Sources: `src/_includes/partials/property-reviews.njk`, `src/css/property-reviews.css`, `src/assets/js/property-reviews.js`. Only real published reviews.

Map: property “Where you’ll be” uses the approved static general-area image, full content width with 16px corners (desktop 2:1), visible General area label and OpenStreetMap credit at least 12px. Its privacy-preserving area must contain the actual home; no exact pin. Place/drive-time facts come from property data, never a guessed proximity claim. No runtime tile provider or new location promise (#1152/#1160).

Amenities: 2-col desktop / 1-col phone rows: 24px line icon + 16px label; show 6 then “Show all N amenities” opens a full-height sheet (phone) or modal (desktop) titled “What this place offers”, grouped by Seascape category with icons. Labels and categories come from `scripts/property-amenity-items.js` only.

Info tile: 1px line, 12px radius, 18-20px padding, 15/600 title + 15 muted (bedrooms, highlights).

Things to know: Icon + title + muted line; 3 columns desktop, ruled rows on phone. Source: canonical property data / Before-you-book copy.

Buttons: Primary = accent fill 48px (52 in booking card), 8px radius, 15-16/600, no arrows. Secondary = white with 1px ink border. Text link = 600 with 1px underline, 4px offset. One primary per view.

Forms: Airbnb host-onboarding pattern (Direction A) with the accent button. State and field rules: `docs/design/scales-states-forms.md`.

Owner pages: Same header, buttons, forms, cards, reviews and sticky bar. Hero = Airbnb-host style split: Plus Jakarta Sans H1 + one line + the form card, photo of a managed home beside it. No near-black slab, no tinted bands.

Guide pages: Same shell and components: left-aligned Plus Jakarta Sans title, one real photo (16px radius), 68ch reading column, optional contents rail, listing cards for homes, booking card or sticky bar for CTAs, 1px-line tables. No badges, stats strips, icon-card grids or centered hero overlays.

Divider: 1px line inside a content column (32px above/below); whitespace (96/48px) between page sections.

General type scale reference: display 96/0.98 desktop hero, 60 phone; h1-page 52/1.02 Plus Jakarta Sans (34 phone); h2 44/1.05 homepage, 28-34 inside detail pages, 26 phone; h3 22-24/1.25/600; body 16/1.6 (guides 17/1.7, 68ch); small 15/1.4 meta, 14 chips; label 12-13/16/600 sentence case inside fields only. Approved route-specific sizes take precedence: property titles are 26px on phone and 28-32px on desktop; property section headings are 22px in the listing styles. Do not enlarge them from this generic scale. No all-caps tracked eyebrows. A kicker is 15px 500-600 muted sentence case, and most sections need none. One color per heading.

Layout: general container 1360px max, 40px gutters desktop, 20px phone; section gap 96px desktop, 48px phone. Property listing columns instead follow `property-desktop.css`: content `1fr + 380px` sticky booking card, 48px row / 72px column gap. Phone property sections follow `property-phone.css`; do not reapply the general spacing over the approved listing.
