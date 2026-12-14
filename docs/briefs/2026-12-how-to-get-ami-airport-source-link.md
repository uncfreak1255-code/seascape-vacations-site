# Brief: replace dead AMI Explorer airport source link

- lifecycle: active — factual outbound-link repair on one existing guide; set `completed` with the merged PR number when it lands.
- task scope: one sentence in `src/guides/how-to-get-to-anna-maria-island.html` section 01 (Nearest Airports). Replace the dead `amiexplorer.com/know/getting-here` citation with a live OpenStreetMap directions source for the same Manatee Public Beach endpoint. Titles, meta, layout, schema, internal links, airport card numbers, Plan Your Stay, and held guides are out of scope.
- persona: a traveler comparing SRQ, TPA and PIE drive times to Anna Maria Island
- primary keyword: how to get to Anna Maria Island (unchanged intent)
- secondary keywords: Anna Maria Island airports, SRQ to Anna Maria Island
- audience pattern: check nearest-airport drive times, then continue to lodging
- proof source: OpenStreetMap / OSRM car routing re-checked 2026-12-14 to Manatee Beach Park (Holmes Beach / Manatee Public Beach): SRQ about 15.6 mi / 32 min, TPA about 52.2 mi / 72 min, PIE about 44.1 mi / 64 min (traffic excluded). Live `amiexplorer.com/know/getting-here` returned HTTP 404; homepage and `/plan` returned 200; sitemap had no replacement getting-here page.
- required internal links: /properties/, /guides/
- CTA target: preserve the page's existing Browse All Properties and related-guide links
- anti-claims: no new drive-time numbers unless the re-check clearly contradicts the rounded cards; no fee numbers; no owner or partner names; no AMI Explorer homepage substituted as if it were the routing source

## Copy decision

- Before: "Airport source check: 2026-11-16." plus a link to AMI Explorer's OpenStreetMap routing estimates page.
- After: "Airport source check: 2026-12-14." plus a live OpenStreetMap car-directions link from SRQ to Manatee Public Beach, noting the same beach endpoint for TPA and PIE.
- Card and table miles/minutes stay as About 16/35, 52/75, and 44/65; the 2026-12-14 OSRM re-check matches those rounded estimates.

## Gate 0 Search And Attack Receipt

| Field | Evidence |
| --- | --- |
| Target query family | Existing how-to-get arrival intent; no ranking change intended |
| Searcher intent | Compare airport drive times to a named beach destination |
| Current Seascape URL | /guides/how-to-get-to-anna-maria-island/ |
| SERP observed date | 2026-12-14 |
| SERP stale after | 2026-12-21 |
| Current proof | Live page and Ahrefs broken-outbound flag; destination URL HTTP 404 confirmed 2026-12-14 |
| Top visible competitors | None fetched for this citation repair |
| Competitor angle | Source honesty, not SERP competition |
| Visual/format gap | None; one proof-copy sentence |
| Seascape gap | Section 01 cited a dead third-party URL for the drive-time source |
| Search fit | Correct the source note; title, description and route unchanged |
| Local/GBP proof | Outside this repair |
| AEO/readback note | Confirm the rendered sentence links to openstreetmap.org/directions and no longer names amiexplorer.com/know |
| Recommendation | Cite live OSM directions and keep rounded card numbers |
| Attack status | none found after named checks |
| Query variants inspected | None; factual outbound-link repair |
| SERP source | Not used |
| Competitor URLs inspected | Named checks: source check of `https://www.amiexplorer.com/know/getting-here` (HTTP 404), `https://www.amiexplorer.com/` and `/plan` (HTTP 200), plus OpenStreetMap directions / OSRM for SRQ/TPA/PIE to Manatee Public Beach (HTTP 200). SERP check skipped for this factual outbound-link repair. Competitor-page check skipped; no competitor page establishes the Seascape source citation. |
| Content gap and Seascape answer | Guests need a working source for the airport estimates already shown |
| Design/format strategy | Edit the existing proof sentence only |
| Seascape proof available | OSRM re-check 2026-12-14; existing guide-fact-repairs regression |
| Tools/plugins used | curl, OSRM public router, Nominatim, GitHub source read |
| Decision and reason | Standing SEO accuracy authority (AGENTS.md, #1008): replace the dead citation with a verifiable live source |

## Source Files Changed In This Batch

- `src/guides/how-to-get-to-anna-maria-island.html`
- `scripts/enforcement/guide-fact-repairs.test.js`
- `docs/briefs/2026-12-how-to-get-ami-airport-source-link.md`
