# December Site duplicate cleanup

- lifecycle: active
- persona: A guest comparing Gulf Coast towns and vacation homes.
- primary keyword: Bradenton vacation rentals
- secondary keywords: Sarasota vs Bradenton, Bradenton vs Tampa, Holmes Beach vs Bradenton Beach
- audience pattern: Guests comparing destinations, drive plans, and options for a direct stay.
- proof source: December 25 code audit, rendered guide text, and Netlify's redirect normalization documentation.
- required internal links: /guides/, /properties/
- CTA target: Existing guide and property links.
- anti-claims: No new property, pricing, availability, or ranking claims.

## Gate 0 search block

| Field | Value |
| --- | --- |
| Target query family | Bradenton vacation rentals and Gulf Coast destination comparisons. |
| Searcher intent | Compare nearby places and find a home for the trip. |
| Current Seascape URL | Existing guide routes listed in this brief. |
| SERP observed date | 2026-12-25 |
| SERP stale after | 2027-01-08 |
| Current proof | The audit found two repeated table notes, a redundant link to the same guide, and redirect pairs with matching targets and statuses. |
| Top visible competitors | Delta Vacations and Visit Florida appeared for regional Gulf Coast travel planning. |
| Competitor angle | Delta Vacations groups the region by attractions, dining, shopping and airport access. |
| Visual/format gap | Existing styled table notes already carry the same guidance as the duplicate paragraphs. |
| Seascape gap | Readers can see the same instruction or destination link twice in immediate succession. |
| Search fit | Keep the decision guidance, titles, canonical URLs and existing destinations. |
| Local/GBP proof | No listing or map changes in scope. |
| AEO/readback note | Compare rendered paragraphs and resolved links. |
| Recommendation | Remove the second copy of equivalent source and preserve existing route behavior. |
| Attack status | none found after named checks |
| Query variants inspected | Bradenton Sarasota Tampa Florida vacation rentals and regional tourism comparisons. |
| SERP source | December 25 public web search. |
| Competitor URLs inspected | Current Site source, December 25 public SERP, and the [Delta Vacations competitor page](https://www.delta.com/us/en/delta-vacations/vacation-inspiration/florida-vacations/sarasota-vacation-packages). |
| Content gap and Seascape answer | Keep the existing styled guidance and the accurate destination anchor once. |
| Design/format strategy | Preserve the guide layout and the styled note below each affected table. |
| Seascape proof available | Source audit and local rendered output. |
| Tools/plugins used | Public web search, Git, local Eleventy build and release verification. |
| Decision and reason | Remove redundant source with the confirmed matching result or a stronger retained test. |

## Source files changed in this batch

- `src/_redirects`
- `scripts/redirects/cms-probes`
- `scripts/redirects/legacy-platform-aliases`
- `src/guides/bradenton-vs-sarasota-retirement/index.html`
- `src/guides/bradenton-vs-tampa-vacation-rentals.html`
- `src/guides/holmes-beach-vs-bradenton-beach.html`

Check the rendered table notes and destination links. Validate that the ordered list of redirect rules matches after source-path trailing slash normalization and deduplication. [Netlify redirect options](https://docs.netlify.com/manage/routing/redirects/redirect-options/)
