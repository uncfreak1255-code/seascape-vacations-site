---
version: "v4"
name: "Seascape Vacations Marketing Site"
status: "v4 2026-12-03, Sawyer approved Plus Jakarta Sans (replaces Inter ALL-SANS). Replaces the Waterline block."
description: "Photo-first, near-neutral system for direct booking, owner acquisition and Gulf Coast guides. Code: src/css/guest-fonts.css + src/css/guest.css."

# CURRENT SYSTEM — v4. New surfaces use system.colors only. system.legacy holds
# pre-v4 hexes that still appear on unmigrated pages; never use them in new work.
# design-lint does not treat them as sanctioned.
system:
  colors:
    bg: "#FFFFFF"
    surface: "#F5F5F5"
    ink: "#1B1B1B"
    ink-ui: "#1B1B1B"
    muted: "#5F6368"
    line: "#E4E4E4"
    line-strong: "#8A9396"
    line-control: "#8A9396"
    accent: "#1B1B1B"
    accent-hover: "#000000"
    link: "#1F6AE0"
    link-hover: "#1856B8"
    accent-icon: "#2B7FFF"
    placeholder: "#6F7479"
    error: "#B42318"
    rating-star: "#2B7FFF"
    paper: "#FFFFFF"
    rule: "#E4E4E4"
    soft: "#F5F5F5"
    white: "#FFFFFF"
  # Drawn backdrops on guides only (docs/design/guides.md), kept out of colors so
  # the checks still reject these on UI, text and panels.
  sky:
    day: "linear-gradient(#1268D8,#3F9BF2 55%,#A9DCFF)"
    sunset: "linear-gradient(#3B2A78,#C0427A 45%,#FF7D45 75%,#FFC15A)"
    night: "linear-gradient(#070B24,#17235C 60%,#3A3F8F)"
    rain: "linear-gradient(#2F4358,#58708A)"
    sun: "#FFF3C4"
    sea: "#0B4FB3"
    sea-deep: "#083A8C"
  legacy:   # pre-v4 colors on unmigrated pages only; not for new work
    citron: "#D6EB85"
    clay: "#A4533E"
    paper-live: "#F6F3EB"
    muted-live: "#52676A"
    rule-live: "#CAD4CF"
    soft-live: "#F0F3EE"
    gold: "#C9A962"
    gold-dark: "#B8943A"
    gold-light: "#E8D5A3"
    gold-foil-a: "#E3C47A"
    gold-foil-b: "#8E6D28"
    gold-ink: "#2A2014"
    cream: "#F5EED6"
    cream-dark: "#EBE4CC"
    cream-light: "#FAF7EE"
    brand: "#5F8A8B"
    brand-light: "#7BA3A4"
    brand-dark: "#3D5C5D"
    brand-darker: "#2D4647"
    stone: "#3A3A3A"
    stone-light: "#6A6A6A"
    stone-mid: "#595959"
  typography:
    display:
      fontFamily: "Plus Jakarta Sans"
      fontWeight: 600
      fontStyle: "normal"
      lineHeight: "1.08"
      letterSpacing: "-0.03em"
      h1: "clamp(44px,5vw,72px)"
      h2: "clamp(28px,3vw,42px)"
      h3: "26px"
    body:
      fontFamily: "Plus Jakarta Sans"
      fontSize: "15px"
      lineHeight: "1.55"
    lede:
      fontFamily: "Plus Jakarta Sans"
      fontSize: "17px"
      lineHeight: "1.55"
    label:
      fontFamily: "Plus Jakarta Sans"
      fontSize: "12px"
      letterSpacing: "0.13em"
    ui: "Plus Jakarta Sans (self-hosted variable woff2), weights 400–800, system-ui fallback. Headings 600, tight tracking, one color, no italics. Instrument Serif: the wordmark and at most one short headline per page. Sawyer approved 2026-12-03; headline use 2026-12-23."
  space:
    "1": "4px"
    "2": "8px"
    "3": "12px"
    "4": "16px"
    "5": "20px"
    "6": "24px"
    "8": "32px"
    "10": "40px"
    "12": "48px"
    "16": "64px"
    "24": "96px"
    tap: "44px"
    section: "60px"
    section-mobile: "36px"
  rounded:
    none: "0"
    checkbox: "4px"
    button: "4px"
    control: "8px"
    card: "12px"
    feature: "16px"
    pill: "999px"
  shadow:
    menu: "0 20px 30px #00000014"
    tray: "0 10px 40px #00000026"
    bar: "0 -6px 22px #00000010"
    print: "0 20px 32px #0000001C"
    print-lift: "0 26px 50px #00000033"
    photo: "0 20px 40px #0000001F"
    float: "0 1px 2px rgba(0,0,0,.06), 0 6px 20px rgba(0,0,0,.10)"
    booklet: "0 20px 40px rgba(0,0,0,.12)"
  motion:
    duration:
      press: "120ms"
      fast: "120ms"
      hover: "150ms"
      exit: "150ms"
      move: "200ms"
      enter: "220ms"
      hero-scene-crossfade: "250ms"
      max: "300ms"
      route: "400ms"
      drift: "650ms"
    easing:
      out: "cubic-bezier(.23,1,.32,1)"
      glide: "cubic-bezier(.2,.7,.2,1)"
      v4: "cubic-bezier(.2,0,0,1)"
  breakpoints:
    phone: "600px"   # legacy value in docs; code switches phone layouts at 700px (narrow)
    phone-live: "430px"
    tablet: "1024px"
    desktop: "1025px"   # legacy scale; current property desktop layout starts at 701px
    narrow: "700px"
    mid: "900px"
    wide: "1050px"
  components:
    button-primary:
      backgroundColor: "{system.colors.accent}"
      textColor: "#FFFFFF"
      rounded: "{system.rounded.button}"
      padding: "14px 24px"
      minHeight: "48px, never below the 44px mobile floor"
      typography: "500 14px/1.35 Plus Jakarta Sans"
