# Seascape Vacations — Design System (v4)

The design system for **Seascape Vacations**, a small owner-operated collection of pool homes in Bradenton and Sarasota on Florida's Gulf Coast, ten to fifteen minutes from Anna Maria Island.

- Website: seascape-vacations.com
- Phone: (941) 704-8545
- Guests book direct; quotes, fees and cancellation terms come from the Hostaway checkout, never from the site.

This project is **generated from the repository**, not authored here. Synced {{SYNC_DATE}} from `uncfreak1255-code/seascape-vacations-site` commit `{{COMMIT}}` by `scripts/design/design-sync/build.js`. Edit the repo, re-run the build, push with DesignSync. Hand edits here are overwritten by the next sync.

## Source of truth

| Repo file | Role |
| --- | --- |
| `DESIGN.md` (copied to `waterline/DESIGN.md`) | The visual law: tokens, product promise, photography rules, floors F1 to F6, button treatments, direction decisions |
| `src/css/base.css`, `src/css/guest.css`, `src/css/motion.css`, `src/css/arrival.css`, `src/css/catalog.css`, `src/css/catalog-card.css`, `src/css/about.css`, `src/css/property-gallery.css`, `src/css/property-sheets.css`, `src/css/owner.css`, `src/css/planning-guide.css`, `src/css/guide-v4.css`, `src/css/comparison-guide.css`, `src/css/activity-guide.css`, `src/css/trip-sheet.css` + `src/css/trip-sheet-cards.css`, `src/css/shell-v4.css`, `src/css/home-deck.css`, `src/css/home-desktop.css` (copied to `waterline/`; the two trip-sheet files join into `trip-sheet.css` as the site ships them) | The live stylesheets the guest routes, owner pages and converted guides ship; `trip-sheet.css` holds the phone rules (700px and narrower); `shell-v4.css` is concatenated into `/css/guest.css` |
| `src/_includes/partials/guest-*.njk`, `src/_includes/layouts/guest.njk` | The shared shell and guest components; the cards use their built output |
| `src/css/property-desktop.css`, `property-phone.css`, `property-sheets.css` | The booking panel and phone bar cards read these at build time, as a property page loads them |
| `src/css/island-locator.css` (copied to `waterline/`), `src/_includes/partials/island-locator.njk` | A catalog piece no page uses yet; its cards render the partial with sample places. Rules: "Island locator" in `waterline/component-patterns.md` |
| `src/css/fact-strip.css` (copied to `waterline/`), `src/_includes/partials/fact-strip.njk` | A catalog piece no page uses yet; its cards render the partial with sample facts. Rules: "Fact strip" in `waterline/component-patterns.md` |
| `src/css/disclosure.css` (copied to `waterline/`), `src/_includes/partials/disclosure.njk` | A catalog piece no page uses yet; its cards render the partial with sample prose. Rules: "Disclosure" in `waterline/component-patterns.md` |
| `src/css/photo-lightbox.css` (copied to `waterline/`), `src/_includes/partials/photo-lightbox.njk`, `src/assets/js/photo-lightbox.js` | A catalog piece no page uses yet; its cards render the partial with sample rooms and run the real script. Rules: `waterline/photo-lightbox.md` |
| `src/assets/fonts/` (copied to `waterline/fonts/`) | Self-hosted Plus Jakarta Sans and Instrument Serif (SIL OFL); Poppins files remain for guides not yet moved |
| `docs/design/*.md` linked from `DESIGN.md`, and the docs beside them that those link (copied to `waterline/`) | The rules `DESIGN.md` points to, including `cards-and-phone-surfaces.md` (phones, 700px and narrower) |
| `docs/process/design-review-workflow.md` | How a design becomes a change on the site |
| `docs/style/writing-style-guide.md` | Editorial entry point; companion `voice.md`, `banned-patterns.md`, `approved-examples.md` and `would-they-repeat-it.md` (how good the writing has to be) are copied beside it |

## Folder map

