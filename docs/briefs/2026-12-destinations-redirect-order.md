# Brief: December 2026 /destinations/ redirect order repair

Technical route repair. The `/destinations/*` catch-all in `src/_redirects` sat above the four specific `/destinations/<town>` rules. Netlify applies the first matching rule, so every old town URL went to the `/guides/` hub instead of its town area guide. This batch moves the catch-all below the town rules. No rule is added, removed or retargeted, no page changes, and no ranking claim is made.

## Content Gate Inputs

- persona: a guest or crawler arriving through an old `/destinations/<town>` URL from the previous site.
- primary keyword: Anna Maria Island, Bradenton, Sarasota and Siesta Key destination aliases.
- secondary keywords: none; this is route plumbing.
- audience pattern: older backlinks and bookmarks to the retired destination pages.
- proof source: live readback on 2026-12-17 (`/destinations/sarasota`, `/destinations/anna-maria-island/` and `/destinations/foo` all 301 to `/guides/`), the rule order in `src/_redirects`, and the new precedence test.
- required internal links: none; this is redirect plumbing, not copy or link expansion.
- CTA target: preserve each area guide's existing booking path.
- anti-claims: no rank recovery, indexation recovery or traffic lift claim.

## Why This Batch

- what changed in the data: the December guide consolidation (PR #1283) found the precedence bug while auditing guide redirects; live readback confirmed it.
- why this cluster wins now: the town-specific rules already exist and were written to send these visitors to the matching area guide; they never fired.
- what should explicitly wait: any change to the area guides themselves, and any new destination alias.

## Experiment And Readback Contract

- hypothesis: after the reorder, each old town URL lands on its town area guide in one hop, and unknown `/destinations/` paths still land on `/guides/`.
- primary event: live 301 targets match the town rules.
- guardrail event: `scripts/enforcement/destinations-redirect-order.test.js` passes, and `/destinations` plus unknown sub-paths still reach `/guides/`.
- entry criteria: live readback showing the catch-all winning for all four towns.
- readback window: immediate post-deploy route readback.
- decision rule: keep if the four towns resolve to their area guides after deploy; revert if any town or the fallback breaks. Keep-or-revert date: 2027-01-05.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | Old destination URLs for Anna Maria Island, Bradenton, Sarasota and Siesta Key. |
| Searcher intent | Reach the matching town guide instead of the generic guides hub. |
| Current Seascape URL | `/destinations/<town>` aliases in `src/_redirects`; targets are the four `/guides/<town>-area-guide/` pages. |
| SERP observed date | 2026-12-17 |
| SERP stale after | 2026-12-24 |
| Current proof | Live 301 readback on 2026-12-17; source rule order; no SERP lookup was run because no ranking question is involved. |
| Top visible competitors | Not used: route-only repair, no competitor claim. |
| Competitor angle | Not applicable; no competitor page structure is copied. |
| Visual/format gap | Not applicable: no public page or layout changes. |
| Seascape gap | Specific town redirects were shadowed by a catch-all, so visitors landed one level too general. |
| Search fit | Sends legacy town equity and visitors to the closest current page. |
| Local/GBP proof | Not applicable: no local-pack or GBP surface is touched. |
| AEO/readback note | Not applicable: redirects carry no answer content. |
| Recommendation | Move the two catch-all lines below the town rules; file size does not grow. |
| Attack status | completed |
| Query variants inspected | Each town path in slashless, trailing-slash and deep-path form, plus `/destinations`, `/destinations/` and an unknown town. |
| SERP source | None; no paid lookup was made for this route-only fix. |
| Competitor URLs inspected | None; current destination checks covered https://seascape-vacations.com/destinations/sarasota and https://seascape-vacations.com/guides/sarasota-area-guide/. |
| Content gap and Seascape answer | The gap is routing order, not missing content; the existing town guides are the answer. |
| Design/format strategy | No public copy or layout change. |
| Seascape proof available | Rule order, precedence test, live readback. |
| Tools/plugins used | Live route readback with curl, precedence test, release gate. |
| Decision and reason | Ship the reorder after release safety passes; it restores the rules' written intent. |

## Cluster In Scope

- canonical winner URL(s): `/guides/anna-maria-island-area-guide/`, `/guides/bradenton-area-guide/`, `/guides/sarasota-area-guide/`, `/guides/siesta-key-area-guide/`.
- feeder pages: none.
- aliases or retired URLs: `/destinations/<town>` and `/destinations/<town>/*` for the four towns; `/destinations` and `/destinations/*` stay as the fallback to `/guides/`.
- money destination: the existing area guides; no new money page.
- active lane: technical route repair.

## Source And Proof Constraints

- property truth needed: none.
- owner proof asset needed: none.
- claims that are off-limits: ranking, indexation, traffic or conversion claims.
- Seascape-specific proof or local experience this page can add beyond generic competitor coverage: exact route ownership and verified destination mapping.

## Page Builder Tasks

- source files likely to change: `src/_redirects` and `scripts/enforcement/destinations-redirect-order.test.js`.
- redirect or schema work: reorder two existing 301 rules; no schema or sitemap change.
- internal-link or CTA work: none.
- money CTA and downstream tracking event to verify: existing area-guide CTAs only.

## Release Gate Checklist

- routes to smoke test: `/destinations/<town>` and `/destinations/<town>/` for all four towns, `/destinations/`, and one unknown sub-path.
- commands to run: `node --test scripts/enforcement/destinations-redirect-order.test.js` and `npm run verify:release`.
- regression risks to watch: the fallback stops matching, or the edit conflicts with PR #1283's nearby redirect changes.

## Done When

- exact-head release safety passes,
- the precedence test passes and fails on the old order,
- after deploy, each town URL 301s to its area guide and unknown paths still reach `/guides/`.

## Not In Scope

- area-guide content, new aliases, or other redirect cleanup.
