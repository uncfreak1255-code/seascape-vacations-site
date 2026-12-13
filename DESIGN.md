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
    ui: "Plus Jakarta Sans (self-hosted variable woff2), weights 400–800, system-ui fallback. Headings 600, tight tracking, one color, no italics. Instrument Serif remains only on the wordmark. Sawyer approved 2026-12-03."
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

## The rule in one line
**Airbnb is the default for every component on every page** (search pill, chips, cards, listing layout, booking card, forms, nav, reviews, map, sticky bars), including owner and guide pages. Seascape adds only its tokens: white canvas, Plus Jakarta Sans for UI and headings (semibold, tight tracking, one color, no italics), and ink `#1B1B1B` as the single action color (Air palette, Sawyer 2026-12-02: white base, `#F5F5F5` panels, blue `#1F6AE0` for links, blue `#2B7FFF` for stars, icons and focus only). Instrument Serif remains only on the wordmark. **Desktop property pages use the Airbnb photo mosaic + sticky booking card** (Sawyer, 2026-12-03); the page-turn booklet is retired as the default hero. Phone property pages and the phone homepage copy the Airbnb app (Sawyer 2026-12-02; see "Phone property pages" below). Component specs: [v4 components](docs/design/v4-components.md).

### Shipped references for guide design

When designing or redesigning a guide, inspect both shipped pages at phone width before sketching options. Choose the pattern that fits the reader’s decision and explain the choice in the preview. Keep the guide’s approved content and layout contract in scope.