```
.
├── SKILL.md                     agent entrypoint: quick contract + what is current
├── README.md                    this file
├── styles.css                   token entry point -> waterline/tokens.css
├── waterline/                   CURRENT SYSTEM (v4; the folder keeps its older name)
│   ├── DESIGN.md                verbatim visual law
│   ├── tokens.css               generated CSS custom properties (--wl-*)
│   ├── fonts.css, fonts/        self-hosted faces
│   ├── base.css, guest.css, motion.css, arrival.css, catalog.css, catalog-card.css,
│   │   about.css, property-gallery.css, owner.css, planning-guide.css, guide-v4.css, comparison-guide.css, activity-guide.css,
│   │   trip-sheet.css (phone rules, 700px and narrower), island-locator.css, fact-strip.css, disclosure.css and photo-lightbox.css (pieces no page uses yet)
│   ├── shell.html               the real shared header + footer markup
│   ├── cards-and-phone-surfaces.md and every other docs/design rule DESIGN.md links, plus the docs those link (photo-lightbox.md)
│   ├── design-review-workflow.md
│   ├── design-rules.md          the repo's Design rules (variants, lean UI, shell-edit link floor)
│   ├── writing-style-guide.md
│   └── voice.md, banned-patterns.md, approved-examples.md
├── preview/                     cards for the Design System pane (real markup + real CSS)
│   ├── colors-brand, colors-retired
│   ├── type-display, type-body
│   ├── buttons, nav, nav-mobile, form-fields, booking-panel, sticky-cta, phone-surfaces
│   ├── property-card, postcard-collection, scene-hero, footer
│   ├── island-locator, island-locator-phone   (catalog piece, not on any page)
│   ├── fact-strip, fact-strip-phone, fact-panel, fact-panel-phone   (catalog piece, not on any page)
│   ├── disclosure, disclosure-phone   (catalog piece, not on any page)
│   ├── photo-lightbox, photo-lightbox-mid, photo-lightbox-phone   (catalog piece, not on any page)
│   ├── guide-day-look, guide-day-look-phone   (selected guide look, not on any page)
│   ├── logo, radii, spacing, rules-floors
│   └── voice, iconography       (unchanged from before; still valid)
├── assets/                      PNG logos and site photography for email, slides, PDF
└── uploads/                     Sawyer's uploaded logo files and reference screenshots
```

Mocks do not live in this project. Start a new design, attach this system, and build there; an approved mock is copied into the repo under `docs/mockups/` as the implementation contract. Files Claude Design writes into this project during a chat (`waterline/components/`, `live-mockup/`, extra cards) are removed by the next sync.

The pre-Waterline layers that used to live here (v1 `colors_and_type.css`, v2 `design-system/`, `ui_kits/`, `explorations/`, `live-mockup/`, `handoff/`) were removed on 2026-09-16 so nothing old can leak into a mock. A full export of the project as it stood before that (150 files) is kept outside this project.

## v4 in one screen

**Idea first.** Before layout or components, decide what the page does for a worried person: `waterline/idea-first.md`. Use it for new pages, redesigns, guides, the owner form, emails and decks. Skip it for booking, calendars, checkout, phone property pages, the phone home page and small fixes. Choose the approach yourself. Past favorites are examples. A quiet idea can win.

**Product promise.** Help a group choose one of the real homes, understand the details that could change its choice, and arrive at Hostaway with dates and guest count intact. Seascape is small and owner-operated. Airbnb is the default for booking and basic controls, not for the idea of a page; Seascape keeps its own assets and colors.

**Color.** White `#FFFFFF` canvas. Light gray `#F5F5F5` panels. Near-black `#1B1B1B` text and primary buttons. Muted `#5F6368` supporting text. Dividers `#E4E4E4`, control borders `#8A9396`. Blue `#1F6AE0` for links; blue `#2B7FFF` for stars, icons and focus, never text. The cream, teal, gold, clay and citron looks are retired.

**Production type.** Plus Jakarta Sans 600 for headings, tight tracking, one color, no italics (h1 `clamp(44px,5vw,72px)`, -0.03em, 1.08). Plus Jakarta Sans for body and controls. No uppercase tracked eyebrows on new surfaces. Instrument Serif is for the wordmark and at most one short headline per page (Regular, one color, no italics). Floor F1: nothing below 12px.

