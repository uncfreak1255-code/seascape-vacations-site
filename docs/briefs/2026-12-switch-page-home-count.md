# Brief: switch-page operating-set home count tracks the catalog

- lifecycle: active — accuracy repair under Sawyer's November 18 standing SEO rule (#1008). Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: replace the hardcoded `5` on `/property-management/switch-vacation-rental-management-company/` proof ledger (`Active homes in the operating set`) with the live catalog count, wire that proofStat to `catalogHomeCount`, resolve the token through `src/_data/ownerPages.js`, and extend the home-count gate so `seoPages.json` portfolio proofStats cannot hardcode a digit again. The owner lander pagination key changes from `seoPages.owner` to `ownerPages` so the oversized template does not grow. Titles, meta, H1, body copy, FAQ, routes, and settle-gated `src/property-management/index.njk` are outside this repair.
- persona: a vacation-rental owner comparing whether to switch managers and checking whether Seascape is a small local operator
- primary keyword: switch vacation rental management company
- secondary keywords: replace vacation rental manager, change property manager vacation rental
- audience pattern: an owner weighing a manager switch reads the proof ledger before the transition steps
- proof source: `src/_data/properties-fallback.json` lists eight published managed homes (Dockside Dreams, The Oasis, Sarasota Luxe, River House, Bradenton Pool Home, Pickleball Pool Home Retreat / Blue House, The Coastal, Relaxing Oasis). Villa Tessa was agreed 2026-12-17 but is not in the live catalog or Hostaway operating set yet, so the active count stays 8. CONTENT.md catalog-count rule.
- offer claim: `seascape-hub/context/owner-offer.md` section 6: a small local team that gives the home direct attention, with local operating standards visible during a switch.
- required internal links: /property-management/, /property-management/vacation-rental-management-fees-florida/
- CTA target: unchanged owner evaluation form on the switch page
- anti-claims: no portfolio size other than the catalog length; no naming competitors; no Seascape home on Anna Maria Island; no fixed direct-booking savings percent; no fee percentages or dollar amounts; do not edit settle-gated `src/property-management/index.njk`
- hypothesis: none; this is an accuracy repair, not a ranking experiment
- primary event: owner_form_submit
- guardrail event: owner_form_start
- entry criteria: live and source proof ledger on the switch page still said `5` while the catalog had 8 homes
- readback window: after the first regular production publish containing this change
- decision rule: keep when the live proof ledger shows the catalog length (currently 8) and no longer shows 5; a problem leads to a forward correction, never restoring the stale count

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | switch vacation rental management company; replace vacation rental manager |
| Searcher intent | Owner deciding whether and how to leave the current manager |
| Current Seascape URL | `/property-management/switch-vacation-rental-management-company/` |
| SERP observed date | 2026-12-24 |
| SERP stale after | 2026-12-31 |
| Current proof | Source `src/_data/seoPages.json` proofStat value `5` for `Active homes in the operating set` on 2026-12-24; catalog `properties-fallback.json` length 8. No paid SERP lookup. |
| Top visible competitors | No competitor read for this factual repair |
| Competitor angle | Not assessed; accuracy only |
| Visual/format gap | None; existing proof ledger cell is corrected in place |
| Seascape gap | The switch-page proof ledger understated the live operating set (5 vs 8) |
| Search fit | Correct the existing proofStat; title, description, H1 and body stay put |
| Local/GBP proof | Not applicable: no local-pack or GBP claim in this repair |
| AEO/readback note | After publish, fetch the live switch URL and confirm the ledger shows the catalog count, not 5 |
| Recommendation | Derive the operating-set proofStat from the catalog token so the next home launch updates automatically |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a factual correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: catalog read of `src/_data/properties-fallback.json` and source read of the switch-page proofStats in `src/_data/seoPages.json`. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Owners need an accurate small-operator footprint; the ledger now tracks the catalog |
| Design/format strategy | Keep the existing proof ledger; resolve `catalogHomeCount` at render |
| Seascape proof available | Catalog of eight published homes; CONTENT.md catalog-count rule |
| Tools/plugins used | Repo catalog read, home-count gate, build |
| Decision and reason | Correct the stale digit now under the standing SEO accuracy authority (AGENTS.md, #1008) |

## Source Files Changed In This Batch

- `src/_data/seoPages.json`
- `src/_data/ownerPages.js`
- `src/property-management/property-management.njk`
- `scripts/enforcement/home-count-word.js`
- `scripts/enforcement/home-count-derived.test.js`
- `docs/status/page-ledger-live-checks.json`
