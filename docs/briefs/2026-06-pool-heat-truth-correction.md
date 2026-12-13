# Brief: Shared property pool-heat policy correction

- lifecycle: completed — scoped source correction in Site PR #1228; deployment and live acceptance remain separate.
- scope approved: Sawyer, December 13, 2026: "Correct the shared property-policy wording once across all six homes, with regression tests to prevent recurrence." Existing Site #1226 owns this repair. The December 12 instruction in merged Site #1212 expressly adopted the December 9 checkout decision. The older draft-only boundaries below are historical, not a hold on this correction.
- persona: Guest comparing a paid-heat home and the complete cost before booking.
- primary keyword: vacation rentals with heated pool
- secondary keywords: Anna Maria Island pool heat fee, Bradenton heated pool rental, Sarasota pool home
- audience pattern: A guest choosing optional heat at direct checkout or requesting it separately before or during a stay.
- proof source: Sawyer's current instruction and December 12 adoption in Site #1212; December 9 decision pinned at Hub df6fd9ea1c7bfcad18389c338fdfd9ff07764724 in open #1250, carried from closed-unmerged #1242. Site main 9bdea5037c772cbc88d104e79c32efb7133f7ab6, fetched December 13. Exact live discrepancy and six IDs recorded in Site #1226 and independently reread December 13 around 09:42 ET. Current Hub main still has superseded checkout-cap wording; the pending record is not described as integrated canon.
- required internal links: /properties/sarasota-luxe/, /properties/the-oasis/
- CTA target: Each existing property booking destination and its date/guest handoff, unchanged.
- anti-claims: No free or included heat at the six paid homes except confirmed reservation inclusions. No checkout cap or whole-stay requirement; no calendar-date picker, automatic paid-heat activation, temperature or warm-up guarantee. Separate requests retain $40/night capped at $280/stay, whole stay before arrival or all remaining nights after arrival, no isolated-night selection, approved long-stay flat rates and confirmed inclusions. The Coastal remains free and automatic unless declined; Relaxing Oasis remains free for every guest without that automatic promise. Preserve weather qualifications and distinct hot-tub/spa terms.

## Latest checkout readback — December 13, 2026

Site #1226 also owns the approved follow-up to #1228. In a live Blue House
prepayment quote for May 10–18, 2027 (one guest), the heat add-on only displayed
Add/Remove: $0 without heat or $320 for all eight nights. Individual night count
was not selectable. Do not publish the planned selector or assume a price for
all routes. Say heat is optional if offered at checkout and direct guests to
the displayed price before payment. Keep the manual cap, free-home exceptions,
and eight existing booking destinations. The prior wording and proof below are
historical; they did not test the hosted checkout control. A later selector
needs a fresh prepayment proof for no heat, a subset, and the full stay.

## Original shared-source correction — December 13, 2026

