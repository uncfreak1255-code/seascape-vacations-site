# Family collection: verified homes and property-specific amenities

- lifecycle: completed
- completion or successor: Source merged in #841.
- approved scope: bounded factual and named-home correction on an existing collection for the October31 growth review package; Sawyer approved normal publication on October31,2026
- persona: family choosing a private-pool rental near Anna Maria Island
- primary keyword: family vacation rentals near Anna Maria Island
- secondary keywords: Bradenton private pool homes, Bradenton Pool Home
- audience pattern: compare a named home, sleeping capacity, mainland location and pool details before checking dates
- proof source: current src/_data/properties-fallback.json and existing property pages; saved OpenSEO report55dd2f8a-677d-447b-b1f8-5b632494ee91, October31, from October27 AI cohort
- required internal links: /properties/bradenton-pool-home/, /properties/dockside-dreams/, /properties/the-oasis/
- CTA target: existing property cards and their booking actions
- anti-claims: no blanket pool-safety fencing/alarm guarantees, no free baby-equipment assurance, no on-island Seascape homes, no fixed drives or guaranteed savings, no pool heat included
- hypothesis: explicit factual home identities and the missing relevant home help guests and AI answers connect family needs to real bookable properties
- primary event: stay_view_property_click with actual property identity
- guardrail event: booking_engine_handoff and existing property booking actions
- entry criteria: Sawyer-approved local existing-page trial and verified inaccurate blanket assurances; no expansion or live experiment start
- readback window: existing weekly review, then four complete weeks after actual authorized publication; frozen AI cohort only
- decision rule: technical keep if facts, original routing and guest actions pass; recommendation and booking lift remain insufficient evidence until compatible observed outcomes
- Source files changed in this batch:
  - `src/_data/seoPages.json`
    Only vacationer entry family-vacation-rentals-anna-maria-island; all other entries byte-equivalent after parsing.

## Gate 0 — existing collection repair

| Field | Evidence |
| --- | --- |
| Target query family | family vacation rentals private pool near Anna Maria Island |
| Searcher intent | Choose a family home and check dates |
| Current Seascape URL | /stays/family-vacation-rentals-anna-maria-island/ |
| SERP observed date | 2026-10-31 |
| SERP stale after | 2026-11-07 |
| Current proof | October31 saved AI source comparison:0/10 mentions/citations across two family/private-pool prompts in October27 cohort; not all AI conversations. Current Site entry omits Bradenton Pool Home and contains unsupported blanket pool-safety and free baby-equipment claims. |
| Top visible competitors | SuncoastVacation homes collection and Bay to Beach House family page; no tracked rank claim |
| Competitor angle | Named properties, capacity, bedrooms, location and pool facts rather than generic family adjectives |
| Visual/format gap | Retain existing Waterline collection and native property cards; no new layout or asset |
| Seascape gap | Missing relevant existing home and blanket amenity assertions |
| Search fit | Repair the existing family collection and its exact property cards; no new URL, snippet rewrite or island-location claim |
| Local/GBP proof | Canonical Bradenton property facts; no GBP action |
| AEO/readback note | Factual home identities in visible body and matching existing generated FAQ data; sample citations are not recommendation lift |
| Recommendation | Add Bradenton Pool Home, clarify property-specific amenities and mainland geography; preserve all metadata and original booking routes |
| Attack status | completed |
| Query variants inspected | Anna Maria Island family vacation rentals private pool Bradenton homes; two frozen family/private-pool prompts from saved report |
| SERP source | Native free web search and saved local OpenSEO AI source comparison; no paid check |
| Competitor URLs inspected | https://www.suncoastvacation.com/homes/ and https://www.baytobeachhouse.com/family read October31,2026; saved report55dd2f8a-677d-447b-b1f8-5b632494ee91 read completely,20050bytes; no new competitor performance/pricing claim |
| Content gap and Seascape answer | Identify Bradenton Pool Home3BR/sleeps10, Dockside4BR/sleeps12, Oasis5BR/sleeps16 with property links; clarify equipment and pool protection vary |
| Design/format strategy | Existing collection template, existing cards and native FAQ, real existing photography |
| Seascape proof available | Canonical property rows and property pages, frozen collection HTML and JSON entry; unchanged-entry comparison |
| Tools/plugins used | Local OpenSEO saved report, free web search, existing Site build and Playwright |
| Decision and reason | Preview bounded truthful repairs; no lift claim, gate override, held guide edit or new tracking implementation |

## Preservation and outcome ownership

Use the same coordinator, worktree, publishing hold, existing handoff and measurement contract as the companion Dolphins brief. All other SEO data entries and all four held guide sources must remain unchanged. Retain title, descriptions, canonical/robots, OG/Twitter, original property cards/hrefs and tracking; add one verified home/card. FAQ schema changes follow the visible answers through the existing template. Pool heat wording remains untouched. Original image/alt pairs remain; the added card uses that home's own source photography. Freeze baseline at publication, exclude partial launch day, reuse existing pilot/cohort and do not change schedules or buy research. Paid checks and sends remain excluded.

## Publication reconciliation — October31,2026

PR #839 merged as696f0abf185630596d01a50554f6747cc66602c2 after this local preview. Preserve its separately approved four-home comparison, exact links, bed/pool/pet tradeoffs, FAQs and card order verbatim. This package adds only the already-reviewed mainland drive label; it does not restore the superseded five-card draft. The current regression is scripts/enforcement/stay-facts-derived.test.js; the package browser check must still reach Bradenton Pool Home and listing487798. Compare unrelated entries against current main, not the superseded preview.
