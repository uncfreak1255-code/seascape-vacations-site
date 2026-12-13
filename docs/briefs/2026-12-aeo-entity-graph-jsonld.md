# Brief: Existing-page AEO entity graph JSON-LD repair

- lifecycle: active
- task scope: Fix conflicting Organization/LocalBusiness/WebSite/VacationRental JSON-LD so the live site emits one canonical entity graph. No public copy rewrite. No expansion batch. No robots or crawler-policy change.
- completion or successor: Record the merged PR number when this source change lands.

## Content Gate Inputs

- persona: Traveler or owner asking an AI assistant or search engine who Seascape Vacations is and which homes it manages.
- primary keyword: Seascape Vacations Bradenton; Seascape Vacations reviews
- secondary keywords: Bradenton vacation rental management; Anna Maria Island vacation rental company
- audience pattern: Entity-resolution and answer-engine consumers reading existing pages.
- proof source: Live HTML audit on 2026-12-04 (~12:57–1:02 PM ET, rechecked ~1:03 PM ET) against `origin/main` `883ebb8fa52f7505dd14f36a42f25a289c185423`; canonical NAP in `src/_data/site.json`.
- required internal links: /properties/, /guides/
- CTA target: Preserve existing booking and owner CTAs.
- anti-claims: No ranking, citation, fee-percent, aggregateRating/reviewCount, or invented coordinates. No new visible copy. Do not invent opening hours.

## Required Internal Link Map

Preserve existing on-page links only (schema repair; no new link work).

- src/guides/anna-maria-island-beaches.html: /properties/, /guides/shelling-guide-florida/
- src/guides/anna-maria-island-noise-ordinance-guide.html: /properties/, /guides/
- src/guides/best-restaurants-anna-maria-island.html: /stays/anniversary-trip-rentals-florida/, /guides/family-vacation-anna-maria-island/
- src/guides/best-waterfront-restaurants-with-boat-dock.html: /properties/, /guides/
- src/guides/bradenton-insider-guide.html: /guides/, /properties/
- src/guides/bradenton-vs-tampa-vacation-rentals.html: /properties/, /guides/
- src/guides/do-you-need-a-car-anna-maria-island.html: /stays/work-from-home-vacation-rentals-florida/, /stays/anna-maria-island-vacation-rentals/
- src/guides/family-vacation-anna-maria-island.html: /properties/, /stays/babymoon-vacation-rentals-florida/
- src/guides/fishing-guide-anna-maria-sarasota.html: /guides/best-restaurants-anna-maria-island/, /guides/best-time-visit-anna-maria-island/
- src/guides/flights-to-anna-maria-island/index.html: /guides/srq-airport-to-anna-maria-island/, /guides/how-to-get-to-anna-maria-island/
- src/guides/how-to-get-to-anna-maria-island.html: /guides/bradenton-area-guide/, /guides/sarasota-area-guide/
- src/guides/siesta-key-beach-guide.html: /guides/shelling-guide-florida/, /guides/dolphins-manatees-bradenton/
- src/guides/snowbirds-guide-extended-stays-florida.html: /stays/snowbird-rentals-florida-gulf-coast/, /stays/extended-stay-vacation-rentals-florida/
- src/guides/srq-airport-to-anna-maria-island.html: /properties/, /stays/anna-maria-island-vacation-rentals/
- src/guides/where-to-stay-near-anna-maria-island/index.html: /guides/best-waterfront-restaurants-with-boat-dock/, /properties/dockside-dreams/

## Why This Batch

- Live pages emitted conflicting Organization/LocalBusiness nodes under the same `@id`, guide/research pages omitted the canonical org node, homepage WebSite lacked a stable `@id`, Article publisher/author often redeclared thin Organization objects, stay ItemLists used `#vacation-rental` while property pages used `#rental`, and several guides shipped unverified 24/7 `openingHoursSpecification`.
- This is an existing-page AEO defect fix under standing SEO authority for entity clarity. `docs/status/next-batch.md` remains `fresh but below threshold`; no expansion batch.
- Visual redesign, robots.txt, training-crawler policy, and public copy name changes wait.

