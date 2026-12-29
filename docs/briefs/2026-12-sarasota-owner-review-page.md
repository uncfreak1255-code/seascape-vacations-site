# Brief: Sarasota owner page shows a review before asking for one (2026-12-26)

- lifecycle: active
- pull request: #1376
- task scope: redesign the body of the existing owner page `/property-management/airbnb-management-services-sarasota/`. Same URL, title, meta description, structured data, FAQ answers, form name, form fields and tracking events. Every other owner lander keeps the shared template.
- approval: Sawyer, 2026-12-26, in a Claude session. He liked the owner review sent to Kris, asked for owner pages designed that well, saw a rendered preview, rejected a blue and yellow version ("i dont like the blue and yellow tbh"), and picked the pale-sky version ("soft sky is fine."). He merges. The approved preview stood in for the idea-first judge step, which was not run.

## Content Gate Inputs

- persona: owner of a Sarasota home already on Airbnb, self-managing or unhappy with a manager, comparing two or three local managers on a phone
- primary keyword: airbnb management sarasota
- secondary keywords: airbnb property management sarasota; airbnb management sarasota florida
- audience pattern: comparison shopper who has heard "free review" before and cannot tell what one is worth
- proof source: `src/_data/properties-fallback.json` (Sarasota Luxe photos, their order, bedrooms and beds, read 2026-12-26); the existing `seoPages.json` entry for this route; the owner hub's published team roles; Airbnb's published host fee, already on this page
- offer claim: the one-page review, usually within 48 hours; Sawyer and Patrick answer the phone (`seascape-hub/context/owner-offer.md` section 7, as already published on this route)
- required internal links: /property-management/vacation-rental-management-sarasota/, /property-management/vacation-rental-management-fees-florida/, /property-management/switch-from-airbnb-self-manage/, /property-management/switch-vacation-rental-management-company/, /property-management/vacation-rental-licensing-florida/
- CTA target: `#owner-cta`, the existing owner evaluation form on the page
- anti-claims: no Seascape fee amount on this page (Sawyer, 2026-12-12, #1217; it links to the hub's fee section); no earnings, click-rate, occupancy or booking result; no count of homes; no claim that the pool photo performs better, only that we would test it; no city rule stated as applying to every address

## Idea

This turns "send us your listing for a free review" into seeing one. The page asks which of two
photos of the same house you would click, then shows a one-page review of Sarasota Luxe, a home
Seascape manages, whose pool-at-dusk photo sat tenth of twelve on our own site.

The photo order is dated in the copy (December 26, 2026), so moving that photo later does not make
the page wrong.

## Experiment And Readback Contract

- hypothesis: an owner who sees a specific review is more likely to ask for one than an owner who is only told about it. This is a direction, not a forecast; the page draws a handful of visits a month.
- primary event: `owner_primary_cta_click` on this route
- guardrail event: `owner_form_start` and `owner_form_submit` on this route, plus average position for "airbnb management sarasota"
- entry criteria: `npm run verify:release` green, browser checks green, Sawyer merges
- readback window: 42 days from the first production publish that contains the change
- decision rule: keep unless the form breaks, or the lead query loses 3 or more average positions against the baseline on complete, final days after a recrawl. Flat clicks are keep-no-lift.

## Gate 0 Search And Attack Receipt

| Field | Answer |
| --- | --- |
| Target query family | airbnb management sarasota; airbnb property management sarasota |
| Searcher intent | Commercial comparison by an owner choosing a local manager |
| Current Seascape URL | `/property-management/airbnb-management-services-sarasota/` |
| Current proof | Search Console, 2026-09-26 to 2026-12-25, read 2026-12-26 in the signed-in property: this URL 5 clicks, 1,535 impressions, average position 16.4. Queries: "airbnb management sarasota" 180 impressions at 12.7, "airbnb property management sarasota" 94 at 8.8, "airbnb management sarasota florida" 77 at 9.9, 0 clicks each |
| Search fit | Existing page, most-shown owner page on the site; improve in place |
| Seascape gap | The page asked for a listing and never showed what comes back |
| Decision and reason | Redesign the body; leave title, description and FAQ answers alone so the search text stays comparable. The visible headline keeps "Airbnb management in Sarasota" |
| SERP observed date | 2026-12-26 |
| SERP stale after | 2027-01-02 |
| Attack status | completed |
| Query variants inspected | "airbnb management sarasota"; "airbnb property management company Sarasota FL fees" |
| SERP source | Claude WebSearch (US), 2026-12-26, two queries. It is a general web search, not a Google rank check; Search Console above is the rank evidence |
| Competitor URLs inspected | Fetched: `https://skyrun.com/sarasota/management/` (copy retrieved 2026-12-26). Search excerpt only: `https://awning.com/airbnb-management/sarasota-florida`, `https://awning.com/post/top-airbnb-management-sarasota-fl`, `https://www.airroi.com/airbnb-data/united-states/florida/sarasota/management-companies`, `https://onefinebnb.com/airbnb-management-fl-sarasota` |
| Top visible competitors | Data and list pages (AirROI, Airbtics, One Fine BnB), national managers (Awning, SkyRun), Airbnb's own co-host pages |
| Competitor angle | Lists rank companies by revenue, rating and fee. SkyRun leads with an earnings estimate form and promises more earnings and bookings, and states no fee |
| Content gap and Seascape answer | SkyRun offers a free analysis and shows no sample of it. Seascape answer: show the one-page review itself, on a home we manage, before asking for the owner's listing |
| Visual/format gap | The page read is a claim list with a form. Ours is two real photos to choose between and a marked-up photo strip |
| Design/format strategy | One interaction (pick a cover photo), one exhibit (the review), then fees, team, FAQ and form. The photo strip opens the existing photo viewer |
| Seascape proof available | Sarasota Luxe photographs, photo order and bedrooms from canonical property data; no performance figure |
| Local/GBP proof | No Google Business Profile change |
| AEO/readback note | FAQ text and FAQ markup are unchanged; no AI-citation claim is made |
| Tools/plugins used | Search Console in Sawyer's signed-in browser, WebSearch, WebFetch. No paid lookup, no Hostaway call |
| Recommendation | Ship the body redesign on the existing URL and read it back after 42 days |
| Concurrent changes | The #926 search-text row on this route closes as `replaced` when this merges (one verdict per page, `docs/status/page-ledger.md`) |

## Source Files Changed In This Batch

- `src/_includes/partials/owner-sarasota-review.njk`, `src/css/owner-sarasota-review.css`
- `src/property-management/property-management.njk` (one branch on `landerPartial`), `src/_includes/partials/owner-default-steps.njk` (moved, unchanged)
- `src/_includes/partials/owner-evaluation-form.njk` (optional `collapseOptional`; fields unchanged)
- `src/assets/js/photo-lightbox.js` (an opener may be a link and may name the photo to start on), used by the photo strip after Sawyer asked "am i supposed to be able to click through these photos ?"
- `src/_data/seoPages.json` (`landerPartial` on this entry), `DESIGN.md` (two sky tints)

## Required Internal Link Map

- src/property-management/property-management.njk: /property-management/vacation-rental-management-fees-florida/, /property-management/switch-vacation-rental-management-company/, /property-management/vacation-rental-licensing-florida/

## No personal names (December 26, 2026)

Sawyer reviewed the preview and said he does not like using his and Patrick's names. The page says "we", "one of us" or "the two owners" in the hero, the team section and the FAQ, visible and in schema. Other pages keep their wording until he decides on them.
