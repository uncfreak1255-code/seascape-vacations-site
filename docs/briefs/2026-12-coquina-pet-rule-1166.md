# Brief: correct Coquina Beach pet guidance in two guides

- lifecycle: active — accuracy repair for Site #1166; set `completed` with the merged PR number when it lands.
- task scope: the Coquina Beach pet-friendly claims in `src/guides/bradenton-beach.html` (hero, beach paragraph, Pet-Friendly Tip card, pet-guide related-card teaser) and the one comparison line in `src/guides/anna-maria-city.html`. Titles, meta descriptions, routes, layout, house rules, service-animal policy, the held guides and the dedicated pet guide are outside this repair.
- persona: a guest planning an Anna Maria Island trip with a dog
- primary keyword: Bradenton Beach Anna Maria Island guide
- secondary keywords: Coquina Beach, Anna Maria City guide
- audience pattern: a guest checks which neighborhood and beach suit the trip, including whether the dog can come to the beach
- proof source: Site #1166 (Manatee County's Coquina Beach page says pets are prohibited, verified December 5, 2026) and the dedicated pet guide, which already states the rule
- required internal links: /properties/, /guides/
- CTA target: the existing Browse All Properties link on each guide
- anti-claims: no claim that any public beach on the island allows pets, no pet policy for Seascape homes, no new facts beyond the ticket's wording

## Copy decisions

- Bradenton Beach hero: drop the pet-friendly modifier on Coquina Beach.
- Bradenton Beach beach paragraph: replace the pet-friendly and leashed-dog claims with the county rule and Laurie Crawford Dog Park as the off-leash alternative, with a note to check the park's hours.
- Pet-Friendly Tip card: removed. Its only content repeated the inaccurate claim and was addressed to dog owners; the replacement paragraph is the single pet rule on the page. The pet-guide related card stays.
- Related-card teaser: neutral wording, "Local pet rules, patios and dog parks."
- Anna Maria City comparison: "Coquina Beach" without the modifier.

## Readback

Freeze the live pages read December 6, 2026 (matching Site main `a4a8c948`); the exact sentences are in the ledger baseline. After the first regular publish that contains this change, fetch both live URLs and confirm the pet-friendly Coquina claims and the dog-friendly-beaches teaser are gone, and that the Laurie Crawford Dog Park link and the pet-guide card link work. No early publish and no paid lookup. The keep-or-revert entry is in `docs/status/page-ledger-live-checks.json`, due December 14, 2026. Keep when the readback passes. A traffic drop leads to rewording, never restoring the old claim.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Bradenton Beach and Anna Maria City neighborhood guides; no ranking change intended |
| Searcher intent | Choose a neighborhood and check beach rules for a dog |
| Current Seascape URL | `/guides/bradenton-beach/`, `/guides/anna-maria-city/` |
| SERP observed date | 2026-12-06 |
| SERP stale after | 2026-12-13 |
| Current proof | Site #1166 cites Manatee County's Coquina Beach page; both live pages read December 6, 2026 matched the source claims |
| Top visible competitors | No competitor read for this factual repair |
| Competitor angle | The county rule decides the claim |
| Visual/format gap | None; existing copy blocks are edited in place |
| Seascape gap | Two guides told guests leashed dogs are welcome at a beach where the county prohibits pets |
| Search fit | Correct existing pages; titles, descriptions and routes unchanged |
| Local/GBP proof | Outside this repair |
| AEO/readback note | Check the removed claims are absent from rendered copy |
| Recommendation | Remove the claim, state the county rule, point to the dog park and the pet guide |
| Attack status | none found after named checks |
| Query variants inspected | None; no query study needed for a factual correction |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source check of Manatee County's Coquina Beach page as cited in Site #1166, and a live-page read of both guides. SERP check skipped for this factual repair; competitor pages were not fetched. |
| Content gap and Seascape answer | Dog owners need the rule and an alternative; the guide now gives both |
| Design/format strategy | Reuse the existing paragraph and related card |
| Seascape proof available | Site #1166 and the dedicated pet guide |
| Tools/plugins used | GitHub issue read, public page reads |
| Decision and reason | Correct the inaccurate claim now under the standing SEO accuracy authority (AGENTS.md, #1008) |

## Source Files Changed In This Batch

- `src/guides/bradenton-beach.html`
- `src/guides/anna-maria-city.html`
- `docs/status/page-ledger-live-checks.json`
