# Brief: owner transition, maintenance and cleaning claim corrections

- lifecycle: completed — scoped source correction in Site PR #1172, approved by Sawyer on 2026-12-06; production publication and the dated live readback remain separate. This maintenance pass does not occupy the Bradenton growth-batch slot.
- task scope: correct unsupported claims in the three named owner entries of `src/_data/seoPages.json`. Retain the pages, search intent, titles, H1s, FAQ questions, related links, shared layout, inquiry forms and approved 48-hour one-page revenue review. The cleaning description also needs its unsupported licensing and five-star claims removed.
- persona: a self-managing owner or an owner comparing local maintenance and cleaning coordination
- primary keyword: switch from Airbnb self management; vacation rental maintenance Florida; vacation rental cleaning services Florida
- secondary keywords: Airbnb management transition, vacation rental repairs, turnover cleaning, deep cleaning
- audience pattern: an owner wants to understand which daily responsibilities a local manager handles before requesting a review
- proof source: Hub `context/owner-offer.md` sections 2, 4 and 7, fetched 2026-12-06 (blob `f702de7a0c336ee3525381eec806d3b9d66a47b2`); Site main `e712ff9891f634b35fd55ff02212d128bd2a7b3a`; all three live pages read 2026-12-06; the Owner Offer Watch's December 6 report and Sawyer's approval in ChatGPT conversation `6b15542e-7228-83ea-a4b9-7c26fa4ed7cf`.
- offer claim: local guest communication, property-specific pricing, cleaning and maintenance coordination, proactive owner updates (sections 2 and 4), and the one-page revenue review usually within 48 hours (section 7).
- required internal links: /property-management/, /property-management/vacation-rental-management-fees-florida/, /property-management/switch-vacation-rental-management-company/; preserve every existing relatedOwnerResources entry.
- CTA target: the existing shared owner evaluation form on each page; preserve labels, destination, required and optional inputs, referral/UTM capture and the approved review offer.
- anti-claims: no automatic Airbnb account, ratings or Superhost transfer; no disruption-free transition, passive income, fixed transition or cleaning times, unsupported provider credentials or turnover counts, implied managed island inventory, guaranteed failure prevention, or financial/occupancy lift.

## Approval and ownership

Sawyer approved all three reported corrections as one existing-page maintenance
pass on December 6, 2026: preserve sales positioning, search rankings, inquiry
forms and the approved 48-hour review. This is authority for the copy correction,
not a new acquisition strategy, a fee change or an early publish.

ChatGPT is the mutation owner for this bounded pass. Open PRs #1143 (layout),
#1167 (design docs) and #1125 (dependencies) do not edit these owner data entries.
Site #1083 covered other pages and is closed. Site #1087's cleaning typos were
fixed in #1111; its original owner retains outstanding form-runtime acceptance.
This pass does not reassign or close that work. Recheck live overlap before push
and merge.

## Copy decisions

- Switching: lead with the work the local team takes on. Review the existing listing, reservations and account setup before agreeing on a transition plan. Remove inherited-reputation, guaranteed continuity, passive-income and fixed-timeline variants from the introduction, benefits and FAQs.
- Maintenance: explain preventive servicing, repair coordination, guest communication and owner updates. Remove the unproved emergency-repair record, guaranteed absence of failures and unsupported blanket service schedules or emergency-response promises.
- Cleaning: explain professional cleaning, property checks, turnover planning and deep-clean coordination. Remove invented credentials, turnover history and island experience, fixed completion times and promises of better rates, occupancy or recovered costs.

The text remains owner-facing sales copy with specific responsibilities and a
clear next step. Existing questions and topic coverage stay. Pricing/cost
questions explain what affects a quote instead of publishing unsupported
universal amounts; actual fees and agreements do not change. The cleaning
description is the only search-description field changed. No title or H1 is
rewritten for rankings.

## Baseline and readback

