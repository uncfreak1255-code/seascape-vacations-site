# Brief: remove calm and gentle sea-water claims

- lifecycle: active — safety repair on existing pages. Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: remove wording that calls Gulf water calm or gentle on four stay pages and three guides. Titles, descriptions and headings stay.
- persona: a family choosing a beach with children
- primary keyword: none changed; each page keeps its current queries
- secondary keywords: none changed
- audience pattern: a reader picks where to swim from what we say, so we must not promise calm water
- proof source: [National Weather Service rip current guidance](https://www.weather.gov/safety/ripcurrent-beach); lifeguard beaches as already published in `/guides/holmes-beach-vs-bradenton-beach/`
- offer claim: none; guest pages only
- required internal links: /guides/, /properties/
- CTA target: unchanged
- anti-claims: no new title or meta; no calm or safe sea-water claim; no swim invitation at Bean Point
- hypothesis: readers are not told the Gulf is calm. No ranking lift is forecast.
- primary event: the live pages show the corrected text
- guardrail event: average position of each route's top query
- entry criteria: the old wording is live
- readback window: the first regular publish that contains this change; live check due 2027-01-11
- decision rule: keep on accuracy; a problem leads to a forward correction, never restoring the old text

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| OpenSEO evidence | skipped: small safety repair on existing pages |
| Target query family | Unchanged page queries |
| Searcher intent | Informational trip planning |
| Current Seascape URL | The routes named below |
| SERP observed date | 2027-01-01 |
| SERP stale after | 2027-01-08 |
| Current proof | Source read at main; no paid SERP lookup |
| Top visible competitors | Not read; the decision rests on Seascape's own page text |
| Competitor angle | Not assessed |
| Visual/format gap | None; existing styles stay |
| Seascape gap | Pages call Gulf water calm or gentle |
| Search fit | Keep titles, descriptions and headings |
| Local/GBP proof | N/A: no local-pack or Google Business Profile claim |
| AEO/readback note | After publish, confirm the visible text and FAQ markup match |
| Recommendation | Replace each claim with a plain fact or drop it |
| Attack status | none found after named checks |
| Query variants inspected | None; truth repair |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source search of `src` for calm, gentle, shallow and safe. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Readers need no false assurance about the water |
| Design/format strategy | Reuse each page's existing markup |
| Seascape proof available | The beaches guide already warns that calm-looking water can carry a strong current |
| Tools/plugins used | Repo source search, content lint |
| Decision and reason | Sawyer listed this first on 2027-01-01 |

## Source Files Changed In This Batch

- `src/_data/seoPages.json`
- `src/guides/things-to-do-bradenton-fl.html`
- `src/guides/siesta-key-area-guide/index.html`
- `src/guides/bradenton-vs-tampa-vacation-rentals.html`

Also removed: "easy water entry" in the families answer on `/stays/bradenton-vacation-rentals-near-beaches/`, which no repo source supports.

Left as they are: `anna-maria-island-vs-siesta-key` (checked; its "calm" wording is about crowds and pace), pages that retire with PR 1397, "calmer" used about crowds or neighborhoods, and canal or river water described for boating.

## Link map

- `/guides/things-to-do-bradenton-fl/`: /guides/, /properties/
- `/guides/siesta-key-area-guide/`: /guides/, /properties/
- `/guides/bradenton-vs-tampa-vacation-rentals/`: /guides/, /properties/
