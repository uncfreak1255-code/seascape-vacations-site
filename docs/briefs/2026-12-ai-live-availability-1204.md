# Live availability for AI agents

- lifecycle: completed
- completion or successor: Source merged in #1205.
- Issue #1204, under Sawyer's November 18 standing SEO rule (#1008). Sawyer, 2026-12-10, in a Claude Code session chat: "i want you to plan this out and get this done end to end."
- task scope: tell AI agents about the existing read-only check `/.netlify/functions/booking-availability` in `src/ai-discovery.json.njk` (new `live_availability` block), `src/llms.txt` and `src/.well-known/ai.txt.njk`. It covers open or booked status only, with no prices. Also add `hot-tub` to Sarasota Luxe `amenities` in `src/_data/properties-fallback.json`. The function itself does not change.
- persona: a guest's AI assistant comparing local pool homes for set dates and a budget
- primary keyword: none; this is an agent-readable capability and accuracy change, not a ranking change
- secondary keywords: none
- audience pattern: an assistant reads `llms.txt` or `ai-discovery.json`, checks dates, then sends the guest to a home's booking page
- required internal links: none added; existing property and booking links unchanged
- CTA target: unchanged; each home's booking page
- proof source: `netlify/functions/booking-availability.js` and `scripts/booking/stay-availability.js` on `origin/main` f4ed5f2c. Hub `context/seascape-properties.md` on `origin/main` 99bd8764, Sarasota Luxe section: "Hot Tub: In screened lanai (heat included)". Live read 2026-12-10T18:54Z of `?arrive=2026-12-26&depart=2027-01-02` returned all eight homes `bookable: false`, reason `booked`.
- anti-claims: no price, rate, range or total from the check or the documents describing it. A bookable result does not hold a home. No new amenity beyond Hub canon.

## Boundary proof

Written before code. What must not break: the existing no-quote rule (`booking_data_boundary.prices`, and no `price` or `available` field on any property record); the function's behaviour for the booking panel and phone calendar; every other `llms.txt` line, including the generated `## Properties` block.

The checks come from the function source, not from the new text. `scripts/enforcement/ai-live-availability.test.js` compares the documented endpoint, query forms, maximum nights, home slugs, reasons, errors and cache window with `booking-availability.js` and `stay-availability.js`. It then calls the handler with calendar days that carry `price: 999` and fails if either response contains a price. It was observed failing before the documents existed (no `live_availability` block), and failing when `homeCalendar` was changed to pass `price` through; it passed after the restore.

The wrong cases it must catch: a future edit that adds prices to the check's response while the documents still say "no prices", and a home added to the catalog but not to the check's listings.

## Source Files Changed

- Source files changed in this batch:
  - src/ai-discovery.json.njk
  - src/llms.txt
  - src/.well-known/ai.txt.njk
  - src/_data/properties-fallback.json
  - scripts/enforcement/ai-live-availability.test.js, scripts/enforcement/ai-discovery-schema.test.js
  - docs/status/current-state.md and this brief

## Scope and evaluation

Small factual and machine-readable change: the content gate's focused route applies. No OpenSEO research or Compound Writing pass; the reader-facing sentences are two short factual lines.

Keep-or-revert (standing SEO rule, `AGENTS.md`): the baseline is OpenSEO run 9efdde10 (2026-12-08), where neutral guest prompts mentioned Seascape in 3 of 33 answers. Live `/ai-discovery.json` read on 2026-12-10 had no `live_availability` block. Verdict on 2027-01-21:
- the live files carry the block and lines;
- Netlify function logs for `booking-availability` show any requests that do not come from the site's own pages;
- the latest weekly OpenSEO guest share is recorded.

Revert only if the check is misused (request volume that strains the booking calendar) or an agent quotes it as a price. A flat mention share alone is not a revert reason, because this change targets agents that already found Seascape.
