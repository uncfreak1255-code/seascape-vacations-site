# Brief: five guide FAQ markups match what guests can see

- lifecycle: active — FAQ visibility repair on existing guides. Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: make FAQPage markup on `/guides/anna-maria-island-weather/`, `/guides/anna-maria-island-vs-siesta-key/`, `/guides/pet-friendly-anna-maria-island/`, `/guides/sarasota-area-guide/` and `/guides/anna-maria-island-beaches/` match visible page text, then remove those five routes from the `faq-markup-visible.test.js` exclusion list. Best-time stays excluded because PR #1327 owns that guide. Titles, meta, booking, pricing and unrelated SEO copy stay put. PR #1328 adds only `guideDayMap` on the beaches file and is not built on here.
- persona: a guest who lands from search or an AI answer and needs the same Q&A the markup quoted
- primary keyword: none changed; each guide keeps its current queries
- secondary keywords: none changed
- audience pattern: a searcher sees a quoted FAQ answer, opens the guide, and cannot find that question or that answer on the page
- proof source: built `_site` audit of the five routes on 2026-12-25 against `faq-markup-visible.test.js` helpers; Google Search Central FAQ guidelines that markup must match visible content
- offer claim: none; guest guides only
- required internal links: /guides/, /properties/
- CTA target: unchanged on every guide
- anti-claims: no new title or meta; no Seascape home on Anna Maria Island; no ordinary pets in Seascape homes; no fixed direct-booking savings; no invented snorkeling habitat details that the comparison page does not already state
- hypothesis: showing matching FAQ answers, or dropping markup the page does not show, removes a structured-data mismatch. No ranking lift is forecast.
- primary event: Search Console impressions and clicks on the five routes
- guardrail event: average position of each route's top query
- entry criteria: the five routes fail or sit outside `faq-markup-visible.test.js` while FAQPage markup claims unseen Q&As
- readback window: 28 days after the production publish that contains this change
- decision rule: keep when each remaining FAQPage question and answer is visible on the page; a problem leads to a forward correction, never restoring hidden markup

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| OpenSEO evidence | skipped: repairs FAQ visibility mismatch from a built-page audit |
| Target query family | Unchanged guide queries; this batch repairs FAQ markup and the matching visible answers |
| Searcher intent | Informational trip planning |
| Current Seascape URL | The five `/guides/` routes named in task scope |
| SERP observed date | 2026-12-25 |
| SERP stale after | 2027-01-01 |
| Current proof | Built-page audit on 2026-12-25: weather, AMI vs Siesta, pet-friendly and Sarasota hide marked-up questions; beaches shows the questions with different answers. No paid SERP lookup. |
| Top visible competitors | Not read; the decision rests on Seascape's own page text |
| Competitor angle | Not assessed |
| Visual/format gap | Weather, AMI vs Siesta and pet-friendly have no visible FAQ block for the hidden questions |
| Seascape gap | FAQPage markup quotes answers guests cannot fully see |
| Search fit | Keep titles and meta; repair markup and, where useful, show the answers |
| Local/GBP proof | N/A: this repair makes no local-pack or Google Business Profile claim |
| AEO/readback note | After publish, fetch each live URL and confirm remaining FAQ questions and answers are visible |
| Recommendation | Show useful answers already supported by the page; drop Sarasota's stale hidden tourism FAQ; align beaches markup to the visible answers |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a visibility repair |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source files, built HTML, and `faq-markup-visible.test.js`. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Guests and search systems need the same Q&A |
| Design/format strategy | Reuse each page's existing heading and paragraph styles |
| Seascape proof available | Current guide body copy, NOAA figures already on the weather guide, and the beaches FAQ already on the page |
| Tools/plugins used | Repo source read, built-page FAQ audit, content lint |
| Decision and reason | Repair the mismatch now under the standing SEO/AEO authority for existing pages |

## Per-page choice

- Weather: show the four questions. The month and water answers use plain words (Sawyer, December 25, 2026): no "proxy", station number or "NOAA normals". The table and its source note keep the exact figures. The facts are already on the page, and a short FAQ is easier to scan than dropping useful markup.
- AMI vs Siesta: keep FAQPage, which the winner-guide schema expects, and show answers taken from the current comparison. FAQ drive times use words: "35 to 40 minutes" and "10 to 15 minutes".
- Pet-friendly: keep the visible dog-friendly H2, and show the other four questions with answers already supported by the page.
- Sarasota: drop the hidden tourism FAQPage. The live page is a downtown stay page; adding those 11 old questions would make it worse.
- Beaches: keep the visible FAQ answers and set the markup to that text. No guest-facing wording change. After the 2026-12-30 restack, this branch matches main's Bean Point swim-safety answers from #1383. The swimming answer has no em dash.

## Visual baselines

Weather and AMI vs Siesta gained a visible FAQ, so their full-page pictures grew. On 2026-12-30 the `update-visual-baselines` workflow committed new `guide-weather` and `guide-ami-vs-siesta-key` screenshots for desktop and mobile.

## Source Files Changed In This Batch

- `src/guides/anna-maria-island-weather.html`
- `src/guides/anna-maria-island-vs-siesta-key.html`
- `src/guides/pet-friendly-anna-maria-island.html`
- `src/guides/sarasota-area-guide/index.html`
- `src/guides/anna-maria-island-beaches.html`
- `scripts/enforcement/faq-markup-visible.test.js`
