# Rainy Day C: guest plans and Coastal dates

- lifecycle: completed
- task scope: Publish Sawyer’s approved, copy-cleaned C on src/guides/rainy-day-activities-bradenton-sarasota.html. Approval November 2, 2026: “ship it and publish it if its ready”.
- mutation owner and sole merger: Codex, this Rainy Day release task.
- completion or successor: Source merged in #858 and #1143. Replaces only the Rainy Day B presentation from PR823; retain its historical brief as provenance. Source merge and live publication need separate evidence.

## Content Gate Inputs

- persona: A guest choosing something to do during rain in Sarasota or Bradenton.
- primary keyword: rainy day activities Sarasota Bradenton, unchanged.
- secondary keywords: indoor activities Sarasota; indoor activities Bradenton, unchanged.
- audience pattern: Choose a short shower, rainy afternoon or afternoon in; compare outings and consider a real Bradenton rental with an indoor game room.
- proof source: November 2 approved local C and its 47 copy edits, current Site main90c1cfbb, canonical properties-fallback.json Coastal photo08 and guideStayHere data; prior saved OpenSEO research retained in the local preview. Free November2 public search and Visit Sarasota/Lucky Strike official pages; no paid checks.
- required internal links: /properties/coastal-stay/#check-availability, /properties/, /stays/bradenton-vacation-rentals-near-beaches/, /stays/siesta-key-area-vacation-rentals/
- CTA target: The Coastal’s native dates section; retain guide_property_check_dates_click at guide_stay_here and guide_book_direct_click at bottom_cta/sticky_book_bar with the existing click identity and campaign continuity.
- anti-claims: No invented amenities, availability, prices, savings, travel times, owner claims or measured conversion/ranking lift. No on-island Seascape inventory claim.
- hypothesis: A useful rain-plan selector and early matching rental may help readers reach property dates. This is a design hypothesis, not a new instrumented experiment.
- primary event: Existing guide_property_check_dates_click and guide_book_direct_click, scoped to the existing guide and placement dimensions.
- guardrail event: Existing property arrivals and booking handoffs remain intact; QA traffic is excluded. No new event, collector or pilot setting.
- entry criteria: Match approved C; preserve four held guides, source/SEO facts and live tracking; pass release, responsive, accessibility, native visual and exact-head review gates.
- readback window: Analytics may compare compatible complete seven-day and 28-day post-publication windows. Exclude launch day, disclose this concurrent change and thin/unknown coverage. No new schedule.
- decision rule: Technical keep requires verified behavior and facts. Commercial impact remains insufficient evidence until Analytics supplies compatible counts and denominators; no claimed booking lift from a click test.

## Approved implementation

Keep C’s title/answer, three mutually exclusive choices, contextual suggestions, real game-room photograph, early dynamic stay-here card, collapsible complete six-row table, full article, contents rail and Coastal dates controls. Retain shared production scripts and forms. Use Waterline tokens and native browser controls without dependencies. All suggestions remain readable without JavaScript; controls progressively enhance them. Use the current official name Lucky Strike Bradenton in the bowling paragraph, a factual correction to the approved preview’s Bowlero name.

The four other pilot guides and their stay-card entries remain unchanged. The Friday pilot, Analytics collection/settings and next-batch decision are outside this release. Record the release as a concurrent change if an outcome is evaluated; do not attribute it to the pilot.

## Boundary acceptance — written before production implementation

Must not break: canonical/title/meta/robots, Article identity, all six activity venue/location/cost rows, source and related-stay links, property facts/photo identity, legacy event/placement identities and click lineage, exactly one GA4 initializer/shared shell, keyboard/mobile behavior, full article access and the four held guide/config bytes. FAQ schema must match the edited visible answers; Article modified date may reflect this copy update. No preview noindex, form blocking or telemetry stubs may ship.

