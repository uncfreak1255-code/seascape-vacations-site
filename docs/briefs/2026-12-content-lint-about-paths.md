# Brief: put omitted public pages on the content-lint path list

- lifecycle: active — accuracy and voice repair under Sawyer's November 18 standing SEO rule (#1008). Set to completed with the merged PR number when it lands. Source completion is not proof that it is live.
- task scope: add About, guest support, concierge and 404 to the content-lint public path list, and replace About's "cleaner handoffs" sentence with plain wording. On Sawyer's yes (December 25, 2026), also ban "handoff" and "proxy" on every public page, and reword the places that used them: About, the weather guide body and the stay and owner entries in `src/_data/seoPages.json`. On Sawyer's yes (December 26, 2026), also replace leftover "handoff" and "proxy" in page-level search descriptions and JSON-LD: the switch-manager description, and the weather guide meta, Open Graph, Twitter and JSON-LD. Titles, H1, routes, booking and pricing stay put. After #1351 landed on December 30, 2026, the weather FAQ JSON-LD follows the visible FAQ answers already on `main`; those answers do not use "proxy".
- persona: a guest reading About to see how the local team handles a stay
- primary keyword: seascape vacations about
- secondary keywords: seascape vacations bradenton, local vacation rental manager
- audience pattern: a reader opens About to confirm the operator is local
- proof source: `scripts/enforcement/content-voice-paths.js` omitted these pages. About kept `\bcleaner\b` from 97c1b6a3 through later About edits in #1200, #1156, #1134 and #1066. #1034 already added `/reviews/` after the same path hole.
- offer claim: `seascape-hub/context/owner-offer.md`; wording only, no owner claim added or changed
- required internal links: /properties/, /reviews/
- CTA target: unchanged About page links to properties and reviews
- anti-claims: no new portfolio, rating, fee or savings claim; keep the Miramar Beach resort distinction
- hypothesis: none; this is a voice and gate repair, not a ranking experiment
- primary event: none
- guardrail event: none
- entry criteria: About copy used the banned word "cleaner" while About was outside `PUBLIC_CONTENT_PATTERNS`
- readback window: after the first regular production publish containing this change
- decision rule: keep when About stays on the lint path list and no public page uses "cleaner", "handoff" or "proxy" in reader copy; a problem leads to a forward correction

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| OpenSEO evidence | skipped: voice repair that removes banned reader words; no title, heading, or ranking target changes |
| Target query family | seascape vacations about; local vacation rental manager |
| Searcher intent | Confirm who operates the homes and how a stay is handled |
| Current Seascape URL | `/about-us/` |
| SERP observed date | 2026-12-24 |
| SERP stale after | 2026-12-31 |
| Current proof | Source `src/about-us/index.njk` on 2026-12-24 still said "cleaner handoffs"; About was absent from `PUBLIC_CONTENT_PATTERNS`. On 2026-12-26, `src/_data/seoPages.json` still used "handoff risks" in the switch-manager description, and `src/guides/anna-maria-island-weather.html` still used "proxy" in meta and JSON-LD. No paid SERP lookup. |
| Top visible competitors | No competitor read for this voice repair |
| Competitor angle | Not assessed; voice and gate only |
| Visual/format gap | None; the existing About section stays |
| Seascape gap | About edits could ship banned positioning shorthand because content lint never treated About as public copy |
| Search fit | Keep the existing About URL and section; do not retitle |
| Local/GBP proof | Not applicable: no local-pack or GBP claim in this repair |
| AEO/readback note | After publish, fetch `/about-us/` and confirm the guest sentence no longer says "cleaner" |
| Recommendation | Put the omitted public pages on the lint path list and rewrite the About sentence |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a voice correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source read of `src/about-us/index.njk` and `scripts/enforcement/content-voice-paths.js`. SERP and competitor pages were not fetched. |
| Content gap and Seascape answer | Readers need plain About copy that the same lint already applies to guides and stays |
| Design/format strategy | Keep the existing About sentence structure |
| Seascape proof available | Banned-pattern list in `content-voice.test.js`; About source history |
| Tools/plugins used | Repo source read, content lint, path-coverage test |
| Decision and reason | Close the lint hole and correct the About sentence under the standing SEO accuracy authority (AGENTS.md, #1008) |

## Source Files Changed In This Batch

- `src/about-us/index.njk`
- `src/guides/anna-maria-island-weather.html`
- `src/_data/seoPages.json`
- `scripts/enforcement/content-voice-reader-phrases.js`
- `scripts/enforcement/content-voice-reader-phrases.test.js`
- `scripts/enforcement/content-voice-sitewide-words.test.js`
- `scripts/enforcement/content-voice-paths.js`
- `scripts/enforcement/content-lint-public-paths.test.js`
- `scripts/enforcement/ami-weather-ctr.test.js`
