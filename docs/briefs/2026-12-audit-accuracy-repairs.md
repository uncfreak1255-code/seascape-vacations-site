# December Site audit accuracy repairs

- lifecycle: active
- persona: A Gulf Coast guest choosing a home and planning outings.
- primary keyword: Florida Gulf Coast vacation rentals
- secondary keywords: Sarasota vacation rentals with pools, Bradenton Beach area guide, Anna Maria Island for families
- audience pattern: Guests comparing exact home features, local transport and weather before selecting dates.
- required internal links: /guides/anna-maria-island-area-guide/, /properties/
- proof source: The December 25 audit of Site main at `88d22349`, rendered locally with property fixtures. Guest rules and home facts come from the current property catalog and house rules.
- CTA target: Existing property details, date checks and guide links.
- anti-claims: No guaranteed availability, pricing, rating, travel time, or outcome.

## Gate 0 search block

| Field | Value |
| --- | --- |
| Target query family | Gulf Coast summer stays, Bradenton and Sarasota homes, and Anna Maria Island family activities. |
| Searcher intent | Choose a home and confirm what works for the group, where to go, and how to get there. |
| Current Seascape URL | Existing routes documented below. |
| SERP observed date | 2026-12-25 |
| SERP stale after | 2027-01-08 |
| Current proof | December 25 local build of main at `88d22349` reproduced the unsafe storm copy, static availability and stay highlights. Analytics were outside this accuracy repair. |
| Top visible competitors | Island Real Estate and FloridaRentals.com appeared in the December 25 destination and rental search. |
| Competitor angle | Island Real Estate explains how to choose a home. FloridaRentals.com includes neighborhood details and the fare-free trolley. |
| Visual/format gap | None evaluated for this repair. Keep the existing layouts. |
| Seascape gap | Incorrect weather advice, policy and property claims, and contradictory structured data. |
| Search fit | Keep existing URLs and let guests compare property facts and dates on the current booking path. |
| Local/GBP proof | Not applicable to this repair because it changes no business listings or map-pack configuration. |
| AEO/readback note | Reread rendered FAQs, guide schema and the redirect file. No citation or search-performance claim. |
| Recommendation | Correct the verified defects and preserve site and booking intent. |
| Attack status | none found after named checks |
| Query variants inspected | Gulf Coast summer storms and pool safety, family activities on Anna Maria Island, and Gulf Coast five-bedroom rentals. |
| SERP source | December 25 public web results for local planning and comparison sources. |
| Competitor URLs inspected | Current Site source, public SERP, and the competitor page [Island Real Estate's home selection guide](https://www.amisland.com/ten-tips-on-how-to-choose-your-vacation-rental/). |
| Content gap and Seascape answer | Replace wrong defaults and dated assertions with catalog-backed facts or clear source links. |
| Design/format strategy | Existing site shell, cards, headings and navigation. |
| Seascape proof available | Pinned render, property catalog, pool heat policy, and local release checks. |
| Tools/plugins used | Public web search, Git source, local Eleventy build and release verification. |
| OpenSEO evidence | skipped: factual and safety corrections only, no search change |
| Decision and reason | Address guest safety and accuracy first. Ranking changes and growth experiments are outside the task. |

## Source files changed in this batch

- `src/_data/seoPages.json`
- `src/_redirects`
- `scripts/redirects/legacy-platform-aliases`
- `src/_includes/partials/stay-itemlist-jsonld.njk`
- `src/_includes/partials/stay-supporting-actions.njk`
- `src/guides/bradenton-beach-area-guide/index.html`
- `src/guides/anna-maria-city.html`
- `src/guides/anna-maria-island-area-guide/index.html`
- `src/guides/anna-maria-island-beaches.html`
- `src/guides/anna-maria-island-vs-siesta-key.html`
- `src/guides/bradenton-insider-guide.html`
- `src/guides/bradenton-vs-sarasota-beaches/index.html`
- `src/guides/bradenton-vs-sarasota-for-families/index.html`
- `src/guides/family-vacation-anna-maria-island.html`
- `src/guides/holmes-beach-vs-bradenton-beach.html`
- `src/guides/is-anna-maria-island-worth-visiting.html`
- `src/guides/siesta-key-vs-anna-maria-island-families.html`
- `src/guides/where-to-stay-near-anna-maria-island/index.html`

## Fact sources

- Bean Point, checked December 29, 2026: [AMI Sun year in review](https://amisun.com/anna-maria-the-year-in-review-4/) (sign wording, and the vetoed no-swim ordinance) and [The Islander](https://www.islander.org/2025/09/am-exempts-some-property-owners-from-bean-point-no-swim-order/) (August 2025 deaths). The city's 2026 ordinance list shows no newer swim rule by title.
- Lifeguard beaches and hours: [Manatee County beach safety](https://www.mymanatee.org/departments/public_safety/marine_rescue/beach_safety)
- Three drownings near Bean Point, two on August 9 and one on August 31, 2025: [Herald-Tribune](https://www.heraldtribune.com/story/news/local/2025/09/05/anna-maria-island-posts-no-swim-signs-at-bean-point-beach/85975171007/)
- Beach flags and rip currents: [Manatee County beach conditions](https://www.mymanatee.org/services-and-amenities/service-listing/service-details/check-beach-conditions)
- [National Weather Service lightning guidance](https://www.weather.gov/safety/lightning-tips)
- [Manatee County Route 5](https://www.mymanatee.org/services-and-amenities/service-listing/service-details/ride-route-5-anna-maria-island-trolley)
- [Florida FWC visitor license rules](https://myfwc.com/license/recreational/visitors/)
- `src/_data/properties-fallback.json` and `src/_data/poolHeatPolicy.json`

The December 26 review also found that `/stays/beach-wedding-vacation-rentals-florida/` advertised an after-party at the rental despite its existing no-parties FAQ. Describe the homes as overnight lodging and direct guests to a separate event venue. The house rules and guest limits stay in effect.

Verify the built summer, pool, group, wedding and guide routes, the guest-facing links, and the compiled redirect order. Run `npm run verify:release`.

## Bean Point swim safety (December 29, 2026)

Several guides and stay pages sent children or weak swimmers into the water at Bean Point, or called it calm. Replace that with the posted warning, point swimmers to the beaches with lifeguards, and say to stay out on a red flag. The guides listed above also stop promising calm or shallow water at other island beaches, because conditions change. Where they suggest swimming, they point to a beach with lifeguards or to the flag. This is a safety correction, not a search change: titles, descriptions and URLs stay the same.

## Visual verification

The accuracy repairs change the visible trolley and fishing guidance on the family guide and remove unsupported rating and travel-time claims from the stay booking cards. The [hosted before-and-after proof](https://github.com/uncfreak1255-code/seascape-vacations-site/actions/runs/52056053062/artifacts/17954249548) covers desktop and mobile baselines for these four routes:

- `/guides/siesta-key-vs-anna-maria-island-families/`
- `/stays/bradenton-vacation-rentals-near-beaches/`
- `/stays/family-vacation-rentals-anna-maria-island/`
- `/stays/fishing-vacation-rentals-bradenton/`

The eight committed baselines match the hosted artifact. The local comparison passed all eight after the refresh. Verify the same routes in the hosted visual gate before merging.
