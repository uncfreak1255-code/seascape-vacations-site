# Brief: owner hub says who runs your home

- lifecycle: completed
- task scope: reader copy on `/property-management/` only: the hero line, the review-panel wording, the "Why" section (moved above the service list) and one new FAQ. No title, H1, layout, CSS, form field, tracking, fee, rental-price or legal wording change. Draft for Sawyer's review (#1290); it stops at a PR.
- completion or successor: Combined into #1295 with the approved single-photo layout. Track release in #1302.

## December 18 revision for #1290

Place the existing fee section after the managed homes and before the revenue review. Keep all figures, qualifications, terms, FAQ answers and schema unchanged. This revision held the broader copy for review until the December 19 decision below.

## Combined preview on #1295

Use the single-photo layout with the team explanation before services, home links before fees and the same inquiry form. The original three-column and photo-card instructions below describe #1291 only. On December 19 Sawyer approved the design, team copy and FAQ assigning roles in #1295. See #1302 for the release request. Keep #1245 redirects, noindex changes and new service text separate until its measurement hold is resolved. Retain the #1291 measurement plan when the final source is approved.

## Content Gate Inputs

- persona: an owner of a Bradenton or Sarasota pool home who has already talked to several managers and is deciding which people to trust with the house
- primary keyword: vacation rental property management (unchanged; this change does not target a new query)
- secondary keywords: none added
- audience pattern: feedback from a prospective owner call. An owner comparing managers sees the same service list on every page and wants to know who will actually handle the home.
- proof source: hub `context/owner-offer.md` section 2 (Patrick normally handles pricing; a real local person answers; proactive repair notes), section 4 (Sawyer and Patrick answer; small collection; no response-time metric) and section 7 (the named team is approved for public copy), read at `origin/main` 2026-12-17; hub `people/patrick.md` (Sawyer is the operating source of truth for home management and maintenance handling); `src/_data/ownerProofAssets.json` (no performance proof is approved, so none is used)
- offer claim: `seascape-hub/context/owner-offer.md` section 6: "A small local team that gives my home direct attention, tells me what it earned and what needs fixing before I ask, and answers the phone."
- required internal links: /about-us/, /reviews/, and every link the page already carries
- CTA target: the existing 48-hour revenue review form on the page; fields and tracking unchanged
- anti-claims: no revenue, occupancy, savings, ranking, response-time or review-count figure; no guarantee; no software or vendor name; AI is not mentioned; no claim that guest reviews name the hosts, because no approved source for that exists in `ownerProofAssets.json` and no review published on this site names either host (checked in the built site 2026-12-17); no payout date, repair-approval amount, owner-stay rule or switching promise, because those are agreement terms Sawyer has not approved for public copy

## Why This Batch

- What changed: feedback from a prospective owner call said the page reads like every other manager's and does not say why to pick Seascape.
- Why this page: it is the owner hub.
- What should wait: fee wording, the "one-page" name of the review, and any agreement term. Each is a question for Sawyer in the PR.

## Copy decisions

- Hero line: keep "homes. One local team." and lead with the outcome, without names: the two owners run it themselves, no account manager sits in between, and the owner reaches the person making the decision about the home. Sawyer asked that names not lead the page (PR #1291 review, 2026-12-17).
- "Why" section: move it above the service list so the reason to pick Seascape comes before the list every manager has. No names in the headings. Three points: you reach the people who run your home (the live wording, restored), an owner works your listing, and "We tell you before you ask" (the live wording, restored). No point promises that a named person is at the house, because that breaks when the team grows.
- Names stay where an owner checks trust: the phone line in the first "Why" point, the "meet the team" link, the review panel and the new FAQ.
- Review panel: "Send us your listing", and name Sawyer or Patrick as the reader in place of "a real Seascape person".
- FAQ: add "Who will I deal with at Seascape?" in the visible list and the FAQ schema.

## Experiment And Readback Contract

- hypothesis: an owner who sees who runs the home, before the service list, is more likely to start the review form
- primary event: `owner_primary_cta_click` and `owner_form_start` on `/property-management/`
- guardrail event: `owner_form_submit` on the same route
- entry criteria: Sawyer approves the PR; `npm run verify:release` green
- readback window: six weeks after the first production publish that contains the change
- decision rule: keep unless owner CTA clicks and form starts fall against the frozen baseline in `docs/status/page-ledger.json`; no lift means keep-no-lift

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | vacation rental property management Bradenton Sarasota (unchanged) |
| Searcher intent | choose a local manager |
| Current Seascape URL | `/property-management/` |
| SERP observed date | 2026-11-26 |
| SERP stale after | 2026-12-26 |
| Current proof | The Bradenton owner brief's SERP read of 2026-11-26: competing pages all carry a generic service list and none names who does the work. |
| Top visible competitors | See `docs/briefs/2026-11-bradenton-owner-page-refresh.md` gap table. |
| Competitor angle | Service list and a free analysis offer |
| Visual/format gap | None; existing sections are reused |
| Seascape gap | The page led with the service list and kept the two named people below it |
| Search fit | Title, H1, description and schema type are unchanged |
| Local/GBP proof | Unchanged |
| AEO/readback note | The new FAQ answer names both people and their jobs in the FAQ schema |
| Recommendation | Reorder and rewrite the existing sections; add one FAQ |
| Attack status | none found after named checks |
| Query variants inspected | None new; this is a conversion-copy change from direct owner feedback |
| SERP source | `docs/briefs/2026-11-bradenton-owner-page-refresh.md`, observed 2026-11-26 |
| Competitor URLs inspected | Named checks: current source (Hub Owner Offer and Site `origin/main` `9d32ed90`). SERP check skipped for this conversion-copy change; the last read is the 2026-11-26 one in the Bradenton owner brief. Competitor pages were not fetched because Seascape's own offer determines the claims. |
| Content gap and Seascape answer | Owners ask who will actually handle the home. The page now says two owners run it with no account manager in between, and the FAQ gives the two names and jobs. |
| Design/format strategy | Reuse the existing three-column block and FAQ list |
| Seascape proof available | Hub owner offer sections 2, 4, 6 and 7 |
| Tools/plugins used | Hub source read, built-site review search, `page-cro`, `owner-proof-integrity` |
| Decision and reason | Sawyer approved the team and FAQ wording on December 19 in the combined review. The six-week measurement starts on publication. |

## Source Files Changed In This Batch

- `src/property-management/index.njk`
- `src/_includes/partials/owner-management-faq.njk`
- `src/_includes/partials/owner-hub-why.njk`
- `src/css/owner-hub.css`
- `scripts/enforcement/owner-acquisition.test.js`
- `tests/visual/accessibility.spec.js`
