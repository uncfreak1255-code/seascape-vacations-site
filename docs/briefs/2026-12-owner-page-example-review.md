# Brief: the simpler owner page

- lifecycle: completed — source change landed in #1375, requested by Sawyer on December 26 under the standing design authority. Not yet proof of deployment or lift.
- task scope: add an example review to `/property-management/`, directly below the unchanged photo, headline and button. A repair example opens the "Why" section. In a second round the same day, Sawyer asked for the page to save space the way professional sites do, so each service is one sentence, the fee terms sit in one disclosure, four questions show with the rest folded, the homes are photos and two repeated review buttons are gone. The form fields, fee amounts and terms, title, meta description and FAQ schema stay as they are. Three working prototypes were built through `docs/design/idea-first.md` and ranked against the current page by a judge who did not know which was which. The judge's first choice opened with the example. Sawyer saw it and chose on December 26 to keep the photo, headline and button on top with the example right below. In the second round three tighter versions and the live page went to a new judge, unlabeled. It ranked the version with the photo example and visible homes first at 62 percent confidence over the next one, and the live page last at about 95 percent. Its hero address box was removed on the judge's advice, and the final page with the plain button was not judged again. In a third round Sawyer asked for a bolder page and told the agent to decide from what leading managers do. Six owner pages were photographed on phone and desktop (Evolve, AvantStay, Casago, Fairly, Portoro, Vacasa): all six name the service plainly in the headline, five open on a photograph, four of them of homes, and all six have one main action. No public evidence shows which layout converts better. Three bolder versions were built; a fresh judge, unlabeled, put the full-photo version first and the live page last. That version was built here with the plain headline and button and no address box. The built page was not judged again. No Figma file was used. On December 29 Sawyer asked for the clean, simple feel of the leading managers: each service is now one line, the large fee figures, blue band and closing photo are gone, the guides fold into the questions, and the hero has one button. Later that day he said the page still had too much explaining and asked whether it was for search. Search Console, 2026-09-26 to 2026-12-26, read through local OpenSEO on December 29: the clean URL had 0 clicks and 627 impressions at position 9.9, and nearly every listed query was a search for the Seascape name. No body section earns a click, so section headings became a few words, services became labels, and the "Why" answer moved into the questions. The search phrases stay in the title, meta description, H1 and fee table. The same day he pointed at a leading manager's first screen, a photo with a short headline and one address box, so the hero button became an address box that opens the same form with the address filled in. It replaces the judge's earlier advice against asking for an address first. Four of our own photos were tried behind it and Dockside Dreams at dusk stayed.
- example review removed: later on December 29 Sawyer said he did not understand the before and after or its made-up label. The section was cut and the homes moved up. Mentions of the example above record the earlier plan, not the page.
- FAQ rewritten: later still on December 29 Sawyer asked for the FAQ to learn from competitors. The task scope above says the FAQ schema stays as it is; that was true of the earlier rounds only. The AEO row below has the current state.
- completion or successor: #1375; the page-ledger verdict is due 2027-02-08

## Content Gate Inputs

- persona: an owner of a Bradenton or Sarasota vacation rental deciding whether to hand over an address
- primary keyword: vacation rental management bradenton sarasota
- secondary keywords: vacation rental property management, airbnb management sarasota
- audience pattern: the owner has read several managers who say the same things, and wants to see the work before giving contact details
- proof source: `seascape-hub/context/owner-offer.md` for the review and fee terms; the owner FAQ already on the page for who does what; `src/_data/properties.js` for homes and the count
- offer claim: `seascape-hub/context/owner-offer.md` section 7: the 48-hour revenue review, a one-page review of the listing or statement
- required internal links: /property-management/vacation-rental-management-fees-florida/, /property-management/switch-vacation-rental-management-company/, /about-us/, /reviews/
- CTA target: `#owner-cta`, the unchanged `owner-revenue-teardown` form
- anti-claims: no income, occupancy or savings figure; no forecast; no guarantee; no made-up example; no fee figure in the first screen; no promise that an owner approves a repair cost first; the money part is offered only for a home we could take, with full bookings and payouts (`seascape-hub/decisions/2026-12-26-listing-only-owner-review.md`)

## Why This Batch

- what changed in the data: Search Console, 2026-09-24 to 2026-12-24, shows the clean URL at 0 clicks, 622 impressions and position 10.0. The Google profile link shows 15 clicks, 399 impressions and position 5.4, almost all on brand searches. GA4, 2026-11-14 to 2026-12-25, shows 43 users, 66 views and 0 key events.
- why this cluster wins now: owner pages come first under the standing design authority, and this page holds the inquiry form
- what should explicitly wait: guides, the fee guide, the form fields and any new owner page

## Experiment And Readback Contract

- hypothesis: an owner who sees real homes and one simple box is more willing to ask for a review
- primary event: owner_form_submit
- guardrail event: owner_form_start
- entry criteria: the change is live on production
- readback window: 42 days from the first production publish, compared with the 42 days to 2026-12-25
- decision rule: keep unless owner_form_start or owner_form_submit falls to zero after recording at least 3 in the baseline window, or the form breaks. Traffic is about 43 users in six weeks, so no result here can prove a lift. Record the counts and call it unproven. This release ends the December 20 test on this page early.

## Gate 0 Search And Attack Receipt

