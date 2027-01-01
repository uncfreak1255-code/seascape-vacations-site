# Brief: Bean Point swim warning and a closed farm

- lifecycle: active — safety and truth repair on existing pages. Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: add the swim warning to the three pages named in site #1409, and remove Mixon Fruit Farms from `/guides/family-vacation-anna-maria-island/`, `/guides/bradenton-insider-guide/`, `/guides/bradenton-vs-sarasota-for-families/` and `/guides/things-to-do-bradenton-fl/`. Titles, descriptions, headings, booking and pricing stay put, except item 29 of the things-to-do list and the removed farm section in the insider guide.
- persona: a family planning beach days and rainy days near Bradenton
- primary keyword: none changed; each page keeps its current queries
- secondary keywords: none changed
- audience pattern: a reader drives to a place we name, so the place must be open and the water must be safe to recommend
- proof source: [Bean Point signs, no lifeguards, September 2026](https://www.mysuncoast.com/2026/09/21/warning-signs-no-lifeguards-bean-point-drowning-renews-safety-concerns-anna-maria-island/); [Mixon closure, July 2023](https://fox13news.com/news/floridas-sweetest-attraction-mixon-fruit-farms-closes-doors-after-more-than-80-years); [county page on the former farm](https://www.mymanatee.org/mixon); [Manatee Village address, hours and free admission](https://www.manateevillage.org/plan-your-visit), read 2027-01-01; [open-air museum, 1840 to 1918](https://www.mysuncoast.com/2026/07/11/manatee-village-historical-park-celebrates-50-years-with-free-community-event/)
- offer claim: none; guest pages only
- required internal links: /guides/, /properties/
- CTA target: unchanged
- anti-claims: no new title or meta; no calm or safe water claim at Bean Point; no Seascape home on Anna Maria Island
- hypothesis: readers are not sent to a closed farm or into dangerous water. No ranking lift is forecast.
- primary event: the live pages show the corrected text
- guardrail event: average position of each route's top query
- entry criteria: the old text is live on the seven pages
- readback window: the first regular publish that contains this change; live check due 2027-01-11
- decision rule: keep on accuracy; a problem leads to a forward correction, never restoring the old text

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| OpenSEO evidence | skipped: small safety and truth repair on existing pages |
| Target query family | Unchanged page queries |
| Searcher intent | Informational trip planning |
| Current Seascape URL | The seven routes named in task scope and site #1409 |
| SERP observed date | 2027-01-01 |
| SERP stale after | 2027-01-08 |
| Current proof | Source read at main `3a29c65`; no paid SERP lookup |
| Top visible competitors | Not read; the decision rests on Seascape's own page text |
| Competitor angle | Not assessed |
| Visual/format gap | None; existing styles stay |
| Seascape gap | Four guides recommend a closed farm; the three pages in #1409 name Bean Point without the swim warning |
| Search fit | Keep titles, descriptions and headings |
| Local/GBP proof | N/A: this repair makes no local-pack or Google Business Profile claim |
| AEO/readback note | After publish, confirm the visible text and the FAQ markup match |
| Recommendation | Add one warning sentence per page; remove the farm; keep the things-to-do list at 35 with a free, open, same-type attraction |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a truth repair |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source files, `bean-point-swim-safety.test.js` and the sources above. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Readers need open places and a clear swim warning |
| Design/format strategy | Reuse each page's existing markup |
| Seascape proof available | The same warning is already on the beaches guide (#1328) |
| Tools/plugins used | Repo source read, web source check, content lint |
| Decision and reason | Sawyer approved both fixes on 2027-01-01 |

## Source Files Changed In This Batch

- `src/_data/seoPages.json`
- `src/guides/anna-maria-island-vs-clearwater-beach.html`
- `src/guides/bradenton-insider-guide.html`
- `src/guides/bradenton-vs-sarasota-beaches/index.html`
- `src/guides/bradenton-vs-sarasota-for-families/index.html`
- `src/guides/family-vacation-anna-maria-island.html`
- `src/guides/things-to-do-bradenton-fl.html`
- `scripts/enforcement/bean-point-swim-safety.test.js`
- `docs/status/page-ledger-live-checks.json`
