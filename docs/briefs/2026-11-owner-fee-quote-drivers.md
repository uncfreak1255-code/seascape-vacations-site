# Brief: Publish the approved owner management fee on the hub

- lifecycle: active
- task scope: Sawyer, 2026-12-11 4:54 PM ET, lifted the 2026-11-20 ban on public fee percentages for `/property-management/`. Publish 20% of net rent for most homes, a separate $85 a month admin fee, owner-paid maintenance and deep cleans at cost, and 90/60-day notice in the standard agreement. Do not publish 17%, a monthly minimum, the onboarding fee, a $0 onboarding claim, or a contractor surcharge. Held pages in `docs/status/page-ledger.json` stay unchanged. Fee wording does not merge until Sawyer says yes. Never touch `production`.
- completion or successor: The 2026-11-20 no-number passage is historical for the hub. Merged PR #970 and the November 20 instruction remain the record of that earlier rule. Sawyer and Patrick, 2026-11-20 11:24 AM ET, still apply where this brief does not replace them: channels include Google and the direct site, and taxes are tourism and sales taxes remitted for the owner.

On 2026-12-12 Sawyer confirmed the public fee stays in the pricing section of
`/property-management/` (and the matching owner FAQ). The 48-hour revenue
review remains the lead offer. The research benchmark links to the owner
page rather than quoting Seascape's terms. No expansion to other pages or
AI discovery files was approved.

## Content Gate Inputs

- persona: Bradenton or Sarasota pool-home owner asking what management costs and what it covers
- primary keyword: vacation rental management fees Bradenton Sarasota
- secondary keywords: how much does Seascape charge to manage a vacation rental, what does full-service vacation rental management include
- audience pattern: owners and AI answer engines ask for a fee number; the quotable answer states 20% of net rent for most homes, the $85 a month admin fee, and who quotes
- proof source: Sawyer, 2026-12-11 4:54 PM ET, approved the public fee terms in the task. seascape-hub `context/owner-offer.md` section 3 remains the net-rent basis (never gross). The 2026-11-20 no-number rule is historical for this page.
- offer claim: seascape-hub/context/owner-offer.md section 3, a share of net rent, never gross. Sawyer, 2026-12-11, approved publishing 20% of net rent for most homes and a separate $85 a month admin fee on the owner hub. 17% stays unpublished.
- required internal links: /property-management/vacation-rental-management-fees-florida/, /research/owner-fee-revenue-leak-benchmark-2026/
- CTA target: existing `#owner-cta` on /property-management/
- anti-claims: no 17%, no 17-20% range, no monthly minimum, no $2,000 onboarding fee, no "$0 onboarding" claim, no contractor surcharge, no software or camera brand, no competitor name in the new fee copy, no claim that an existing home is on Anna Maria Island, no claim that every clean is guest-paid

## Why This Batch

- Sawyer decided on 2026-12-11 that `/property-management/` publishes 20% of net rent for most homes and a separate $85 a month admin fee. The 2026-11-20 no-number rule is historical for that page. It had withdrawn the 2026-11-18 "publish from 17%" instruction. 17% stays unpublished.
- Hub AEO citation plan (2026-11-04, section 2) still wants a quotable fee answer. The owner hub now gives the approved numbers and fee basis. Supporting pages can explain how to compare fees and link to the hub.
- Separate work: reconcile the written Hub guidance, fees-page title changes, and new owner URLs. Expansion stays held per `docs/status/next-batch.md`.

## Experiment And Readback Contract

- hypothesis: a clear fee answer and matching FAQ on the owner hub give owners a single place to check exact Seascape terms
- primary event: owner_primary_cta_click on /property-management/
- guardrail event: owner_form_start; submit activity alone is not demand
- entry criteria: Sawyer's December 12 hub-only decision; existing-page correction, with no new experiment or changes to offers
- readback window: existing weekly owner review, four complete weeks after publication, excluding launch day
- decision rule: keep the same fee wording in the owner hub pricing section and its FAQ; the benchmark refers readers to the hub. AI and commercial effect stay insufficient evidence until compatible observed outcomes

## Gate 0 Search And Attack Receipt

Historical November 16 search evidence for the owner hub, not a benchmark
ranking claim or a reason to expand fee publication.