| Field | Required answer |
| --- | --- |
| Target query family | vacation rental property management Bradenton and Sarasota, for owners |
| Searcher intent | compare managers and decide who to contact |
| Current Seascape URL | `/property-management/` |
| SERP observed date | 2026-12-26 |
| SERP stale after | 2027-01-25 |
| Current proof | Search Console 2026-09-24 to 2026-12-24: 0 clicks, 622 impressions, position 10.0 on the clean URL |
| Top visible competitors | luxuryhomeescapes.com, edgepmgt.com, sb.itrip.co, gcvacationrentals.com, skyrun.com |
| Competitor angle | Edge publishes a comparison of six managers with fees and contracts. SkyRun offers a rental analysis form with income claims and badges. |
| Visual/format gap | Neither inspected competitor shows an owner what the review they offer looks like |
| Seascape gap | The page asked for an address before showing what comes back |
| Search fit | Title, meta description, H1 and the fee table caption keep the search wording |
| Local/GBP proof | The Google profile links here and brought 15 of the 15 clicks in the window; the profile is not edited |
| AEO/readback note | The fee statement is unchanged. On 2026-12-29 the FAQ was rewritten around the questions other managers' owner FAQs answer (Vacasa, SkyRun Anna Maria, Island Real, Evolve, read 2026-12-29). Kept: a buyer's question on comparing fees and services, because long question-style searches already show this page (12 impressions, position 2.3, 2026-06-26 to 2026-12-26). Added: switching with guests booked, who pays for cleaning, licenses, where we manage. Removed: market support, what to read, remote managers, full-service list. Google stopped showing FAQ rich results on 2026-05-07, so the markup only mirrors the visible answers |
| Recommendation | Lead with a real home and one address box, then the homes we manage |
| Attack status | completed |
| Query variants inspected | vacation rental property management Bradenton Sarasota Florida owners |
| SERP source | Firecrawl search, observed 2026-12-26 |
| Competitor URLs inspected | https://skyrun.com/bradenton/management and the edgepmgt.com guide to Bradenton vacation rental management companies |
| Content gap and Seascape answer | Managers explain a lot before asking; this page shows real homes and one box |
| Design/format strategy | The managed homes are the first section after the hero; the repair example is the first question |
| Seascape proof available | Eight managed homes, two named owners, published fee terms and the approved 48-hour review |
| Tools/plugins used | Search Console and GA4 through local OpenSEO, Firecrawl, Playwright captures, two independent judges. For saving space, phone pages of Evolve, onefinestay, Opendoor and Pacaso were measured: they are longer than ours but say less at a time (Evolve's median paragraph is 10 words, ours was 25) |
| Decision and reason | Keep the current hero and add the example review below it, as Sawyer chose. The judge had ranked an example-first page first at about 55 percent confidence, with the repair version close behind, so its repair example was added. The tighter page then won the second round described in the task scope. |

## Cluster In Scope

- canonical winner URL(s): /property-management/
- feeder pages: unchanged
- aliases or retired URLs: none
- money destination: `/property-management/#owner-cta`
- active lane: owner acquisition

## Source And Proof Constraints

- property truth needed: home count and city names from the catalog
- owner proof asset needed: none
- claims that are off-limits: see anti-claims
- Seascape-specific proof or local experience this page can add beyond generic competitor coverage: what the review says, who does which job, and what happens when something breaks

## Page Builder Tasks

- source files likely to change: `src/property-management/index.njk`, `src/_includes/partials/owner-hub-why.njk`, `src/_includes/partials/owner-editorial-proof.njk`, `src/_includes/partials/owner-hub-service-rows.njk`, `src/_includes/partials/owner-fee-section.njk`, `src/_includes/partials/owner-management-faq.njk`, `src/css/owner-hub.css`
- redirect or schema work: `dateModified`, and `FAQPage` kept word for word with the visible answers
- questions left out until Sawyer or Patrick settles the answer: owner stays, guest damage, insurance, who keeps the listing and reviews on leaving, start-up time
- photo weight: the homes row uses 480-pixel copies from `node scripts/prepare-property-photos.js --owner-page`
- internal-link or CTA work: the `fee-section` and `guides` button placements are removed; the rest are kept
- money CTA and downstream tracking event to verify: `owner_primary_cta_click` with placement `hero`, then `owner_form_start`

## Voice Editor Checklist

- tone risks: short labels must still say something
- generic or mechanical patterns to kill: claims about being local without a fact behind them
- proof or specificity checks: each repair step matches a service row, the FAQ or the fee terms
- customer wording kept where it sounds natural; SEO-tool phrasing removed where it sounds manufactured

## Release Gate Checklist

- routes to smoke test: /property-management/
- commands to run: `npm run verify:release`, `npm run test:visual`, `npm run test:e2e`, `npm run perf:budget`
- regression risks to watch: form open and close, focus return, no-JavaScript form, incoming `#owner-cta` links

## Done When

- the page is live, the form opens from every action and the ledger row carries its verdict date

## Post-Reread Outcome

- reread window used: pending
- crawl freshness result: pending
- actual impressions, CTR, position, and downstream event counts: pending
- decision taken: pending
- next branch slug or explicit wait state: wait for the verdict on 2027-02-08

## Not In Scope

- form fields, fee amounts, legal wording, the shared header and footer
