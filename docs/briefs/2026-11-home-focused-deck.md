# Homepage focused property deck

- lifecycle: completed
- task scope: approved After A property collection on `/`; `src/index.njk`, `src/_includes/partials/home-deck-controls.njk`, `src/assets/js/home-deck.js`
- completion or successor: Source merged in #951, #965 and #1143. Native-library blocker repaired; Sawyer authorized homepage-only baseline refresh and merge when verified on November 13, 2026; photo viewer excluded; final release evidence belongs to the PR
- source files likely to change:
  - `src/index.njk`
  - `src/_includes/layouts/guest.njk`
  - `src/_includes/partials/home-deck-controls.njk`
  - `src/assets/js/home-deck.js`
  - `src/css/home-deck.css`
- persona: guest choosing a real Seascape home on desktop or phone
- primary keyword: none; UI-only on existing homepage
- secondary keywords: none
- audience pattern: browse one home, open its details or compare the collection
- proof source: Sawyer-approved After A rendered prototype, November 13, 2026; current properties data and Airbnb rating partial
- offer claim: none
- required internal links: /properties/, /properties/dockside-dreams/, existing property page links
- CTA target: each existing home.pageUrl and /properties/
- anti-claims: no new property facts, rating claims, prices or conversion claims; no SEO expansion

## Copy lane

Draft: Previous home, Next home, See all homes, Back to focused deck, Explore this home. The former mobile swipe hint was removed November 15.
Internal wording removed: no prototype labels or implementation notes reach the page.
Voice/specificity: functional control labels only; original surrounding copy unchanged.
Independent voice and rendered review remain with the parent reviewer.

## Acceptance

The approved focused cards apply on desktop. The phone homepage opens a vertical list with swipeable photos within each card. Preserve filters, trip URLs, the date sheet, all property links without JavaScript and reduced motion.
The existing homepage-controls hero contract is unchanged. No metadata, schema or
routing changes; no new search-facing claims or research requested.

## Gate 0 Search And Attack Receipt

Bounded free public context for an approved homepage UI change, not an SEO expansion or a claim of ranking/conversion lift.

| Field | Answer |
| --- | --- |
| Target query family | Bradenton Sarasota vacation rentals private pool homes; existing homepage intent unchanged. |
| Searcher intent | Guest booking: inspect real homes and open the suitable property's details. |
| Current Seascape URL | https://seascape-vacations.com/ |
| SERP observed date | 2026-11-13 |
| SERP stale after | 2026-11-20 |
| Current proof | 2026-11-13 approved After A desktop/phone reference and current source ada10a34; existing property data/rating partials. Traffic and conversion effects are unmeasured. |
| Top visible competitors | BNB Gulf Coast, Owner Direct and Suncoast Vacation appeared in the bounded public result set. This is not an ordered Google ranking report. |
| Competitor angle | Pool-home inventory, capacity/location details and direct availability or property-detail links. |
| Visual/format gap | Search extracts expose inventory and per-home facts; the Suncoast homes page describes mainland/island location and per-home details. No comparative pixel superiority is claimed from text extraction. |
| Seascape gap | Sawyer preferred the reviewed focused-card A treatment over the existing fan and asked to preserve it before further motion. This is a visitor-interface hypothesis, not a measured search deficit. |
| Search fit | Preserve homepage intent, metadata, schema, surrounding copy and existing property routes; each card still opens its real home with trip state. |
| Local/GBP proof | Not applicable: no GBP, NAP, service-area or location-claim change. |
| AEO/readback note | Not applicable: no AI-visibility claim or machine-readable discovery change. |
| Recommendation | Implement only approved A with source-backed photos/details and unchanged booking/search; hold release unless all required gates pass. |
| Attack status | completed |
| Query variants inspected | Bradenton Sarasota vacation rentals private pools; Bradenton vacation rental homes pools; Sarasota private pool vacation homes. |
| SERP source | Free websearch on 2026-11-13; no paid OpenSEO or API research. |
| Competitor URLs inspected | https://www.suncoastvacation.com/homes/ (free page extraction 2026-11-13). |
| Content gap and Seascape answer | Preserve original property facts while making one home prominent; add only functional deck controls, not new search copy or amenity claims. |
| Design/format strategy | Follow the user-approved After A reference: landscape active card, photo-only neighbors, manual controls and native phone snap. No extra scroll effects or animation library. |
| Seascape proof available | Real photos, canonical capacity/taglines, current Airbnb rating partial, existing property and comparison links. |
| Tools/plugins used | Free websearch/webfetch, existing repo design donor metadata scan, browser snapshots/screenshots and locked local build/tests. |
| Decision and reason | Proceed only with approved A in an isolated branch, maintain the rollback baseline for later experiments, and stop before production publishing. |

## December 1 maintenance: stable first paint

The dated After A geometry above is historical. The current runtime contract is DESIGN.md v4: manual desktop hero scenes, a visible home grid, and the existing phone list. Do not restore the retired focused stack from this brief.

Sawyer authorized a cache-disabled, slow-connection layout audit and cause-level repairs on December 1, 2026. At 390px and 1440px, the initial collection and hero changed geometry when their deferred scripts arrived. This maintenance renders the existing final list classes on the server, reserves the hero controls while inert, and keeps the alternate picker as a no-JavaScript fallback. It changes no visitor wording, home facts, destinations or tracking contracts. `tests/visual/layout-stability.spec.js` withholds both scripts and checks identical card/search geometry when they are released. The before/after recordings and complete route ledger are the maintenance evidence; they are not a new design experiment or proof of commercial lift.
