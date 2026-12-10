# Simplify `/property-management/` Hero Owner Form

- lifecycle: active
- task scope: simplify ONLY the hero revenue-review form in `src/property-management/index.njk` from a 4-step, 11-field wizard into a 1-step, 3-field request (`Listing link or street address`, `Name`, and `Phone or Email`) plus a visible `(941) 704-8545` call/text link inside the light Direction A hero card (`src/css/owner.css`). Keep `src/_includes/partials/owner-evaluation-form.njk`, titles, meta descriptions, schema, and all other pages unchanged.
- persona: Bradenton or Sarasota pool-home owner comparing local management options and requesting a 48-hour revenue review
- primary keyword: property management Bradenton Sarasota
- secondary keywords: vacation rental management Sarasota, revenue review
- audience pattern: owner who wants a fast, low-friction 3-field request or direct call/text option without a 4-step questionnaire
- proof source: `seascape-hub/context/owner-offer.md` sections 4 and 7; `src/_data/properties-fallback.json` (The Oasis photograph and name); predecessor brief `docs/briefs/2026-11-owner-hero-a-polish.md`
- offer claim: `seascape-hub/context/owner-offer.md` sections 4 and 7: free 48-hour one-page revenue review with direct access to Sawyer and Patrick
- required internal links: /property-management/vacation-rental-management-fees-florida/, /research/owner-fee-revenue-leak-benchmark-2026/, /about-us/
- CTA target: `#owner-cta` hero revenue-review form on `/property-management/`
- anti-claims: no income, savings, occupancy, or response-time guarantee; no fee percentages, ranges, or minimums; no `Reply guaranteed`, `No sales call`, or `15.5%` on the offer hub
- hypothesis: replacing the 4-step 11-field hero wizard with a 1-step 3-field form and visible `(941) 704-8545` call/text link reduces form friction while preserving attribution (`owner_form_start`, `owner_form_submit`, `owner_primary_cta_click`, `owner_phone_click`, `?ref=`)
- primary event: owner_form_submit
- guardrail event: owner_primary_cta_click, owner_form_start, owner_phone_click
- entry criteria: isolated worktree implementation passing `npm run verify:release` and Playwright visual/floor/accessibility checks
- readback window: 28 days post-publish (after Sawyer merges and daily publish ships)
- decision rule: keep if hero owner form completions and attribution remain healthy with zero broken form/confirmation receipts; revert only if submission volume or lead quality regresses

## Gate 0 Search And Attack Receipt

This batch simplifies the hero form copy and controls on `/property-management/` (`src/property-management/index.njk`). Title, meta description, H1, structured data, redirects, and body sections remain intact.

| Field | Evidence |
| --- | --- |
| Target query family | property management Bradenton Sarasota; vacation rental property management Bradenton |
| Searcher intent | owner-management |
| Current Seascape URL | /property-management/ |
| SERP observed date | 2026-12-10 |
| SERP stale after | 2026-12-24 |
| Current proof | Source check on 2026-12-10 against `origin/main` (`2a5c9bbb`) and predecessor `docs/briefs/2026-11-owner-hero-a-polish.md` (2026-11-06 WebSearch/WebFetch). No new GSC or GA4 pull was run in this session; no ranking or conversion lift is claimed. |
| Top visible competitors | Recorded in predecessor brief `docs/briefs/2026-11-owner-hero-a-polish.md` (iTrip Sarasota-Bradenton, Skyrun Bradenton, Awning, RedAwning); no new SERP lookup needed for a hero form CRO simplification. |
| Competitor angle | Local franchise trust and complimentary rental analysis forms (address, name, email, phone). |
| Visual/format gap | Previous 4-step, 11-field hero wizard hid fields behind `Continue` clicks and an authority checkbox before contact submission. |
| Seascape gap | Consolidate the hero card into 1 step with 3 fields (`Listing link or street address`, `Name`, `Phone or Email`) and a direct `(941) 704-8545` call/text link while preserving the real managed-home photograph. |
| Search fit | `/property-management/` remains the canonical owner acquisition hub; title, meta tags, H1, JSON-LD, and informational sections stay unchanged. |
| Local/GBP proof | No Google Business Profile, NAP, or service-area change; `(941) 704-8545` matches the existing Seascape phone line. |
| AEO/readback note | Page headings, FAQ section, FAQPage schema, and Service/WebPage JSON-LD remain unchanged. |
| Recommendation | Simplify the hero form UI to 1-step, 3 fields plus direct call/text option, keeping all Netlify and analytics attribution contracts intact. |
| Attack status | none found after named checks |
| Query variants inspected | Existing `property management Bradenton Sarasota` and `vacation rental management Sarasota` targets from `docs/briefs/2026-11-owner-hero-a-polish.md`. |
| SERP source | Background competitor check from `docs/briefs/2026-11-owner-hero-a-polish.md` (observed 2026-11-06); no fresh SERP lookup run for this CRO form simplification. |
| Competitor URLs inspected | Current source check (`origin/main:src/property-management/index.njk`, `seascape-hub/context/owner-offer.md`); SERP check skipped and competitor-page re-fetch skipped because this batch changes form step count only, not search positioning. |
| Content gap and Seascape answer | Owners evaluating management want to submit their listing/address, name, and phone or email in one view, or call/text directly. |
| Design/format strategy | Light Direction A card (`--g-bg`, `--g-ink`, `--g-line-control`, `--g-accent`) inside the photographic hero with reserved grid row height for zero CLS. |
| Seascape proof available | The Oasis photograph and name (`src/_data/properties-fallback.json`), 48-hour one-page revenue review offer (`seascape-hub/context/owner-offer.md` sections 4 and 7). |
| Tools/plugins used | Local repo source inspection, `modern-web-guidance` form/validation guidelines, Eleventy build, Playwright visual/axe/floor checks. |
| Decision and reason | Ship the 1-step, 3-field hero form simplification as an unmerged PR while leaving the 4 held guides and `owner-evaluation-form.njk` untouched. |

## Source Files Changed In This Batch

- `src/property-management/index.njk`
- `src/css/owner.css`
- `netlify/functions/_owner-lead-contacts.js`
- `docs/briefs/2026-12-simplify-owner-hero-form.md`