The independent expected behavior is Sawyer’s reviewed C and the old source at90c1cfbb. Observe the old guide fail a selector-presence check, then verify all three states, no-JavaScript access and guide-to-Coastal lineage in real browser tests. Compare metadata, six table rows and held files with the original; review desktop/mobile pixels, run the native release/visual gates and reject a wrong destination or mismatched property photo. Rollback target90c1cfbb for the affected paths; use the owning release route if dates, facts, telemetry or layout regresses.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Existing rainy day activities Sarasota Bradenton; no keyword expansion. |
| Searcher intent | Guide/research with a relevant direct-booking destination. |
| Current Seascape URL | /guides/rainy-day-activities-bradenton-sarasota/ |
| SERP observed date | 2026-11-02 |
| SERP stale after | 2026-11-09 |
| Current proof | November2 local C browser/copy-pass receipts; main90c1cfbb source and canonical Coastal facts. Earlier Analytics/OpenSEO selection is historical context; no fresh commercial counts or lift are asserted here. |
| Top visible competitors | Visit Sarasota County, SRQ Weekly, All Sarasota and Eat Play SWFL in the free public query read; this is search sampling, not an audited Google ranking. |
| Competitor angle | Indoor venue lists, activity photographs and interest-based sections. |
| Visual/format gap | Match useful real imagery; answer differently with three practical rain plans and a relevant rental. No unsupported charts or scores. |
| Seascape gap | Existing copy uses awkward internal language; property dates arrive late in the article. |
| Search fit | Keep the existing canonical answer and search intent; help guests choose an outing and reach The Coastal without a new page. |
| Local/GBP proof | Not applicable: no GBP, NAP, local-pack or location-ownership change. |
| AEO/readback note | Retain the direct answer and complete semantic table; align existing FAQ schema. No new AI visibility claim or paid collection. |
| Recommendation | Improve only this approved existing guide using C and natural copy. |
| Attack status | completed |
| Query variants inspected | rainy day activities Sarasota Bradenton indoor; exact Lucky Strike/Bowlero Bradenton official identity check. |
| SERP source | Free public search November2; not a paid OpenSEO check. |
| Competitor URLs inspected | https://www.visitsarasota.com/article/rainy-day-fun-sarasota ; https://srqweekly.com/guides/indoor-activities/ (November2 preview research). |
| Content gap and Seascape answer | Clear short-shower/afternoon/home advice with a verified game-room home and native dates destination. |
| Design/format strategy | Approved C utility-first selector, photograph, early stay card, complete table and full reading body. |
| Seascape proof available | Canonical Coastal photo08, 3 bedrooms/2 baths/sleeps10, pool, hot tub and air-conditioned game room with pool table. |
| Tools/plugins used | Local saved OpenSEO context from preview, free web reads, native source/build/browser checks and Site design specialist/critic workflow. |
| Decision and reason | Sawyer approved cleaned-up C and explicit publication; no new priority or expansion decision. |

## Source and verification

- source files likely to change: src/guides/rainy-day-activities-bradenton-sarasota.html, src/css/rainy-day.css, src/assets/js/rainy-day.js, src/_data/guideStayHere.json, src/_includes/partials/guide-stay-here.njk
- Supporting work: activity design contract and focused selector/booking/metadata tests; intended Rainy Day screenshot baselines only.
- Visible copy lane: approved draft, internal wording removed, voice/specificity pass completed locally; independent Voice Editor verdict required before push.
- Acceptance: full verify:release, test:visual, relevant e2e guide handoffs, current-head review, guarded merge, approved production workflow, Netlify revision and live smoke/readback.
- Not in scope: other guides, pilot changes, SEO expansion, paid checks, new dependencies, measurement repairs, jobs or sends.

## December 1 maintenance: stable initial rendering

Sawyer requested a complete slow-connection, cache-disabled layout-shift audit and cause-level repairs at phone and desktop widths on December 1, 2026. This maintenance keeps the approved C's copy, selected rainy-afternoon result, links, facts and settled design. It does not refresh the historical search receipt above or claim commercial lift.

The before scan reproduced the planner collapsing from all three results to one when its deferred script arrived. The head flag and blocking page stylesheet now paint the selected result and reserve the choice controls before that script runs. Without JavaScript, every suggestion remains readable and the controls remain hidden. `tests/visual/layout-stability.spec.js` holds the script back and compares the result's geometry across initialization; `tests/visual/rainy-day-plan.spec.js` verifies all three interactive choices and the no-JavaScript fallback. The broader audit's cache-disabled measurements and before/after recordings belong to this maintenance task, not the earlier design experiment.
