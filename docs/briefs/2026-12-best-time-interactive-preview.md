# Brief: Best-time guide interactive redesign, hidden preview (2026-12-23)

- lifecycle: active
- task scope: Rebuild `/guides/best-time-visit-anna-maria-island/` around two interactive pieces, "Tap what you cannot stand" (rule out months) and "See your week on Anna Maria Island" (one week, hour by hour), with the full written guide kept below. Sawyer approved building it as a hidden preview on 2026-12-23. The draft PR stays unmerged until he approves it, and not before the 2027-01-04 read in `docs/status/page-ledger.json`.
- completion or successor: in progress. This supersedes the "no layout change" limit in [the November rescue](2026-11-best-time-ami-rescue.md) for this preview only. That brief's title and meta decisions stand.

## Content Gate Inputs

- persona: a traveler who has picked Anna Maria Island and is choosing a month or a week, often with other people who have different limits
- primary keyword: best time to visit anna maria island
- secondary keywords: best time to go to anna maria island; when is the best time to visit anna maria island; best time of year to visit anna maria island; anna maria island water temperature by month
- audience pattern: knows what would spoil the trip (crowds, heat, cold water, storms, school dates) before knowing which month to pick
- proof source: the guide's own month table (NOAA 1991-2020 normals for Sarasota-Bradenton Airport; NOAA station 8726384 at Port Manatee for water), `src/_data/properties.js` for home facts, `src/_data/poolHeatPolicy.json` for pool heat, Search Console free read 2026-11-23 to 2026-12-20
- required internal links: /stays/anna-maria-island-vacation-rentals/, /stays/anna-maria-island-beachfront-rentals/, /guides/anna-maria-island-weather/
- CTA target: the existing season choice links, stay box and booking kit, plus three home cards after the week view
- anti-claims: averages are not a forecast; no managed home placed on Anna Maria Island; no beach water reading claimed from the Port Manatee station; no savings, lowest-price or availability claim; no promise about how warm a pool gets

## Experiment And Readback Contract

- hypothesis: answering "which month" by ruling out what a reader cannot stand, then showing that week, sends more readers to a home without costing search clicks
- primary event: clicks from this route to a home or stay page (`guide_stay_click`, `guide_property_check_dates_click`, `guide_book_direct_click`)
- guardrail event: Search Console clicks and average position for this URL; email signup on this route
- entry criteria: Sawyer's approval, the 2027-01-04 read recorded, `npm run verify:release` green, live page baseline frozen in the page ledger
- readback window: first 7 complete days after production publish, then 28 days
- decision rule: baseline is 40 clicks, 4,949 impressions and position 4.5 for 2026-11-23 to 2026-12-20, to be refrozen on launch day. Restore the old page if the 28-day clicks fall below 28 or average position is worse than 6.5 with no matching sitewide drop. Keep it if clicks hold and clicks to homes are level or better. Otherwise record `insufficient evidence`.

## Gate 0 Search And Attack Receipt

No new paid lookup was run. The search evidence is the 2026-11-17 receipt in [the November rescue](2026-11-best-time-ami-rescue.md); it is past its stale date and supports keeping the title, description, address and written answer. It does not claim that current winners use interactive layouts.