## Experiment And Readback Contract

- hypothesis: One canonical org/website graph with matching VacationRental `@id` fragments reduces entity confusion for answer engines without changing visible copy.
- primary event: none claimed; schema integrity only.
- guardrail event: none claimed; keep NAP and property facts identical to `site.json` / property data.
- entry criteria: Live HTML audit evidence dated 2026-12-04 plus source confirmation on `883ebb8f`.
- readback window: after production publish, re-fetch homepage, `/reviews/`, one guide, one research page, one property, and one stay ItemList for schema agreement.
- decision rule: keep if built and live JSON-LD agree on `#organization`, `#website`, and `#rental`; revert through PR if a conflicting business node returns.

## Gate 0 — Existing-page structured-data correction

| Field | Read |
| --- | --- |
| Target query family | Seascape Vacations brand/entity; Seascape Vacations reviews; Bradenton vacation rental manager. |
| Searcher intent | Resolve which Seascape business this is, contact facts, and which homes it manages. |
| Current Seascape URL | `/`; `/reviews/`; `/about-us/`; `/guides/best-time-visit-anna-maria-island/`; `/research/`; property and stay pages that emit VacationRental. |
| SERP observed date | 2026-12-04 |
| SERP stale after | 2026-12-11 |
| Current proof | Live HTML audit 2026-12-04 on seascape-vacations.com: `/reviews/` redeclared `#organization` as LocalBusiness+Organization with wider areaServed and no logo; homepage emitted an extra LocalBusiness without `@id`/postalCode and WebSite without `@id`; guide example `/guides/best-time-visit-anna-maria-island/` omitted `#organization` and shipped a conflicting LocalBusiness with 24/7 hours; `/about-us/` added a thin Organization beside the canonical node; stay ItemLists used `#vacation-rental` while property pages used `#rental`. Source confirmed on `883ebb8f`. |
| Top visible competitors | Not a ranking rewrite. Brand-entity competitors named in `site.json` disambiguatingDescription (Miramar Beach resort, Whidbey Island rental, Lewes/NC lookalikes) remain the confusion set. |
| Competitor angle | Same-name vacation rental and resort entities elsewhere; Seascape needs one consistent NAP graph. |
| Visual/format gap | None. No visible layout or copy change. |
| Seascape gap | Conflicting JSON-LD copies of the same business and split VacationRental ids make extraction unreliable. |
| Search fit | Keep existing URLs. Repair entity graph only so the current pages remain the brand and inventory sources. |
| Local/GBP proof | Not applicable: this is site JSON-LD alignment to `site.json`, not a GBP mutation. |
| AEO/readback note | Existing-page entity repair only. After publish, re-fetch the audited routes and confirm one `#organization` NAP node, `#website` on the homepage, guide/research org coverage, and unified `#rental` VacationRental ids. No citation-lift claim. |
| Recommendation | Ship the schema-only entity-graph repair; leave public copy and robots policy unchanged. |
| Attack status | none found after named checks |
| Query variants inspected | Seascape Vacations Bradenton; Seascape Vacations reviews; Seascape Vacations Anna Maria Island |
| SERP source | Live HTML source audit on 2026-12-04 (site JSON-LD), plus repo source inspection of templates and `site.json` on `883ebb8f`. No paid SERP tool. |
| Competitor URLs inspected | source check of `src/_data/site.json` sameAs and disambiguatingDescription; SERP competitor-page check not required for this schema integrity repair; competitor-page check deferred because this is not a ranking rewrite |
| Content gap and Seascape answer | Competitors are not the issue; Seascape's own markup disagreed with itself. Canonical answer stays the `site.json` NAP and property facts. |
| Design/format strategy | No visible change. JSON-LD and includes only. |
| Seascape proof available | `src/_data/site.json` NAP; `organization-schema.njk`; live HTML audit 2026-12-04; property coordinates only where already present. |
| Tools/plugins used | Live HTML audit evidence, repo Grep/Glob, Eleventy build, `npm run verify:jsonld`, entity-graph consistency tests. No paid tool. |
| Decision and reason | Ship the smallest correct schema repair now. Reversible. Uses only verified NAP and existing property facts. |