---

# Seascape design direction (v4)

## Start with the idea

Before any layout or component choice on a new page, redesign, guide, owner form, email or deck, follow [Idea first](docs/design/idea-first.md): what the page does for a worried person comes first, and the current page can win. Booking, calendars, checkout, phone property pages, the phone home page and small fixes skip it. Let the visitor’s needs and the intended feeling determine the treatment.

Treat the catalog as examples of shipped work. Invent a better pattern when the task warrants it. For a lasting change, update the owning guidance with the evidence as part of [design review](docs/process/design-review-workflow.md#upkeep).

## Design for the decision

**Airbnb is the default for booking and basic controls** on every page: search, dates, guests, filters, buttons, fields, sheets and galleries. It does not decide the idea of a page. Borrow familiar proportions and interactions. Keep Seascape’s own assets and `system.colors`. Use white for the canvas, light gray for panels, ink for primary actions and the existing blue tokens for links, stars, icons and focus.

Help a group compare real Bradenton and Sarasota homes and reach Hostaway with its dates and guest count intact. Seascape is a small owner-operated collection. Leave out marketplace navigation, invented urgency and decorative badges.

- Let the home photograph lead. Group its name, rating and facts closely. Separate decisions with space or a thin rule before adding a panel or shadow.
- Give each decision one obvious action. Keep secondary links quiet. Use pills for search and filters, circles for floating photo controls and a persistent booking bar on phone listings.
- Reveal dates, guests, amenities and full reviews on request. Preserve the guest’s place and saved choices when a sheet or gallery closes.

## Choose the pattern

For [Idea first](docs/design/idea-first.md) work, explore original composition,
type, imagery, depth and motion before settling on components. In labeled
nonpublic prototypes, type treatments, shapes and interaction techniques
may depart from v4. Keep brand colors, authentic photography, legibility,
accessibility, performance and factual safeguards throughout. The specifications
below govern production and approved builds. A prototype changes no defaults.

1. Find the same task and viewport in the [v4 components](docs/design/v4-components.md). Reuse a fitting Seascape component where it serves the idea. Route-specific dimensions and states take precedence over generic examples, including `button-primary` above. Keep the color, accessibility, photography and trust rules here throughout.
2. Compare the rendered reference with the template, active styles and interaction states. Check the initialized view and its fallback separately. If they disagree with the spec, check the approved change and its tests before copying the difference. Flag unresolved drift.
3. For booking conventions use saved Airbnb references only. Never automate guest browsing. For other interactions choose references by the visitor’s task. Follow [design review](docs/process/design-review-workflow.md) for changes to the approved pattern.

### Guides

[Guides](docs/design/guides.md) sets the safeguards and approved treatments.
The examples below illustrate decisions. A new concept may take a different form.

- **Choosing by need:** the [Anna Maria Island area guide](https://seascape-vacations.com/guides/anna-maria-island-area-guide/) ([styles](src/css/ami-area-guide.css), #1106): unframed 16px-radius photo hero, 44px phone headline, one 48px ink action, 36px section padding, and white fact cards with a thin gray border, 12px corners and 20px padding. Let the hero grow on short phones.
- **Browsing named places:** the [phone homepage](https://seascape-vacations.com/) (#1107): stacked photo cards, bold names, a muted detail line and [filter chips](docs/design/v4-components.md) when filtering helps.
- **Choosing by the kind of day:** the [guide day look](docs/design/guide-day-look.md), selected December 23, 2026: a drawn sky, two questions and one lead answer. No page has shipped it, so its mock is the reference.

## Phone property pages (Sawyer, 2026-12-02)
For phone property pages and the phone home page, "copy Airbnb" is the spec: his two Airbnb app screen recordings (project Library) and `docs/design/v4-components.md`. Do not ask him to pick among looks for these pages; build the closest-to-Airbnb version and bring one phone check. Phone layouts apply at 700px and below; the current property mosaic and desktop listing styles apply from 701px (`src/css/property-desktop.css`). The 900px `mid` scale is not a booklet breakpoint. Photos stay real, copy and facts follow the content gate, and no platform logos, icons or fonts are copied. Ratings retain explicit Airbnb attribution in the rating/review treatment specified by `docs/design/v4-components.md`; use verified figures only.

Exception (Sawyer, 2026-12-23): all eight homes use the booking-first phone screen in `docs/design/v4-components.md`, in the current ink palette.

## Desktop home and property pages

Keep the homepage grid visible while guests change the hero manually. Property pages use the five-photo mosaic and sticky booking card from 701px.

## Current source routes
Header, footer and the desktop homepage consume v4 in `src/css/shell-v4.css` and `src/css/home-desktop.css`; the phone list combines `home-deck.css`, `trip-sheet.css` and `trip-sheet-cards.css` in that directory. Property pages use `src/css/property-phone.css` and `src/css/property-desktop.css`, with the component catalog covering reviews, sheets, maps and the current reading order. Stay collections keep their own approved layout until a separate authorized migration. A guide nobody is redesigning may still carry the old look; one whose design changes moves to v4 whole, in the same PR ([rule](docs/design/guides.md#the-whole-page-moves)):

[guides](docs/design/guides.md) · [cards](docs/design/cards-and-phone-surfaces.md) · [stay collections](docs/design/stay-collections.md) · [planning guides](docs/design/planning-guides.md) · [activity guides](docs/design/activity-guides.md) · [component patterns](docs/design/component-patterns.md) · [iconography](docs/design/iconography.md) · [guide figures](docs/design/guide-figures.md) · [chart patterns](docs/design/chart-patterns.md)

Display type is Plus Jakarta Sans 600, tight tracking, one color, no italics (self-hosted variable woff2, weights 400–800, `font-display: swap`). Instrument Serif (SIL OFL) is for the wordmark and at most one short headline per page: Regular, one color, no italics, never on booking or phone property pages. Body italics are for real emphasis in copy only. Never auto-rotate homepage scenes. Controls stay at least 44px tall. No animation may delay booking or be required to reveal essential information.

- In production, the home collection uses motion for selection, tactile depth and photo continuity. Follow [pattern motion](docs/design/pattern-motion.md) for creative exploration. New production motion beyond existing approvals requires Sawyer’s selection and a catalog record. Use browser-native CSS/Web Animations and same-origin view transitions as progressive enhancements. No loader, scroll hijacking, autoplay, custom cursor, or required animation library. The static reduced-motion and no-JavaScript paths remain complete. Standard v4 production motion: opacity and transform only; no tilt, rotate, parallax; reduced motion is instant; motion never hides the homes grid or booking controls.

## Photography is evidence
Only an actual photograph of the named property may illustrate its accommodation. A destination scene may illustrate a clearly named destination, never a failed home photo.

`properties-fallback.json` records the selected local photo, its original Hostaway URL and verification date. Local copies make the approved photography reliable for guests and offline visual tests. Recheck property identity and room/view claims before changing an image. Do not create, retouch, or replace accommodation features with generated imagery.

If an image cannot load, show a neutral named unavailable state. Never substitute the site OG image, a guide photograph, or another home. Visual proof must fail on a missing expected property image; a fallback is not a passing design baseline.

- **Editorial illustrations:** Clearly illustrated, non-location planning subjects may support guide text, as approved for the family guide on September 9, 2026. Descriptive alt text and an editorial-illustration caption. Retain real photography for property galleries, property/destination heroes, amenities, and named places; illustrations must not imply an actual rental or destination scene. The drawn sky on the [guide day look](docs/design/guide-day-look.md) may open that guide because it depicts no place.

## Trust and usability
- Facts, room layouts and policies come from canonical property data and explicitly reviewed booking-source facts. Unknown is not false or included. Quote and cancellation terms come from the current Hostaway checkout.
- Never claim universal savings, flexible cancellation, ratings, review counts or response times without supporting evidence.
- Distinguish mainland Bradenton homes from Anna Maria Island itself. Only Dockside Dreams has the waterfront dock.
- Do not label capacity matching as availability. A remembered trip or cached opening is not a valid quote.
- Use clear labels, keyboard-operable controls, visible focus, native date inputs/dialog behavior, and reduced motion. Test 390px, a narrower 375px, tablet, and desktop.
- A sticky action must not cover the form, navigation, or content. No unsolicited popup should interrupt the core guest journey.
- Exception (Sawyer, 2026-10-24): the desktop-only homepage exit-intent email signup in `src/assets/js/guest.js`, shown once per 7 days when the cursor leaves the page. Audits do not flag it.
- Keep the existing owner hub fee statement and owner names scoped to the reviewed owner material. See the owner hub brief and [owner experience](docs/design/owner-experience.md). Do not extend those fee or naming exceptions to guest pages.

Floors (the contract every change to these routes must leave true, enforced in `tests/visual/design-floors.spec.js`, `scripts/enforcement/shared-shell.test.js` and `scripts/enforcement/internal-link-floor.test.js`):
- F1 — Minimum font size: no visible text renders below 12px, on desktop or mobile, including decorative eyebrows.
- F2 — Tap targets: on mobile (393px), every link, button, input, select and summary has a hit box of at least 44×44px, except inline links inside flowing sentences.
- F3 — No overflow: the page never scrolls horizontally at 360, 375 or 393px.
- F4 — Hero contrast: on the homepage, white text over the scene photo reaches 4.5:1 (text under 24px) or 3:1 (24px and larger) for every scene, measured on rendered pixels.
- F5 — One shared shell: every built HTML page has exactly one `class="g-header"` and one `class="g-footer"`.
- F6 — Internal-link distribution: a hub page the shared shell links to stays linked from at least 70% of built pages. Editing a shared header or footer redistributes internal links across the whole site at once, and no other gate here can see it: URLs, titles, canonicals and JSON-LD stay identical, the link validator only checks that links which exist still resolve, and the visual gate's per-route pixel tolerance absorbs a footer change without a diff.

F1 and F2 apply to the whole page on guest routes (`body.guest-site`, including stay collections) and, on every other route, to the shared header, mobile menu and footer only. A converted planning guide (`body.planning-guide`) joins the whole-page scope. Other pages carry the shared shell but keep legacy body typography until any part of their design changes; then the whole page moves.

## Scales, states and forms
The `space`, `motion`, `shadow` and `breakpoints` keys in the `system:` block are the scales. How they are used, plus state rules and form patterns, live in `docs/design/scales-states-forms.md`. On the property management hub, open with one full-width real managed-home photo, then a local team introduction, a compact home directory and services before management fees. Keep fee qualifications and FAQ answers available. Link guides by topic without a second photo grid. Open the existing review form as a bottom sheet through 700px and a centered dialog above it. Keep the inline form without scripts. See [owner experience](docs/design/owner-experience.md).

The owner evaluation form is Direction A on v4 tokens (`--g-bg`, `--g-ink`, `--g-line-control`, accent button and focus, site-wide Plus Jakarta Sans).

## How this direction changes
This file records current choices, not proof they are good. See [how to revise it and design history](docs/design/direction-changes.md). A direction change is finished when the Seascape Vacations Design System in Claude has been synced from the merged commit; until then, report it as not synced.

## Retired on new surfaces
Every new Seascape-branded surface, in this repo or outside it (artifacts, prototypes, email, decks), takes colors only from `system.colors` as it stands on `origin/main`; a guide's drawn backdrop may add `system.sky` ([Guides](docs/design/guides.md)). `system.legacy` hexes are retired on new surfaces. `npm run design:check -- <file>` flags both legacy hexes and uppercase tracked eyebrows. For a surface that is not a website page (owner statement, email, document, deck), start from the generated kit in [`brand/`](brand/README.md).

Each property opens its overview with one [four-item highlight grid](docs/design/v4-components.md). Use the home's verified features in the same order at every size. Show two columns on phones and beside a narrow booking sidebar, then four across from 1050px. Keep the eight outline amenities and searchable list separate. Keep soft-clay icons in the four property highlights and the approved desktop-only home and catalog filters and card captions. Preserve the phone filter and card treatment. They do not add a color token, authorize clay surfaces elsewhere, or replace real accommodation photography.

Do not build with citron, clay, gold, cream canvas, tinted section bands, tilted postcard decks, two-tone or italic headlines, uppercase tracked eyebrows, decorative clay numerals, centered hero badge/stats strips, or native `mm/dd/yyyy` placeholders (show “Add date” in a styled field). Gold CTA replacements for leftover legacy routes: `docs/design/legacy-gold-ctas.md`. Weekly photo-card exception: [rule](docs/design/weekly-photo-card.md).
