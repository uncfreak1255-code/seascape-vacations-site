# Brief: About page home count tracks the catalog

- lifecycle: active — accuracy repair under Sawyer's November 18 standing SEO rule (#1008). Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: replace the hardcoded "eight" in `/about-us/` "We manage eight vacation homes" with the live catalog count via `properties | length | numberWord`, and make the home-count gate read through HTML so a count wrapped in a link cannot hide again. Title, meta, H1, other About copy, routes, and schema stay put.
- persona: a guest or owner checking who runs Seascape and how many homes the local team manages
- primary keyword: seascape vacations about
- secondary keywords: seascape vacations bradenton, local vacation rental manager
- audience pattern: a reader opens About to confirm the operator is local and small
- proof source: `src/_data/properties-fallback.json` lists eight published managed homes. CONTENT.md catalog-count rule. Same class as #705, #1014 and #1334.
- offer claim: not owner-lane
- required internal links: /properties/, /reviews/
- CTA target: unchanged About page links to properties and reviews
- anti-claims: no portfolio size other than the catalog length; no Seascape home on Anna Maria Island; no numeric Google rating; keep the Miramar Beach resort distinction
- hypothesis: none; this is an accuracy repair, not a ranking experiment
- primary event: none
- guardrail event: none
- entry criteria: About source still said "eight vacation homes" inside a link, which the home-count patterns did not see
- readback window: after the first regular production publish containing this change
- decision rule: keep when the live About sentence shows the catalog length (currently eight) derived from source; a problem leads to a forward correction, never restoring a hardcoded digit

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | seascape vacations about; local vacation rental manager |
| Searcher intent | Confirm who operates the homes and that the team is local |
| Current Seascape URL | `/about-us/` |
| SERP observed date | 2026-12-24 |
| SERP stale after | 2026-12-31 |
| Current proof | Source `src/about-us/index.njk` on 2026-12-24 still hardcodes "eight vacation homes" inside a properties link; catalog length is 8. No paid SERP lookup. |
| Top visible competitors | No competitor read for this factual repair |
| Competitor angle | Not assessed; accuracy only |
| Visual/format gap | None; the existing sentence stays, only the count source changes |
| Seascape gap | The About count could drift from the catalog the way llms.txt (#1014) and the switch ledger (#1334) already did |
| Search fit | Keep the existing About URL and sentence; do not retitle |
| Local/GBP proof | Not applicable: no local-pack or GBP claim in this repair |
| AEO/readback note | After publish, fetch `/about-us/` and confirm the sentence still names the catalog count |
| Recommendation | Derive the About count from the catalog and scan reader-visible text, not raw markup |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a factual correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: catalog read of `src/_data/properties-fallback.json` and source read of `src/about-us/index.njk`. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Readers need the same home count the catalog publishes |
| Design/format strategy | Keep the existing About sentence and properties link |
| Seascape proof available | Catalog of eight published homes; CONTENT.md catalog-count rule |
| Tools/plugins used | Repo catalog read, home-count gate, build |
| Decision and reason | Correct the hardcoded count now under the standing SEO accuracy authority (AGENTS.md, #1008) |

## Source Files Changed In This Batch

- `src/about-us/index.njk`
- `scripts/enforcement/home-count-word.js`
- `scripts/enforcement/home-count-derived.test.js`
- `scripts/enforcement/service-area-truth.test.js`
