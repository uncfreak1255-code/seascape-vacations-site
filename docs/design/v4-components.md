# v4 component specs

Authority: root `DESIGN.md`. This file holds the Airbnb-pattern component catalog so `DESIGN.md` stays under the file-size gate. Do not build a new surface from a retired pattern. PR 2 restyles the shared header/footer and the desktop homepage; later PRs consume the rest.

Default pattern source: Airbnb. Copy Airbnb’s pattern, behavior and proportions first, then apply Seascape tokens. Deviate only where this file names an exception.

## Exceptions

### Phone homepage list
Homepage at `<=600px`. Keep the live layout exactly: “Dates and guests / Flexible dates” search pill, wordmark row with phone button / Owners / Menu, horizontal filter chips, the count line, full-width home cards (photo with dots, location · guests, Plus Jakarta Sans name, ★ rating (count), tagline, “Explore this home”).

Change (this PR token pass): body text Plus Jakarta Sans, ink `#1B1B1B`, selected chip ink fill with white text. No layout, spacing or order change. No cream or citron on the homepage canvas.

### Retired: booklet gallery
The page-turn booklet was a temporary desktop property exception. Sawyer, 2026-12-03: desktop homes use the Airbnb mosaic + sticky booking card instead. Keep `property-booklet.css` / `property-booklet.js` in the repo only as optional secondary code; do not load them as the default hero.

## Components

Header: 80px white, 1px line bottom. Wordmark left (Instrument Serif logotype, accent), 4 nav links center 15/500, phone + 40px accent “Find your home” right; active link = 2px ink underline. Phone: the live homepage header on every page; detail pages on phone hide the header behind the photo and use a round back button.

Search pill: Desktop white 76px pill, float shadow, overlapping the hero by 44px: Arrival | Departure | Guests segments (13/600 label, 15 muted value) + 56px accent pill “Find my home”. Phone: one 56px pill “Dates and guests / Flexible dates” that opens a full-screen sheet.

Hero (desktop home): Inset 16px-radius photo of a named home, white Plus Jakarta Sans 600 H1 bottom-left over a left+bottom scrim, home name + tagline bottom-right. Manual scene control copies Airbnb photo arrows: solid white 32px circles (44px hit area) with thin ink chevrons and float shadow, no outline ring; small white dots centered on the photo bottom (active full white, others translucent); “Home N of 8” stays visually hidden / aria-live only. On hover-capable pointers the arrows appear on hero hover or focus; on touch they stay visible. Optional motion: 250ms crossfade on manual change only. Never autoplay; never hides the homes grid.

Chips: 40px pills, 1px line, 14/500, horizontal scroll on phone (no wrap). Selected = ink fill, white text.

Listing card: Airbnb card: photo (20:19 desktop grid, live ratio on phone), 12px radius, no frame or shadow; name 16/600 Plus Jakarta Sans + “★ 5.0 (113)” right; “Bradenton · Up to 12 guests” and tagline in 15 muted. Desktop 4 columns.

Listing layout desktop: Breadcrumb → compact Plus Jakarta Sans H1 + Share (and secondary text links) → 5-photo mosaic (large left, four tiles right) with “Show all N photos” opening the existing lightbox → facts row under the mosaic (beds · baths · guests · ★ rating) → `1fr + 380px`: content column and sticky booking card. Source: `src/css/property-desktop.css`.

Listing layout phone: Full-bleed swipe photo at the very top of the screen, like the Airbnb app (Sawyer, 2026-12-02: his Airbnb videos are the spec); the site header steps aside and keeps only its menu (tap opens the full gallery; small dark see-through “1 / N” counter) → white panel with 24px rounded top corners that overlaps the photo's lower edge by 24px, centered: title (26px), tagline, facts (14px grey), then the rating row (★ score · guest review count, same figures as the home cards; links to reviews) → short overview (cut at 4 lines with “Show more” in a sheet) and the highlights as rows led by a 56px rounded square: the home's own photo of that feature when a photo caption shares a feature word with it (`highlightPhotos`), else its icon on grey (`highlightIcon`); words from property data → Where you’ll sleep (cards: bed icon, room name, beds, split by `roomParts`) → What this home has (a swipe row of the home's own photos with their captions, `roomPhotos`, each caption once, tap opens the gallery; then 6 icon rows, grey “Show all N amenities” button that opens a sheet) → booking card (above the reviews, where a booking app puts its dates; empty date boxes read “Add date”) → reviews (headed by the rating, “★ 5.0 · N reviews”, the same figures as the rating row; open cards split by a thin line, no quote marks: round initial, first name, stars and month, text cut at 5 lines with an underlined “Show more”; then a grey full-width button to the booking page; guests show by first name only, in structured data too, through the `guestFirstName` filter) → Things to know (icon rows: each note's first sentence is its bold title and the rest a grey line, with the icon of the first thing it names, `noteParts`; the questions are rows with an icon and a › arrow that turns down when open; desktop keeps the notes and questions without icons) → stay film → Ask about this home. A thin line separates the sections, as in the app (Sawyer's app videos, 2026-12-03). Round 44px back (arrow), share and menu buttons float over the photo (share uses the phone's share sheet, else copies the link; menu opens the site menu as a card, with the phone number and the owners link). Once the photo scrolls away, a slim white bar slides in with back, share and menu (`property-topbar.js`). Tapping a home card on the phone home page grows its photo into this photo (view transition names from `data-transition-home`, set on tap by `home-deck.js`); home cards and room photos scale slightly on press. The bottom bar reads “Add dates” (or the chosen dates) over the home's rating (its name when it has none); no price, and its button is a round-ended pill. Sheets, the dates calendar and the bottom bar live in `src/css/property-sheets.css` and `src/assets/js/property-sheets.js`: bottom drawer on phone (enter 300ms, exit 150ms, flick or drag down to close, backdrop tap or Esc), centered card from 701px, fade only under reduced motion. The calendar greys out nights the home's Hostaway calendar shows as taken (struck through), days with no check-in, and departures under the arrival's minimum stay or over 60 nights (read only, from `/.netlify/functions/booking-availability?home=<slug>`); Close and “Clear dates” sit at the top, the trip length sits beside Save, and a small “N-night minimum” tag shows above the arrival day; it fills the Arrival and Departure fields, `guest.js` still checks the stay, and the booking page decides; icons come from `partials/ui-icon.njk`, plus `ui-icon-more.njk` for fence, share, arrow-left, clock and calendar (Lucide, ISC; ui-icon.njk is at its size cap). Source: `src/css/property-phone.css`, `src/assets/js/property-photo-tap.js`, `src/assets/js/property-topbar.js`; page order is set by `order` in that file, not by template order. Page height target about 4,500-4,900px. Section names are plain labels without a final period, like a booking app (“Where you’ll sleep”, “Things to know”; Sawyer's pick B, 2026-12-02); the reviews heading is the rating where the home has one, else “Guest reviews”.

