# Brief: One pool-heat source for stay pages and AI files

- lifecycle: active. Source correction for Site #1249; set to completed with the PR number before merge.
- scope approved: Sawyer, December 14, 2026: "apply that #1238 wording to the 26 stay pages and both AI files".
- persona: Guest comparing pool homes who wants to know what pool heat costs before booking.
- primary keyword: vacation rentals with heated pool
- secondary keywords: Bradenton heated pool rental, pool heat cost vacation rental, Gulf Coast pool home
- audience pattern: A guest reading a stay page, or an AI answer built from our files, then opening checkout.
- proof source: Sawyer's approval above; merged Site #1238 and its December 13 Blue House checkout readback in `docs/briefs/2026-06-pool-heat-truth-correction.md`; `src/_data/poolHeatPolicy.json`.
- offer claim: n/a (guest fee wording; no owner offer)
- required internal links: /stays/bradenton-vacation-rentals/, /stays/vacation-rentals-with-pool-and-hot-tub/
- CTA target: existing stay-page booking and property links, unchanged.
- anti-claims: No promised checkout price, night choice or cap at checkout. The $40 nightly rate and $280 cap describe only heat arranged separately. No charge at The Coastal or Relaxing Oasis; only The Coastal's heat is automatic unless declined. No temperature promise.
- hypothesis: n/a for growth. This is an accuracy repair.
- primary event: `stay_view_property_click` (unchanged)
- guardrail event: every built page passes `scripts/enforcement/pool-heat-claims.test.js`
- entry criteria: approved wording already live in source on eight routes
- readback window: first regular publish containing the PR
- decision rule: keep when all 28 public files pass the live read; otherwise correct forward, never back to the old sentence.

## Problem

Site #1238 corrected the six paid property pages and two stay pages. Twenty-six
other stay pages, `llms.txt` and `ai/summary.json` still say heat is optional at
$40 per night, capped at $280 per stay. That reads as a checkout price, and
checkout may show a different one. The sentence was typed into each entry, so a
fix in one place could not reach the others.

## Change

`src/_data/poolHeatPolicy.json` holds each sentence and the two amounts once.
`src/_data/poolHeat.js` composes them. Stay entries carry `{pool-heat:...}`
tokens. The old fee token and its parsing are removed.

Copy differences beyond #1238:

- The heated-pool and IMG Academy pages gain "For heat arranged separately,"
  before "contact us to confirm the nights", matching the property pages.
- The snowbird page drops "Confirm the optional pool-heat charge with us
  separately before paying for that add-on." Checkout can sell heat directly, so
  the instruction conflicted with the rest of the answer.
- Answers that lacked the weather sentence gain it.
- The pool-and-hot-tub introduction gains the Relaxing Oasis exception.
- The heated-pool page's own rewording of the free-home facts now uses the shared
  sentences, so it says "heat" rather than "warming".
- The heated-pool link line in `llms.txt` drops the price and says the page
  explains how optional heat works.

Four `$40/day` rows in `stayNumberBaseline.json` matched no current page and are
removed. Stay pages using the shared passages take their sitemap date from the
policy files as well as their own entry.

Source files changed in this batch: `src/_data/seoPages.json`,
`src/_data/poolHeatPolicy.json`, `src/_data/poolHeat.js`,
`src/_data/stayFacts.js`, `src/_data/stayHeatPrices.js`, `src/_data/stayNumberBaseline.json`,
`src/_includes/layouts/property.njk`, `src/ai/summary.json.njk`, `src/llms.txt`.

Research and Compound Writing are skipped: the wording is already approved and
no search intent, title or ranking strategy changes.

## Gate 0: Existing-page factual correction

| Field | Read |
| --- | --- |
| Target query family | Vacation rentals with heated pool; pool heat cost. |
| Searcher intent | Know what pool heat costs before booking. |
| Current Seascape URL | The 26 stay routes listed in Site #1249, `/llms.txt` and `/ai/summary.json`. |
| SERP observed date | 2026-10-20 |
| SERP stale after | 2026-10-27 |
| Current proof | Built output of Site main bd780d5a on December 14, 2026: 28 files fail the new claim check. |
| Top visible competitors | Historical October sample: Anna Maria Life, Florida Dreams and Beach House AMI. No current ranking read. |
| Competitor angle | Fee and terms pages; they do not set Seascape's wording. |
| Visual/format gap | None. Layout is unchanged. |
| Seascape gap | Twenty-eight files state the separate-arrangement price as if it were the checkout price. |
| Search fit | Keep every URL, title and heading. |
| Local/GBP proof | Not applicable: no location or business-profile change. |
| AEO/readback note | `llms.txt` and `ai/summary.json` carry the identical heated-pool answer. |
| Recommendation | Correct the wording from one source and scan the built site. |
| Attack status | completed |
| Query variants inspected | Historical October 20 query: Anna Maria Island vacation rentals pool heat fee. No new query is needed for an approved factual repair. |
| SERP source | Retained October 20 free public search from the June pool-heat brief. This sample is stale and sets no wording here. |
| Competitor URLs inspected | Historical October 20 reads only: https://www.annamarialifevacationrentals.com/about-us/faq/ ; https://www.florida-dreams.com/terms-and-conditions/ ; https://www.beachhouseami.com/terms-and-conditions/ . |
| Content gap and Seascape answer | Guests need to know which price applies. Say checkout shows its own price, and the $280 cap covers heat arranged with us. |
| Design/format strategy | Text only, inside existing FAQ, highlight and introduction blocks. |
| Seascape proof available | Merged Site #1238, the December 13 checkout readback and the current policy file. |
| Tools/plugins used | Source and built-output reads, existing property-truth regeneration, Node checks, independent review. |
| Decision and reason | Correct the approved wording everywhere and stop the sentence from being typed again. No growth experiment. |