- hypothesis: clearer, accurate service descriptions avoid setting expectations beyond the approved offer while preserving the existing inquiry path. No ranking, conversion or revenue lift is forecast.
- primary event: existing owner evaluation form submissions on the three routes.
- guardrail event: existing `owner_primary_cta_click` and form-route behavior; search indexability, canonical URLs, sitemap membership and internal links.
- entry criteria: independent voice/release review approved, required release checks passed, and rendered source/FAQ parity plus desktop/phone form checks completed using local synthetic inputs without submission.
- readback window: verify after the first regular production publication containing the merge; technical keep-or-revise verdict due 2026-12-14. The existing weekly SEO review owns any available compatible search/form outcome readback. If publication is delayed, retain the due date and state the evidence gap.
- decision rule: keep when the corrected claims, visible FAQs and schema agree and the existing inquiry/SEO surfaces remain intact. If a regression appears, repair the smallest affected wording or presentation change; never restore unsupported promises. Traffic movements alone do not establish causality or authorize another growth batch.

Freeze source and rendered behavior at `e712ff9891f634b35fd55ff02212d128bd2a7b3a`.
Current route-level Search Console and GA4 results are unavailable in this cloud
session; no rankings or commercial results are claimed. Local OpenSEO is
unavailable off the Mac. The existing Analytics/weekly-review lane retains that
measurement; no new tracker, paid lookup or schedule is created.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Airbnb self-management transition, Florida vacation rental maintenance, Florida vacation rental cleaning |
| Searcher intent | Decide whether local management can take over daily work and coordinate property care |
| Current Seascape URL | `/property-management/switch-from-airbnb-self-manage/`, `/property-management/vacation-rental-maintenance-florida/`, `/property-management/vacation-rental-cleaning-services-florida/` |
| SERP observed date | 2026-12-06 |
| SERP stale after | 2026-12-14 |
| Current proof | 2026-12-06 live-page and current-main reads reproduce the December 6 watch findings; Hub owner-offer supplies the permitted service claims. No live SERP or current Search Console measurement was taken; the date fields record this correction's source observation window only. |
| Top visible competitors | No competitor read; an approved factual correction does not select new search positioning. |
| Competitor angle | Not evaluated because Seascape's approved offer determines the allowed claims. |
| Visual/format gap | No new format or visual change; existing introduction, benefits and FAQs carry the correction. |
| Seascape gap | Unsupported transition, failure-prevention, experience, credential, timing and financial claims on three existing owner pages. |
| Search fit | Retain all three pages, their titles, H1s, question topics and inquiry destinations. Correct only claim-bearing wording, including the cleaning description. |
| Local/GBP proof | Current managed homes are in Bradenton and Sarasota; do not imply island management experience. No Google Business Profile change. |
| AEO/readback note | The shared template generates visible FAQs and FAQPage from the same corrected answers; verify both plus metadata after build and publication. |
| Recommendation | Complete the approved accuracy repair in the existing pages. |
| Attack status | none found after named checks |
| Query variants inspected | Existing page titles and FAQ topics only; no query expansion or new rank-target selection. |
| SERP source | No SERP lookup for this source-backed correction. Current route-level ranking evidence remains unknown. |
| Competitor URLs inspected | Current source check: Hub owner-offer and Site main. SERP check deliberately skipped for the factual repair. Competitor-page check deliberately skipped because competing claims do not establish Seascape authority. |
| Content gap and Seascape answer | Describe the actual work and owner visibility without promising automatic transfers, uninterrupted stays or performance outcomes. |
| Design/format strategy | Preserve existing templates, CSS, forms, CTA treatment, navigation and page structure. |
| Seascape proof available | Owner-offer sections 2, 4 and 7; unchanged shared revenue-review form. |
| Tools/plugins used | Connected GitHub source/history/overlap reads, public page retrieval, native source editing and existing repository checks. |
| Decision and reason | Accurate copy on the existing routes answers the same owner questions without new pages or systems. |

## Source Files Changed In This Batch

- `src/_data/seoPages.json` — only the three named owner entries.
- `docs/briefs/2026-12-owner-claims-maintenance.md` — this required maintenance brief.
- `docs/status/page-ledger-live-checks.json` — one fact-fix record for the existing weekly review.

## Editorial and release proof

The native copy pass follows Draft the copy, Remove internal wording, then
Check voice and specificity using all three Site style sources. Compound
Writing's `cw-draft`/`cw-line-edit` is not installed in this session; native
editing is not reported as Compound execution. An independent reviewer owns
the final Voice Editor and release verdict. Record completed checks and the
reviewed revision in the PR; source completion is not live publication.