| Field | Answer |
| --- | --- |
| Target query family | "best time to visit anna maria island" and its "go", "when" and "time of year" variants |
| Searcher intent | Guide/research with downstream guest booking |
| Current Seascape URL | `/guides/best-time-visit-anna-maria-island/` |
| SERP observed date | 2026-11-17 |
| SERP stale after | 2026-11-24 |
| Current proof | Search Console by page, 2026-11-23 to 2026-12-20: 40 clicks, 4,949 impressions, average position 4.5 |
| Top visible competitors | franmaxonrealestate.com, annamarialifevacationrentals.com and the other organic results named in the November receipt |
| Competitor angle | A month comparison, one favored season, or weather by month |
| Visual/format gap | Format parity unverified. The redesign is a product choice Sawyer approved from working prototypes, not a claim about ranking formats |
| Seascape gap | The live page answers by month only. It does not start from what the reader wants to avoid or show what one week is like |
| Search fit | Keep this URL. Title, description, H1, schema and written guide stay |
| Local/GBP proof | Not applicable to this guide query |
| AEO/readback note | The answer, month table, sections and FAQ stay in the HTML without scripts. AI citation effect is unmeasured |
| Recommendation | Build as a held draft PR, review on real devices, launch only on Sawyer's approval |
| Attack status | completed |
| Query variants inspected | The two head terms on desktop and mobile in the November receipt |
| SERP source | Saved OpenSEO report `Best-time AMI Gate 0 SERP — Nov 17, 2026` (`14e1e432-1117-4898-a139-dbea8f845c8e`) |
| Competitor URLs inspected | Titles and snippets in the 2026-11-17 capture. Page bodies fetched 2026-11-12 are historical context: `https://everydayfamilytravel.blog/best-time-to-visit-anna-maria-island/`, `https://www.annamaria.com/news-and-blog/anna-maria-island-weather/` |
| Content gap and Seascape answer | Let a reader remove months by dealbreaker, name what they give up, and see an average day in a chosen week |
| Design/format strategy | Interactive answer first, real homes next, full written guide below with the month table open |
| Seascape proof available | NOAA month values already on the page, managed-home facts and photos |
| OpenSEO evidence | `get_search_console_performance` read 2026-12-30 for this page, 2026-11-30 to 2026-12-27: 59 clicks, 5,361 impressions, position 4.4. Largest queries: "anna maria island weather" (305 impressions, position 5.2), "anna maria island" (271, 2.4) and "best time to visit anna maria island" (145, 2.1). Saved report `14e1e432-1117-4898-a139-dbea8f845c8e` (2026-11-17) shows an AI Overview and People Also Ask above the results. Decision: keep the best-time answer first, and keep the month-by-month weather table, the season sections and the FAQ in the page, because weather searches bring as many views as the timing ones. The free read and saved report answer this, so no paid lookup was run |
| Tools/plugins used | OpenSEO free Search Console read for 2026-11-23 to 2026-12-20; the saved November report. No paid lookup and no Hostaway call |
| Decision and reason | Build the preview on the existing URL. The search text is unchanged; Sawyer approved the format from working prototypes, and the held PR lets him judge it before any search traffic sees it |

## Visible copy

- Draft the copy: written for the prototypes Sawyer approved on 2026-12-23.
- Remove internal wording: done 2026-12-23.
- Check voice and specificity: done 2026-12-23 against `docs/style/`.
- Gulf figures: every figure on the page now uses the Port Manatee values in the month table.
- Independent voice review: `voice-editor` returned eight required wording changes on 2026-12-23; all eight are applied.
- Nightly lows and rain inches match `src/_data/weatherClimate.json`. Rain days here count a tenth of an inch or more, so they are lower than that file's 0.01 inch counts; the page states the threshold. Both were checked on 2026-12-23 against NOAA NCEI monthly normals 1991-2020, station USW00012871; all twelve months match.
- The pool-heat sentence is the existing `poolHeat` policy text. Price wording is part of Sawyer's preview approval.
- Photo credit: the sand behind the umbrellas is cropped and lightened from a CC BY-SA 4.0 photo; the credit is under "Where the numbers come from".

## Design notes for approval

The Instrument Serif answer headline, the umbrella scene and the drawn week scene are exceptions to `DESIGN.md` for this page only. They need Sawyer's approval with the before-and-after pictures.

## Source files changed in this batch

- `src/guides/best-time-visit-anna-maria-island.html`
- `src/assets/js/best-time-months.js`
- `src/assets/js/best-time-week.js`
- `src/assets/js/best-time-sky.js`
- `src/css/best-time-guide.css`
- `src/css/best-time-week.css`
- `images/best-time-sand.webp`
