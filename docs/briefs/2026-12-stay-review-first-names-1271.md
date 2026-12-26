# Brief: first names only on the large-group stay page reviews

- lifecycle: active — privacy repair for Site #1271; set `completed` with the merged PR number when it lands.
- task scope: the reviewer names in `reviewProof` for `/stays/large-group-vacation-rentals-anna-maria-island/` and the template line that prints them. Review text, dates, homes, titles, metadata and layout are outside this repair.
- persona: a guest reading reviews before booking a large-group home
- primary keyword: large group vacation rentals Anna Maria Island
- secondary keywords: private pool homes for groups
- audience pattern: a guest checks what past groups said
- proof source: Site #1271 and the first-name rule already used on the home, reviews and property pages (`scripts/guest-name.js`)
- required internal links: /properties/, /guides/
- CTA target: unchanged
- anti-claims: no change to any review text, rating or date

## Copy decisions

- Store first names only in `reviewProof`.
- Print each name through `guestFirstName`, so a future full name cannot show.
- Move the reviews block out of `stays.njk` into its own partial, because that file is over the size limit and may not grow. The rendered pages do not change.
- Lower `SEO_PAGE_FULL_NAME_CEILING` to 0.

## Readback

After the first regular publish that contains this change, fetch the live page and confirm each reviewer shows one name. The keep-or-revert entry is in `docs/status/page-ledger-live-checks.json`. Never restore a surname. Git history still holds the old names; rewriting it is a separate decision for Sawyer.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Large-group stays near Anna Maria Island; no ranking change intended |
| Searcher intent | Choose a home for a group |
| Current Seascape URL | `/stays/large-group-vacation-rentals-anna-maria-island/` |
| SERP observed date | 2026-12-26 |
| SERP stale after | 2027-01-02 |
| Current proof | Live page read December 26, 2026 shows three reviewers with a surname |
| Top visible competitors | No competitor read for this accuracy repair |
| Competitor angle | The site's own first-name rule decides it |
| Visual/format gap | None; existing blocks are edited in place |
| Seascape gap | One stay page shows guest surnames that every other review surface hides |
| Search fit | Existing pages; titles, descriptions, headings that rank, and routes unchanged |
| Local/GBP proof | Outside this repair |
| AEO/readback note | Check the removed wording is absent from the rendered pages |
| Recommendation | Show first names only |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a factual correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source check of `seoPages.json` and `stays.njk`, and a live-page read. SERP check skipped for this privacy repair; competitor pages were not fetched. |
| Content gap and Seascape answer | The reviews stay; only the surnames go |
| Design/format strategy | Reuse the existing blocks |
| Seascape proof available | The existing `guestFirstName` filter and its test |
| Tools/plugins used | Git source, live page reads, GitHub issue read, Site tests and build |
| Decision and reason | Protect guest names now; the change affects no search text the page targets |

## Source Files Changed In This Batch

- `src/_data/seoPages.json`
- `src/stays/stays.njk`
- `src/_includes/partials/stay-reviews-section.njk`
- `scripts/enforcement/guest-name.test.js`
- `docs/status/page-ledger-live-checks.json`
