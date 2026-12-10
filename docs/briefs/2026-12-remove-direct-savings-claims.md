# Brief: remove claims that booking direct saves guests money

- lifecycle: completed in #1200. This was an accuracy repair from Sawyer's 2026-12-10 decision, recorded on agent-issues#238. The held-guide remainder is #1201.
- task scope: guest-facing copy in `src/` that says or implies that booking direct with Seascape costs guests less than Airbnb, Vrbo or Booking.com, or avoids platform or service fees. That includes:
  - CTA labels such as "Book Direct & Save";
  - "No platform fees" subtitles;
  - fee-gap comparison lines;
  - FAQ answers;
  - meta and social descriptions;
  - conversion-kit defaults;
  - `llms.txt`.

  Not in scope:
  - The four held guides under measurement until 2026-12-21: `best-time-visit-anna-maria-island`, `anna-maria-island-weather`, `anna-maria-island-vs-siesta-key` and `shelling-guide-florida`. Their lines are listed below for Sawyer.
  - The SAVE50 offer, which is a real $50 discount and stays.
  - Owner-facing pages about host fees, such as `src/research/owner-fee-revenue-leak-benchmark-2026.njk` and owner proof assets. They describe what owners pay, not guest savings.
  - Titles and URLs, unless a title itself makes the savings claim.
- persona: a guest comparing a Seascape home on our site with the same home on Airbnb or Vrbo
- primary keyword: book direct vacation rental
- secondary keywords: Anna Maria Island vacation rental, Bradenton vacation rental
- audience pattern: a guest decides where to book after seeing the same home on several sites
- proof source:
  - Sawyer's 2026-12-10 pricing decision (private record: agent-issues#238): booking direct will no longer save guests money, so remove every claim that it does.
- required internal links: /properties/, /guides/
- CTA target: the existing CTA hrefs, unchanged
- anti-claims:
  - no claim that direct is cheaper, saves money, or avoids or removes fees;
  - no claim that OTAs cost guests more;
  - no new price or fee wording. Fee and price wording is Sawyer's.

## Copy decisions

- CTA "Book Direct & Save" becomes "Book Direct". Href unchanged.
- Delete "No platform fees" style subtitles.
- Remove fee-gap lines such as "Two homes can look close on price, then separate once Airbnb or Vrbo adds its service fee". Where a block needs a line, give a true reason to book direct:
  - you deal with the local team who manages the home;
  - the SAVE50 code for a first direct stay of 3+ nights;
  - direct answers before you book.
- Keep advice to compare the full checkout total for the same dates and guests. It is neutral and true.
- In `booking-direct-vacation-rentals`, rewrite the "How much can direct booking save?" section and its FAQ schema twin. The new text says what booking direct changes (who you talk to, SAVE50, the full total shown before you pay), with no saving claim.
- Rewrite any FAQ answer that says booking direct is how to save money. Its other true tips stay.

## Held guides: lines left for Sawyer (2026-12-21)

Shared-kit effect: weather, AMI vs Siesta Key and shelling render the conversion kit's default email copy and label. After this change, their email box no longer mentions direct-booking savings or platform service fees, and the label reads "Book Direct". Their titles, meta, headings and body are unchanged. Note this in their 2026-12-21 verdicts. Removing their own lines is #1201.

- `best-time-visit-anna-maria-island.html`: the email copy "without OTA service fees"; "Direct booking stops the OTA from taking a second cut"; the title "Keep OTA service fees out of the trip".
- `anna-maria-island-weather.html` and `shelling-guide-florida.html`: "separate once Airbnb or Vrbo adds its service fee".
- `anna-maria-island-vs-siesta-key.html`: "separate by hundreds once Airbnb or Vrbo adds service fees".

## Readback

- Freeze the live pages as read on 2026-12-10, matching Site main `cb207830`.
- After the first regular publish that contains this change, fetch the changed live URLs. Confirm:
  - the removed claims are gone;
  - the CTAs still link where they did.
- Keep-or-revert entry: `docs/status/page-ledger-live-checks.json`, due 2026-12-24. Keep when the readback passes.
- A click drop leads to rewording, never to restoring a savings claim.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Existing guides and booking pages; no ranking change intended |
| Searcher intent | Decide where to book a home seen on several sites |
| Current Seascape URL | Guides and pages listed under Source Files Changed |
| SERP observed date | 2026-12-10 |
| SERP stale after | 2026-12-17 |
| Current proof | Sawyer's 2026-12-10 pricing decision (private record) |
| Top visible competitors | No competitor read for this accuracy repair |
| Competitor angle | The business pricing decision decides the claim |
| Visual/format gap | None; existing blocks are edited in place |
| Seascape gap | Pages promise guests savings that the pricing decision removes |
| Search fit | Correct existing pages; routes unchanged |
| Local/GBP proof | Outside this repair |
| AEO/readback note | Check that the removed claims are absent from rendered copy and `llms.txt` |
| Recommendation | Remove the savings claims and keep true reasons to book direct |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for an accuracy repair |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: a source grep of `src/` for savings and fee wording. SERP and competitor-page checks skipped for this accuracy repair. |
| Content gap and Seascape answer | Guests get true reasons to book direct, without a price promise |
| Design/format strategy | Reuse existing blocks |
| Seascape proof available | agent-issues#238 decision comment |
| Tools/plugins used | git grep, GBrain search, GitHub issue read |
| Decision and reason | Remove the claims now under Sawyer's explicit 2026-12-10 instruction and the standing SEO accuracy authority (AGENTS.md, #1008) |

