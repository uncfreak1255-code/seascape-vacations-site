# Brief: remove guest-savings lines from the four held guides

- lifecycle: active — accuracy repair for Site #1201; set `completed` with the merged PR number when it lands.
- task scope: the guest-savings and fee-avoidance lines in four guides that #1200 held back. Titles, meta descriptions, ranking headings, routes and layout are outside this repair.
- persona: a guest choosing a month or an area, then comparing where to book
- primary keyword: best time to visit Anna Maria Island
- secondary keywords: Anna Maria Island weather by month; Anna Maria Island vs Siesta Key; Anna Maria Island shelling
- audience pattern: a guest reads a planning guide, then compares the same home on several sites
- proof source: Sawyer's 2026-12-10 pricing decision (private record: agent-issues#238), recorded in `docs/briefs/2026-12-remove-direct-savings-claims.md`; his December 26 approval of this repair in chat
- required internal links: /properties/, /guides/
- CTA target: unchanged
- anti-claims: no claim that booking direct is cheaper, saves money or avoids fees; no claim that OTAs cost guests more; no new price or fee wording

## Copy decisions

- Follow the #1200 decisions: neutral full-total advice, or a true reason to book direct.
- Best-time guide: six blocks changed, including two the ticket did not list (the "Book direct" tip and the related card) and two "cleaner total" lines that implied the same saving.
- Weather, shelling and AMI vs Siesta Key: one bullet each becomes the same neutral full-total advice.
- SAVE50 stays. It is a real offer.

## Readback

After the first regular publish that contains this change, fetch the four live guides and confirm the removed lines are gone and the CTAs still link where they did. The keep-or-revert entry is in `docs/status/page-ledger-live-checks.json`. A traffic drop leads to rewording, never to restoring the claim.

Approved pictures refreshed on 2026-12-26 for only the edited pages: guide-ami-vs-siesta-key,guide-shelling-florida,guide-weather (phone and desktop). On 2026-12-29 the guide-ami-vs-siesta-key pair was taken again after main changed that page too.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Season, weather, area-comparison and shelling guides; no ranking change intended |
| Searcher intent | Plan timing or area for a trip |
| Current Seascape URL | `/guides/best-time-visit-anna-maria-island/`, `/guides/anna-maria-island-weather/`, `/guides/anna-maria-island-vs-siesta-key/`, `/guides/shelling-guide-florida/` |
| SERP observed date | 2026-12-26 |
| SERP stale after | 2027-01-02 |
| Current proof | Live best-time guide read December 26, 2026 still showed five fee-avoidance lines; source holds one line in each of the other three |
| Top visible competitors | No competitor read for this accuracy repair |
| Competitor angle | The business pricing decision decides the claim |
| Visual/format gap | None; existing blocks are edited in place |
| Seascape gap | Four guides still say booking direct avoids or beats OTA fees after the pricing decision |
| Search fit | Existing pages; titles, descriptions, headings that rank, and routes unchanged |
| Local/GBP proof | Outside this repair |
| AEO/readback note | Check the removed wording is absent from the rendered pages |
| Recommendation | Remove the claims and keep neutral total-comparison advice |
| OpenSEO evidence | skipped: factual correction that removes savings claims the pricing decision ruled out; no section, heading, title or ranking target changes |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a factual correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source check of the four guides and a live-page read of the best-time guide. SERP check skipped for this factual repair; competitor pages were not fetched. |
| Content gap and Seascape answer | Guests need a fair way to compare; the guides now say compare the full total |
| Design/format strategy | Reuse the existing blocks |
| Seascape proof available | Sawyer's pricing decision and the #1200 brief |
| Tools/plugins used | Git source, live page reads, GitHub issue read, Site tests and build |
| Decision and reason | The December 21 verdicts for #984, #985 and #998 are recorded, which was the stated trigger for this repair |

## Source Files Changed In This Batch

- `src/guides/best-time-visit-anna-maria-island.html`
- `src/guides/anna-maria-island-weather.html`
- `src/guides/anna-maria-island-vs-siesta-key.html`
- `src/guides/shelling-guide-florida.html`
- `docs/status/page-ledger-live-checks.json`