| Field | Evidence |
| --- | --- |
| Target query family | vacation rental management fees Bradenton Sarasota; how much does Seascape charge to manage a vacation rental |
| Searcher intent | Owner wants a cost expectation and a scope list before requesting a quote |
| Current Seascape URL | /property-management/ |
| SERP observed date | 2026-11-16 |
| SERP stale after | 2026-11-23 |
| Current proof | 2026-11-09 Analytics read: owner_hub 43 impressions, 0 clicks; owner_money 14 impressions. Hub AEO plan 2026-11-04: Seascape named 0 of 5 on the fees prompt. Dated sample, no lift claim. |
| Top visible competitors | https://itrip.net/property-management/sarasota-bradenton, https://awning.com/airbnb-management/bradenton-florida, https://skyrun.com/blog/faq/what-do-vacation-rental-management-fees-cover/ |
| Competitor angle | Manager marketing pages quote their own percentages and list included services; Seascape does not adopt a figure |
| Visual/format gap | Keep the existing owner FAQ disclosure design; the fee answer stays the first, open item |
| Seascape gap | The 2026-11-18 draft published 17–20% and $85; 2026-11-20 forbids those numbers |
| Search fit | Existing owner money page answers the fee question with the basis and cover list, then routes to the review form |
| Local/GBP proof | Existing Bradenton/Sarasota local-team facts only; no GBP change |
| AEO/readback note | Visible FAQ text and FAQPage JSON-LD match exactly, in the partial that already emits FAQPage; no new FAQPage elsewhere |
| Recommendation | Lead the owner FAQ with the approved 20% and $85 sentences, matching FAQPage JSON-LD. Leave held ledger pages on the November 20 passage. |
| Attack status | completed |
| Query variants inspected | vacation rental management fees Bradenton Sarasota what is included |
| SERP source | Free live web search November 16, 2026; no paid rank, SERP or AI-visibility check |
| Competitor URLs inspected | https://itrip.net/property-management/sarasota-bradenton; https://awning.com/airbnb-management/bradenton-florida; https://skyrun.com/blog/faq/what-do-vacation-rental-management-fees-cover/ (search result titles and snippets only) |
| Content gap and Seascape answer | Competitors lead with a percentage; Seascape leads with the fee basis, who quotes, and the five jobs already on the owner hub |
| Design/format strategy | Retain the existing owner Waterline FAQ partial; no CSS or template change |
| Seascape proof available | Current source copy and Hub owner-offer sections 2, 3, 7; Hub DEC-2026-11-18 (net rent, never gross) |
| Tools/plugins used | Free web search, repo source reads, Hub origin/main reads, local build and tests, Playwright screenshots |
| Decision and reason | Existing hub only. Sawyer's 2026-12-11 decision publishes 20% of net rent and the $85 admin fee. 17% and the onboarding fee stay off the site. |

## Required Internal Link Map

Inventory of links each changed page already carries; not an enforced link map.

- src/_includes/partials/owner-management-faq.njk: /research/owner-fee-revenue-leak-benchmark-2026/, /property-management/vacation-rental-management-fees-florida/

## Source files changed in this batch

- `src/_includes/partials/owner-management-faq.njk`
- `src/_includes/partials/owner-fee-statement.njk`
- `src/_includes/partials/owner-fee-section.njk`
- `src/_includes/partials/owner-evaluation-form.njk`
- `src/property-management/index.njk`
- `src/_data/seoPages.json`
- `src/research/owner-fee-revenue-leak-benchmark-2026.njk`
- `scripts/recovery/validate-owner-live-surface.js`
- `scripts/enforcement/owner-acquisition.test.js`
- `scripts/enforcement/owner-fee-statement.test.js`
- `scripts/enforcement/recovery-smoke-owner.test.js`

## Copy and review contract

Draft, remove internal wording, then check voice and specificity. Approved public
copy for `/property-management/` (Sawyer, 2026-12-11): heading "Vacation rental
management fees in Bradenton and Sarasota". First two sentences: "Seascape
Vacations charges most homes a 20% management fee on net rent, not gross. A
separate admin fee of $85 a month pays for booking and accounting software."
The same two sentences are FAQ 01 and its FAQPage answer. Fees-page description
in `src/_data/seoPages.json` still uses the November 20 no-number passage.
Held ledger pages were not rewritten. `src/llms.txt` is unchanged.

## Release proof for the December 12 correction

The benchmark rendered without the fee on desktop and phone. The owner
pricing link, review call to action and owner inquiry form worked without
submitting the form. The visual gate also found stale desktop and phone
references for the owner page (#1214) and Longboat guide (#1213). Both were
already present on those releases. The [hosted baseline run](https://github.com/uncfreak1255-code/seascape-vacations-site/actions/runs/48997423581)
updated those four reference images without changing either page's source.