Mutation owner: this ChatGPT implementation session, acknowledged on
[Site #1226](https://github.com/uncfreak1255-code/seascape-vacations-site/issues/1226#issuecomment-7674353342).
One implementation PR owns source, independent review and the normal release
lane. No Hostaway writes, fee settings, charges, refunds, reservation changes,
guest messages or heater operations are part of this task.

The [carried December 9 decision](https://github.com/uncfreak1255-code/seascape-hub/blob/df6fd9ea1c7bfcad18389c338fdfd9ff07764724/decisions/2026-12-09-direct-checkout-pool-heat-no-cap.md)
is supporting evidence. The direct user instructions above authorize this Site
implementation while Hub #1250 integration and its provenance review remain
separate. No new business rule or charge calculation is introduced.

### Baseline and exact scope

Site #1212 corrected two stay routes and was published December 13. The
[dated live receipt](https://github.com/uncfreak1255-code/seascape-vacations-site/pull/1212#issuecomment-7672533826)
records their visible correction and production smoke. All six paid property
pages still describe the manual $40/night / $280 cap and ban on individual
nights without a checkout qualifier. Their booking note also says heat needs
confirmation before booking. This is the verified discrepancy, not a claim
about actual checkout charges or every marketplace field.

| Property route | Listing ID | Treatment |
| --- | --- | --- |
| /properties/the-oasis/ | 189511 | Paid |
| /properties/dockside-dreams/ | 206016 | Paid |
| /properties/river-house/ | 135880 | Paid |
| /properties/bradenton-pool-home/ | 487798 | Paid |
| /properties/sarasota-luxe/ | 135881 | Paid |
| /properties/blue-house/ | 589288 | Paid |
| /properties/coastal-stay/ | 599394 | Free, automatic unless declined |
| /properties/relaxing-oasis/ | 607228 | Free for every stay; no automatic promise |

No titles, descriptions, canonicals, property identity, booking links, inquiry
behavior, pet rules, capacities, imagery, CSS or layout are changed. The paid
paragraph and its booking note are the only guest-facing changes. Other stay
collection and guide summaries use separate source; their existing wording is
not proof of channel parity or authority to restore the old property rule.

### One authored policy, existing projections

`src/_data/poolHeatPolicy.json` owns the six exact slug/ID bindings, the common
paid paragraph and the booking note. `property:truth:regen` projects that one
paragraph into the six `guestFacts.poolHeat` fields in the existing fallback
catalog. It rejects identity mismatches, preserves every other field, and leaves
both free-home records unchanged. `property:truth:check` detects projection drift
without writing. No new generator, workflow, registry or tracking system is added.

The existing property loader continues to read complete fallback facts. House
rules, the pool-heat FAQPage answer and `ai-discovery.json` consume the same
projected field. The existing property layout reads the common booking note
only for the matched paid-home identity. Other optional extras still need
confirmation; both free homes retain their prior booking note.

The existing production smoke now checks every paid property, not just a capped
price on Dockside. It requires correct text inside the actual house-rules block
and booking note, checks FAQ parity, and rejects an unqualified cap or blanket
night restriction even if a correct paragraph exists elsewhere on the page.

### Source Files Changed

- `src/_data/poolHeatPolicy.json`: shared paid policy and booking note.
- `src/_data/properties-fallback.json`: six generated poolHeat values only.
- `src/_includes/layouts/property.njk`: consume the paid booking note, preserving markup and all other copy.
- `scripts/regenerate-property-surfaces.js`: add the policy projection to the existing regeneration and dry-run check.
- `scripts/recovery/validate-checkout-pool-heat.js`, `scripts/recovery/assert-live-smoke.js`: extend existing acceptance to all six property rules and FAQ answers.
- `scripts/enforcement/shared-property-pool-heat.test.js`: exact-home source, projection, all-eight build/schema/AI parity and negative mutations.
- Existing property-policy, regeneration, recovery and ordinary-pet tests: preserve their assertions while replacing obsolete manual-only fixtures with actual built pages.
- `tests/visual/pool-heat-checkout.spec.js`: all eight property routes in the existing desktop and Pixel 5 projects, including expanded house rules and overflow.
- This brief, `docs/source-of-truth.md`, the affected pool-heat paragraphs in the existing plan/status documents, and the existing factual-readback ledger.

Overlap check: December 13 live open-PR inventory contained only owner-fee
#1215. It shares `scripts/recovery/assert-live-smoke.js` in a different owner
section; preserve that work. No competing #1226 implementation was found.
The repeated pre-push inventory also found guest-journey #1227, with no shared
changed files. Repeat the read before first push, review and merge.

## Copy and verification contract

Draft the copy: lead with optional $40-per-selected-night direct checkout and
no cap, then explain separately arranged heat and its restrictions. Remove
internal wording: no Hub decisions, billing-clock machinery, device states or
agent instructions reach guest copy. Check voice and specificity: use the
existing direct guest language and keep each restriction beside its purchase
method. Preserve long-stay and confirmed-inclusion language, late-day individual
confirmation, payment/start-time confirmation and the weather qualification.

Research and Compound Writing are skipped for this bounded approved fact repair;
no search intent or ranking strategy changes. Native editing follows the active
brief and all three style files. The existing property-truth-regeneration skill
is used; the shared paid paragraph is the specifically documented new input to
that existing process. No new visual design or design-skill execution is claimed.
Independent Voice Editor and final-head native Codex review are required.

Independent source review on December 13: **0 findings; Voice Editor: Approved**.
The reviewer compared the complete fallback catalog with base 9bdea503 and
confirmed exactly six pool-heat field changes, both free-home records unchanged,
and preserved non-heat facts. The focused source/build/mutation/status suite
passed 58/58. A fresh full release then passed 1,806/1,806 tests, property drift,
content/design gates, 453 redirects, internal links across 168 pages and 713
JSON-LD blocks. Local HTTP checks passed all eight property routes, their policy
and FAQ checks, and existing booking destinations. Native review and browser
execution are recorded on PR #1228 after they finish. No live acceptance is
claimed by source completion.

Acceptance:

1. The focused source regression fails on the old unqualified policy before the
   fix, then passes for all six exact IDs. Both free-home records and every
   non-heat field survive regeneration unchanged. Dry-run reports drift without
   writing; regeneration leaves a passing drift check.
2. All six built house rules, booking notes and FAQ answers distinguish checkout
   from separate arrangements. AI property policies equal their corresponding
   fallback field; both free homes keep their own policy and operating terms.
3. Mutations restore a capped checkout, blanket night restriction, uncapped
   manual request, wrong arrival scope, lost agreed inclusions or flat rates,
   automatic activation, stale booking note, mismatched FAQ or schema-only proof.
   The production validator rejects each affected home. A correct unrelated
   paragraph cannot mask wrong house rules.
4. Existing desktop and Pixel 5 browser tests open all eight house-rule sections,
   verify the correct terms and ensure no horizontal overflow. Booking targets
   remain unchanged; no live booking or form submission is made.
5. `npm run verify:release` passes a fresh build, unit/content checks, property
   drift, links and JSON-LD. Record the actual review and CI head. Existing
   informational visual failures must be inspected and reported accurately.

## Gate 0 — Existing-page factual correction

The retained October search sample is historical and stale. This repair is
justified by the December 13 verified policy conflict and direct user approval;
no fresh SERP, paid lookup, ranking rationale or commercial lift is claimed.

| Field | Read |
| --- | --- |
| Target query family | Vacation rentals with heated pool; property pool-heat fee. |
| Searcher intent | Understand the heating charge and night choice before booking a named home. |
| Current Seascape URL | The six exact property URLs listed above; both free homes are controls. |
| SERP observed date | 2026-10-20 |
| SERP stale after | 2026-10-27 |
| Current proof | December 13 issue #1226, independent reads of all six public properties, and Site base 9bdea503 show unqualified manual-only terms after #1212's stay-page publication. |
| Top visible competitors | Historical October sample: Anna Maria Life, Florida Dreams and Beach House AMI. No current competitor ranking read. |
| Competitor angle | Historical FAQ/terms explanations; they do not set Seascape's price. |
| Visual/format gap | None. Preserve the existing property layout and disclosure controls. |
| Seascape gap | Property house rules and booking note conflate the optional checkout purchase with separate requests. |
| Search fit | Keep each named-home URL and its existing booking destination; correct the policy at the guest decision point. |
| Local/GBP proof | Not applicable: no location, address or business-profile change. |
| AEO/readback note | Verify visible rules, corresponding FAQPage answer and AI property field separately; no citation-lift claim. |
| Recommendation | Improve the shared paid-property policy and its regression checks only. |
| Attack status | completed |
| Query variants inspected | Historical October 20 query: Anna Maria Island vacation rentals pool heat fee. No new search query is required to implement this approved factual repair. |
| SERP source | Retained October 20 free public search and competitor reads from the pinned prior brief. This sample is stale; current authority is the December 13 user instruction and six-page discrepancy. |
| Competitor URLs inspected | Historical October 20 reads only: https://www.annamarialifevacationrentals.com/about-us/faq/ ; https://www.florida-dreams.com/terms-and-conditions/ ; https://www.beachhouseami.com/terms-and-conditions/ . No current competitor inspection or ranking inference. |
| Content gap and Seascape answer | The six property policies omit the approved optional $40-per-selected-night checkout choice with no cap. State that choice alongside the separate capped manual terms and preserved exceptions. |
| Design/format strategy | Change the shared paragraph and booking note inside the existing property layout. |
| Seascape proof available | December 13 direct instruction; December 12 adoption in merged Site #1212; carried December 9 decision at Hub df6fd9ea; current Site source and December 13 public property reads. |
| Tools/plugins used | Current GitHub/source reads, public page evidence, existing property-truth regeneration, Node/release checks, existing browser projects and independent review. |
| Decision and reason | Correct the verified policy conflict and prevent recurrence through the existing regeneration, release and live-smoke checks. No growth experiment. |

## Publication and factual readback

Use the normal daily 09:05 UTC production lane after merge. Report source merge,
production branch, completed Netlify deploy and live verification separately.
The existing Guest Policy Watch and the existing #1226 issue/implementation PR
carry post-publication acceptance; no new tracker or schedule.

Freeze baseline at Site 9bdea503 and the December 13 six-page evidence. Record
this repair in `docs/status/page-ledger-live-checks.json`; live date and verdict
stay unknown until observed. Factual keep/revise due December 15, after the next
normal publication opportunity. Keep only when all six live property rules and
booking notes, matching FAQ data and both free homes pass, and booking links
retain their destinations. Traffic and actual checkout charges are unmeasured.
A mismatch requires a bounded forward correction, never reinstating superseded
checkout terms as the approved policy. Technical rollback uses the same reviewed
source/publication lane.

## Historical decisions and proof

October 10/11/13 decisions established whole-stay or remaining-night manual heat;
October 28 and the November 13 Site correction established its $40/night / $280
cap. The December 9 decision changes the optional direct-checkout exception,
not those separately arranged terms. The Coastal's November 11/12 free and
automatic-unless-declined exception and Relaxing Oasis's November 25 every-stay
inclusion remain intact.

The earlier October/November draft-only scope, seven-home booking observations,
source verification and prior publication-review boundary are retained in the
[pinned prior brief](https://github.com/uncfreak1255-code/seascape-vacations-site/blob/9bdea5037c772cbc88d104e79c32efb7133f7ab6/docs/briefs/2026-06-pool-heat-truth-correction.md).
They are historical evidence, not current authority to deny checkout night
selection or restore a fee at a free home. #1212's two-route correction and its
December 13 live receipt remain separate from this six-property repair.