## Source Files Changed In This Batch

Shared partial and data:

- `src/_includes/partials/guide-conversion-kit.njk`: default label, title, copy, email copy and email note no longer promise savings or fee-free pricing.
- `src/_data/seoPages.json`: two FAQ questions on `/stays/florida-gulf-coast-vacation-rentals/` and `/stays/easter-vacation-rentals-florida-gulf-coast/` reworded from "save" to "compare"; answers unchanged.

CTA label "Book Direct & Save" became "Book Direct" and the "No platform fees" subtitle was deleted (front-matter `primaryCtaLabel` or mobile bar):

- `src/guides/anna-maria-island-area-guide/index.html`
- `src/guides/anna-maria-island-beaches.html`
- `src/guides/anna-maria-island-noise-ordinance-guide.html`
- `src/guides/best-restaurants-anna-maria-island.html`
- `src/guides/best-waterfront-restaurants-with-boat-dock.html`
- `src/guides/bradenton-area-guide/index.html`
- `src/guides/bradenton-beach-area-guide/index.html`
- `src/guides/bradenton-vs-sarasota-beaches/index.html`
- `src/guides/bradenton-vs-sarasota-for-families/index.html`
- `src/guides/bradenton-vs-sarasota-retirement/index.html`
- `src/guides/do-you-need-a-car-anna-maria-island.html`
- `src/guides/fishing-guide-anna-maria-sarasota.html`
- `src/guides/holmes-beach-area-guide/index.html`
- `src/guides/longboat-key-area-guide/index.html`
- `src/guides/siesta-key-area-guide/index.html`
- `src/guides/snowbirds-guide-extended-stays-florida.html`
- `src/guides/spring-break-activities-bradenton-anna-maria-island/index.html`

Copy rewritten:

- `src/guides/booking-direct-vacation-rentals.html`: "How much can direct booking save?" section and FAQ schema twin now "What does booking direct change?"; "no fixed saving" and "does not guarantee a lower price" lines dropped.
- `src/guides/anna-maria-island-vacation-cost.html`: meta, kit copy, booking-channel bullet, "protect the housing line item" and platform-fee lines.
- `src/guides/best-vacation-rental-companies-ami.html`: meta, intro, "beat OTA-heavy paths" card, kit copy, link labels and sticky bar.
- `src/guides/srq-airport-to-anna-maria-island.html`: fee-gap line.
- `src/guides/siesta-key-vs-anna-maria-island-families.html`: "platform fees land" line and OTA filters line.
- `src/guides/holmes-beach-area-guide/index.html`: "save on OTA fees" subtitle (also in the CTA list above).
- `src/guides/bradenton-vs-sarasota-beaches/index.html`: "Skip the booking fees" sentence (also in the CTA list above).
- `src/guides/bradenton-vs-sarasota-for-families/index.html`: "keep more money for vacation fun" (also in the CTA list above).
- `src/guides/index.njk`: "how to save money" section note.

Voice-review fixes:

- `src/guides/siesta-key-beach-guide.html`: "Book direct and save." description replaced.
- `src/reviews/index.njk`, `src/about-us/index.njk`, `src/.well-known/ai.txt.njk`, `src/_includes/partials/stay-family-homes.njk`, `src/stays/stays.njk`: fee-math, value and savings wording replaced.
- `src/guides/bradenton-vs-sarasota.html`, `src/guides/bradenton-vs-sarasota-for-families/index.html`: unverified price claim and "keeps the comparison" line removed.
- `docs/style/voice.md`, `docs/style/approved-examples.md`: no longer endorse fee-gap framing.
- Further edits in the guides already listed above: `anna-maria-island-vacation-cost`, `booking-direct-vacation-rentals`, `best-vacation-rental-companies-ami`, `srq-airport-to-anna-maria-island`, `siesta-key-vs-anna-maria-island-families`.

Live smoke: `scripts/recovery/assert-live-smoke.js` now asserts the new `best-vacation-rental-companies-ami` intro phrase ("a team you can reach before you book") instead of the removed platform-fees phrase. Its fixture test, `scripts/enforcement/recovery-smoke-ami-companies.test.js`, uses the same phrase.

Left alone on purpose: the four held guides; owner pages and owner proof assets; the "There is no fixed saving" disclaimers in `src/llms.txt`, `src/ai/summary.json.njk`, `src/guides/sarasota-area-guide/index.html` and two research pages (they claim no saving, and `scripts/enforcement/ami-area-guide-truth.test.js` pins the `llms.txt` one).