## Cluster In Scope

- canonical winner URL(s): existing homepage, reviews, about, guides, research, property, and stay templates
- feeder pages: none new
- aliases or retired URLs: none
- money destination: unchanged
- active lane: existing-page AEO/schema integrity (not an expansion batch)

## Source And Proof Constraints

- property truth needed: use existing latitudes/longitudes only; Relaxing Oasis uses area-level Hostaway coordinates rounded to two decimals (added 2026-12-13 after Search Console reported `Missing field "geo"`)
- owner proof asset needed: none
- claims that are off-limits: fee percents, aggregateRating/reviewCount, invented hours, invented coordinates, robots/training-crawler policy, public copy name rewrites
- Seascape-specific proof: canonical `#organization` node from `site.json`

## Page Builder Tasks

- source files likely to change: `src/_includes/partials/organization-schema.njk` consumers; guide/research/stay/property schema templates; `src/index.njk`; `src/reviews/index.njk`; `src/about-us/index.njk`; guide layouts; enforcement tests; `eleventy.config.js` org fallback
- redirect or schema work: schema only; unify VacationRental `@id` to `#rental`
- internal-link or CTA work: none
- money CTA and downstream tracking event to verify: none

### Source Files Changed

- `src/_includes/partials/stay-itemlist-jsonld.njk`
- `src/_includes/partials/stay-article-jsonld.njk`
- `src/_includes/layouts/guide-planning.njk`
- `src/_includes/layouts/guide-field-journal.njk`
- `src/_includes/layouts/guide-decision-ledger.njk`
- `src/_includes/layouts/guide-activity.njk`
- `src/_includes/layouts/guide-comparison.njk`
- `src/index.njk`
- `src/reviews/index.njk`
- `src/about-us/index.njk`
- `src/guides/` (LocalBusiness removal; organization include; publisher/author `@id` refs)
- `src/research/` (organization include; publisher/worksFor `@id` refs)
- `src/property-management/index.njk`
- `src/property-management/property-management.njk`
- `eleventy.config.js`
- `scripts/enforcement/entity-graph-consistency.test.js`
- `scripts/enforcement/reviews-page.test.js`
- `scripts/enforcement/metadata-integrity.test.js`

## Voice Editor Checklist

- no public copy rewrite
- leave Sawyer/Patrick names in body and FAQ JSON-LD unchanged
- keep NAP identical to `site.json`

## Release Gate Checklist

- routes to smoke: `/`, `/reviews/`, `/about-us/`, `/guides/best-time-visit-anna-maria-island/`, `/guides/anna-maria-island-vs-clearwater-beach/`, `/research/`, `/properties/dockside-dreams/`, `/properties/relaxing-oasis/`, `/stays/bradenton-vacation-rentals-near-beaches/`
- commands: `npm run build`; `npm run verify:jsonld`; `node --test scripts/enforcement/entity-graph-consistency.test.js scripts/enforcement/entity-schema-coverage.test.js scripts/enforcement/reviews-page.test.js scripts/enforcement/metadata-integrity.test.js`; `npm run verify:release`
- regression risks: duplicate org nodes, broken front-matter YAML, stay/property `@id` drift

## Done When

- built pages agree on `#organization` NAP
- homepage WebSite uses `#website`
- guides/research include the canonical org node
- VacationRental ids use `#rental` only
- Relaxing Oasis publishes VacationRental from area-level (two-decimal) coordinates, never invented or exact ones
- entity-graph consistency test and `verify:jsonld` pass