**Production shape and space.** Buttons 4px, controls 8px, cards 12px, features 16px, pills for search and filters. A component's own spec in `waterline/v4-components.md` wins over these. Separate with space or a thin rule before adding a panel or shadow. Controls are at least 44px tall.

**Guides.** Follow `waterline/guides.md`. The drawn sky and two questions in `waterline/guide-day-look.md` are one example. See the `guide-day-look` card. Use the fresh judge review. Sawyer merges the winning PR after seeing the pictures and recording.

**Phones, 700px and narrower.** These override the shape rules above on phones only: photos 16px corners with a 1px neutral inner outline, panels 20px, buttons and fields 12px, small toggles (Compare, chips, the header phone button) are pills, and the search pill, Compare and the header phone button sit on a soft shadow ring instead of an outline, field text 16px, cards press to `scale(0.98)` in 160ms (off under reduced motion). Rules in `waterline/cards-and-phone-surfaces.md`; CSS in the phone blocks of `waterline/trip-sheet.css`; see the `phone-surfaces` card.

**Photography is evidence.** Only an actual photograph of the named property may illustrate it. A destination scene may illustrate a clearly named destination. No generated, retouched or substituted rooms. A missing image shows a neutral named unavailable state, never another home.

**Motion.** Explore original treatments in labeled nonpublic prototypes. Follow `waterline/pattern-motion.md` for production approval. Keep delivery browser-native and progressive. Never auto-rotate or delay booking. Reduced-motion and no-JavaScript paths stay complete.

**Trust.** Facts from canonical property data; unknown is not false. No universal savings, flexible-cancellation, rating or response-time claims without evidence. Capacity matching is not availability. Bradenton mainland is not Anna Maria Island; only Dockside Dreams has the dock.

## Content fundamentals

Start public copy with `waterline/CONTENT.md`. Tone is laid out in `waterline/writing-style-guide.md`. The distilled rules:

The maintained rules are in that entry point and its sibling `voice.md`,
`banned-patterns.md`, and `approved-examples.md`. Answer the reader's decision
first, use practical specifics supported by evidence, and name the tradeoff.
Do not invent local experience or fill proof, sentence or CTA quotas. Examples
illustrate editorial patterns; verify facts and confirm public-use approval before reuse. Repository briefs
and content-quality gates still govern public-page implementation.

## Adding an idea

Sawyer often finds a component, animation or guide idea elsewhere. Save it in the repository's component catalog (`docs/design/component-patterns.md`), not here, because the next sync overwrites hand edits. Record the link, what to borrow, where it could help, its license and its limits, with the status `reference`. A working preview makes it `explored`; Sawyer's named choice makes it `selected`. Follow `waterline/guides.md` for a judge’s guide-specific selection. Otherwise only a `selected` or `implemented` entry may go on a page. New motion beyond approved behavior needs Sawyer’s selection and a catalog record. The next sync brings the catalog here.

## Using this system

For a mock of an existing pattern, start from the component cards; they are the site's real markup and CSS, so class names carry over. Link `waterline/fonts.css`, `waterline/base.css`, `waterline/guest.css` and `waterline/shell-v4.css`, in that order (plus `arrival.css`, `trip-sheet.css`, `home-deck.css` then `home-desktop.css` for the homepage, `catalog.css` and `catalog-card.css` for the catalog, `property-gallery.css` for a property page, `about.css` for the about page, `owner.css` for the owner pages, or `planning-guide.css` for a planning guide `comparison-guide.css` for a comparison guide, or `activity-guide.css` for an activity guide), put `class="guest-site"` on `body` (a planning guide uses `class="guest-shell planning-guide"` instead; a converted comparison adds `comparison-guide`, an activity guide adds `activity-guide`), and use the live photo URLs the cards use. For an email, slide or PDF, use the tokens in `waterline/tokens.css` and the type and button rules above; the PNG logos in `assets/` are for those surfaces, never the site header.

Once Sawyer approves a design here, it is the implementation contract for the site change. Implementation follows `waterline/design-review-workflow.md`, is proven with Playwright at 393px and desktop, and names any deviation before it ships. New patterns change `DESIGN.md` in the repo first; this project follows on the next sync.