Trust row: Icon (24px line, ink) + 16/600 title + 15 muted line; max 3. Only facts already published on the site (local team + phone, full price incl. mandatory fees and taxes before paying, secure Hostaway checkout). No badges, awards or invented counts.

Booking card: 380px sticky for the listing columns, white surface, 1px line, 16px radius, float shadow, 24px padding: title 22/600, facts, combo field (Arrival|Departure / Guests with “Add date”, never `mm/dd/yyyy`), full-width 52px ink “Check dates”, 14px muted fine print (no Hostaway vendor name on the card), text link “A question before you choose?”.

Sticky bar phone: White, 1px top line, 12/20/22px padding + safe area: left facts summary 15/600 + underlined “Choose dates”; right 48px accent “Check dates”. Never covers form fields.

Reviews: Header “★ 5.0 · 137 reviews” (22-24/600) + “Ratings from Airbnb”. Cards: 44px initials avatar on surface, name 16/600, month year muted, 5 ink stars, quote 16/1.55. Desktop 2-col grid; phone horizontal scroll of 280px bordered cards + “Read reviews on the booking page”. Only real published reviews.

Map: 12px radius, 360px desktop / 220px phone, desaturated street map at city level, OSM (or provider) attribution, place name below. No exact pin; never imply a beach or water view the listing data doesn’t support.

Amenities: 2-col desktop / 1-col phone rows: 24px line icon + 16px label; show 6 then “Show all N amenities” opens a full-height sheet (phone) or modal (desktop) titled “What this place offers”, grouped by Seascape category with icons. Labels and categories come from `scripts/property-amenity-items.js` only.

Info tile: 1px line, 12px radius, 18-20px padding, 15/600 title + 15 muted (bedrooms, highlights).

Things to know: Icon + title + muted line; 3 columns desktop, ruled rows on phone. Source: canonical property data / Before-you-book copy.

Buttons: Primary = accent fill 48px (52 in booking card), 8px radius, 15-16/600, no arrows. Secondary = white with 1px ink border. Text link = 600 with 1px underline, 4px offset. One primary per view.

Forms: Airbnb host-onboarding pattern (Direction A) with the accent button. State and field rules: `docs/design/scales-states-forms.md`.

Owner pages: Same header, buttons, forms, cards, reviews and sticky bar. Hero = Airbnb-host style split: serif H1 + one line + the form card, photo of a managed home beside it. No near-black slab, no tinted bands.

Guide pages: Same shell and components: left-aligned serif title, one real photo (16px radius), 68ch reading column, optional contents rail, listing cards for homes, booking card or sticky bar for CTAs, 1px-line tables. No badges, stats strips, icon-card grids or centered hero overlays.

Divider: 1px line inside a content column (32px above/below); whitespace (96/48px) between page sections.

Type scale (target; live CSS still uses Waterline sizes until a later PR): display 96/0.98 desktop hero, 60 phone; h1-page 52/1.02 serif (34 phone); h2 44/1.05 homepage, 28-34 inside detail pages, 26 phone; h3 22-24/1.25/600; body 16/1.6 (guides 17/1.7, 68ch); small 15/1.4 meta, 14 chips; label 12-13/16/600 sentence case inside fields only. No all-caps tracked eyebrows. A kicker is 15px 500-600 muted sentence case, and most sections need none. One color per heading.

Layout: container 1360px max, 40px gutters desktop, 20px phone. Section gap 96px desktop, 48px phone. Booking/detail pages: content 1fr + 380px sticky booking card, 96px gap.