- For a guide that helps readers **choose by need**, start with the [Anna Maria Island area guide](https://seascape-vacations.com/guides/anna-maria-island-area-guide/) ([source styles](src/css/ami-area-guide.css), #1106). Use its unframed 16px-radius photo hero, 44px phone headline and single 48px ink action using the current Air palette. Let the hero grow around its content on short phones. Sections have 36px vertical padding; white fact cards use a thin gray border, 12px corners and 20px padding. If a sticky action is appropriate, use the white bar and ink button. Apply press feedback to interactive elements and respect reduced motion.
- For a guide that helps readers **browse named places**, start with the [phone homepage](https://seascape-vacations.com/) (#1107). Adapt its stacked photo cards, bold Plus Jakarta Sans names and muted detail line to the decision at hand, such as parking or picnic shade. Use its horizontal filter chips when filtering helps. Follow the [phone list and chip specs](docs/design/v4-components.md).

## Phone property pages (Sawyer, 2026-12-02)
For phone property pages and the phone home page, "copy Airbnb" is the spec: his two Airbnb app screen recordings (project Library) and `docs/design/v4-components.md`. Do not ask him to pick among looks for these pages; build the closest-to-Airbnb version and bring one phone check. This is the only carve-out from the two-or-three-variants rule in `docs/agents/rules/design.md`; every other page still shows variants. Phone layouts apply at 700px and below; the current property mosaic and desktop listing styles apply from 701px (`src/css/property-desktop.css`). The 900px `mid` scale is not a booklet breakpoint. Photos stay real, copy and facts follow the content gate, and no platform logos, icons or fonts are copied. Ratings retain explicit Airbnb attribution in the rating/review treatment specified by `docs/design/v4-components.md`; use verified figures only.

## What changed from v3 (Sawyer, 2026-11-27 9:51 and 9:54 AM ET)
- Desktop homepage: v3 layout with Plus Jakarta Sans 600 display headings. “Flip through homes” becomes a manual hero scene control (Airbnb solid white prev/next circles, bottom dots, visually hidden “Home N of 8”, 250ms crossfade). The homes grid stays visible.
- Desktop property page: Airbnb listing pattern — compact title, 5-photo mosaic, sticky white booking card (Sawyer, 2026-12-03). The booklet is no longer the default hero.
- Phone homepage: first built as live layout with tokens only (#1104; email signup right after the home cards). Since #1146 it follows the Airbnb app look; current code and `docs/design/v4-components.md` are the spec, not this line.
- Phone property page: Airbnb listing pattern with a sticky “Add dates for prices / Check availability” bar (ink pill, not pink).
- Fonts and accent: Plus Jakarta Sans headings and body (Sawyer approved 2026-12-03; replaces Inter ALL-SANS from 2026-11-28), `#1B1B1B` accent (Air palette, 2026-12-02; replaces teal `#173D42`). Instrument Serif stays on the wordmark only.

## This PR (shell + desktop homepage) — historical, 2026-11 (the phone home layout lines here were superseded by #1146)
PR 1 shipped the law, CSS custom properties, Inter, and the lint palette. This PR restyles the shared header and footer, and the desktop homepage (manual inset hero, search pill, chips, 4-across cards, owner split). Phone homepage keeps its live layout. Property, owner and guide page layouts stay for later PRs. Visual baselines will change; refresh them on a `codex/*` or `claude/*` branch (Mac-only workflow).

## Diagnosis
v3 (and Waterline) had title-slide sections, too many colors, skeuomorphic gimmicks (the booklet was briefly an intentional exception, retired as the default on 2026-12-03), extreme type contrast with Poppins, the legacy guide template, and inconsistent radii and spacing.

## Keep
The wordmark, the real-photography-only rule, the named pictured home, the F1–F6 floors, the trust and usability rules, no fee %, ranges or minimums, the Hostaway handoff, and the phone home list.

## Product promise
Help a group choose one of the real homes, understand the details that could change its choice, and arrive at Hostaway with dates and guest count intact. Seascape is a small, owner-operated collection in Bradenton and Sarasota. Do not make it look like an island-wide resort or an unlimited marketplace.

## Current source routes
Header, footer and the desktop homepage consume v4 in `src/css/shell-v4.css` and `src/css/home-desktop.css`; the phone home list uses `src/css/home-deck.css`. Property pages use `src/css/property-phone.css` and `src/css/property-desktop.css`, with the component catalog covering reviews, sheets, maps and the current reading order. The approved listing, font and hero-control changes in #1148/#1152/#1154/#1158/#1160 supersede their earlier descriptions; #1150's phone design carve-out remains. Stay collections and guides retain their own approved content/layout contracts until a separate authorized migration:

[homepage controls](docs/design/homepage-controls.md) · [home deck](docs/design/home-focused-deck.md) · [cards](docs/design/cards-and-phone-surfaces.md) · [stay collections](docs/design/stay-collections.md) · [planning guides](docs/design/planning-guides.md) · [activity guides](docs/design/activity-guides.md) · [component patterns](docs/design/component-patterns.md) · [iconography](docs/design/iconography.md) · [guide figures](docs/design/guide-figures.md) · [chart patterns](docs/design/chart-patterns.md)

Display type is Plus Jakarta Sans 600, tight tracking, one color, no italics (self-hosted variable woff2, weights 400–800, `font-display: swap`). Instrument Serif remains only on the wordmark (SIL OFL). Body italics are for real emphasis in copy only. Never auto-rotate homepage scenes. Controls stay at least 44px tall. No animation may delay booking or be required to reveal essential information.

- Motion has three jobs: identify a newly selected home, give the collection tactile depth, and connect its photo to the detail page; a catalog pattern Sawyer selected adds [its recorded motion](docs/design/pattern-motion.md). Use browser-native CSS/Web Animations and same-origin view transitions as progressive enhancements. No loader, scroll hijacking, autoplay, custom cursor, or required animation library. The static reduced-motion and no-JavaScript paths remain complete. v4 also: opacity and transform only; no tilt, rotate, parallax; reduced motion is instant; motion never hides the homes grid or booking controls.

## Photography is evidence
Only an actual photograph of the named property may illustrate its accommodation. A destination scene may illustrate a clearly named destination, never a failed home photo.

`properties-fallback.json` records the selected local photo, its original Hostaway URL and verification date. Local copies make the approved photography reliable for guests and offline visual tests. Recheck property identity and room/view claims before changing an image. Do not create, retouch, or replace accommodation features with generated imagery.

If an image cannot load, show a neutral named unavailable state. Never substitute the site OG image, a guide photograph, or another home. Visual proof must fail on a missing expected property image; a fallback is not a passing design baseline.

- **Editorial illustrations:** Clearly illustrated, non-location planning subjects may support guide text, as approved for the family guide on September 9, 2026. Descriptive alt text and an editorial-illustration caption. Retain real photography for property galleries, property/destination heroes, amenities, and named places; illustrations must not imply an actual rental or destination scene.

## Trust and usability
- Facts, room layouts and policies come from canonical property data and explicitly reviewed booking-source facts. Unknown is not false or included. Quote and cancellation terms come from the current Hostaway checkout.
- Never claim universal savings, flexible cancellation, ratings, review counts or response times without supporting evidence.
- Distinguish mainland Bradenton homes from Anna Maria Island itself. Only Dockside Dreams has the waterfront dock.
- Do not label capacity matching as availability. A remembered trip or cached opening is not a valid quote.
- Use clear labels, keyboard-operable controls, visible focus, native date inputs/dialog behavior, and reduced motion. Test 390px, a narrower 375px, tablet, and desktop.
- A sticky action must not cover the form, navigation, or content. No unsolicited popup should interrupt the core guest journey.
- Exception (Sawyer, 2026-10-24): the desktop-only homepage exit-intent email signup in `src/assets/js/guest.js`, shown once per 7 days when the cursor leaves the page. Audits do not flag it.
- No fee percentages, ranges or minimums in public copy. Never name Patrick.

Floors (the contract every change to these routes must leave true, enforced in `tests/visual/design-floors.spec.js`, `scripts/enforcement/shared-shell.test.js` and `scripts/enforcement/internal-link-floor.test.js`):
- F1 — Minimum font size: no visible text renders below 12px, on desktop or mobile, including decorative eyebrows.
- F2 — Tap targets: on mobile (393px), every link, button, input, select and summary has a hit box of at least 44×44px, except inline links inside flowing sentences.
- F3 — No overflow: the page never scrolls horizontally at 360, 375 or 393px.
- F4 — Hero contrast: on the homepage, white text over the scene photo reaches 4.5:1 (text under 24px) or 3:1 (24px and larger) for every scene, measured on rendered pixels.
- F5 — One shared shell: every built HTML page has exactly one `class="g-header"` and one `class="g-footer"`.
- F6 — Internal-link distribution: a hub page the shared shell links to stays linked from at least 70% of built pages. Editing a shared header or footer redistributes internal links across the whole site at once, and no other gate here can see it: URLs, titles, canonicals and JSON-LD stay identical, the link validator only checks that links which exist still resolve, and the visual gate's per-route pixel tolerance absorbs a footer change without a diff.

F1 and F2 apply to the whole page on guest routes (`body.guest-site`, including stay collections) and, on every other route, to the shared header, mobile menu and footer only. A converted planning guide (`body.planning-guide`) joins the whole-page scope. Other pages carry the shared shell but keep legacy body typography until redesigned.

## Scales, states and forms
The `space`, `motion`, `shadow` and `breakpoints` keys in the `system:` block are the scales. How they are used, plus state rules and form patterns, live in `docs/design/scales-states-forms.md`. The owner evaluation form is Direction A on v4 tokens (`--g-bg`, `--g-ink`, `--g-line-control`, accent button and focus, site-wide Plus Jakarta Sans).

## How this direction changes
This file records current choices, not proof they are good. How to revise it lives in `docs/design/direction-changes.md`.

## Retired on new surfaces
Every new Seascape-branded surface, in this repo or outside it (artifacts, prototypes, email, decks), takes colors only from `system.colors` as it stands on `origin/main`. `system.legacy` hexes are retired on new surfaces. `npm run design:check -- <file>` flags both legacy hexes and uppercase tracked eyebrows.

The existing soft-clay highlight icon assets approved in #1152 are limited to property highlights. They do not add a color token, authorize clay surfaces elsewhere, or replace real accommodation photography.

Do not build with citron, clay, gold, cream canvas, tinted section bands, tilted postcard decks, two-tone or italic headlines, uppercase tracked eyebrows, decorative clay numerals, centered hero badge/stats strips, or native `mm/dd/yyyy` placeholders (show “Add date” in a styled field). Gold CTA replacements for leftover legacy routes: `docs/design/legacy-gold-ctas.md`. Weekly photo-card exception: [rule](docs/design/weekly-photo-card.md).

## Migration history (not current delivery status)
1. Tokens in `guest-fonts.css` / `guest.css` and the design-lint palette (PR 1, shipped).
2. Shell (this PR).
3. Phone home token pass (historical; layout since changed by #1146; live list; ink selected chips; no cream).
4. Desktop homepage (this PR).
5. Property pages: desktop mosaic + sticky booking card and phone listing pattern.
6. Owner pages and forms.
7. Guides, one at a time.
