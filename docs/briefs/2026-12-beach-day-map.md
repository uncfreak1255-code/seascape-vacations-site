# Brief: Beaches Guide, Photo Day

- lifecycle: active
- current scope: rebuild `/guides/anna-maria-island-beaches/` around photos of the beaches, in the order a day takes them, with one small map lower down. This replaces the island day map as the opening. On 2026-12-29 Sawyer said the page looked fine but "everywhere I look there's a map" and asked for it to be read as a guest would. He approved a photo-led rebuild for him to see.
- 2026-12-30: Sawyer called the photo round "still just basic", saw a private sun-slider preview and said "I like that guide. You can use that title and attack it With seo and aeo expertise". He asked for River House among the homes. That is what this page now is.
- approval: on 2026-12-30 Sawyer said "yes move the homes up and fix the FAQ answer" and "run pstack on it and merge when you think its ready". The 2026-12-28 verdict on PR #1056 is recorded in `docs/status/page-ledger-verdicts.json` (`keep-no-lift`), so the measurement hold is over.

## Content Gate Inputs

- persona: a visitor picking a beach for the day. Three worries: a parent who fears a full lot, a couple who want sunset without a crowd, and someone bringing a parent who uses a wheelchair.
- primary keyword: anna maria island beaches (unchanged)
- secondary keywords: best beaches anna maria island (unchanged)
- audience pattern: the searched phrase as the headline, the answer as the bold line under it, then one day told by the sun. Each beach stands at the hour it suits, with the facts that decide it and who should skip it. After the two main beaches, "Manatee Beach or Coquina Beach?" answers in two sentences, compares all five in a table and links one home's dates. The day ends at three homes. Then swimming safety, getting there with one map, when to come and questions.
- proof source: beach services below; home claims from `src/_data/properties.js`; distances from `src/_data/seoPages.json`; positions from `src/_data/guidePlaces.json`.
- required internal links: /properties/, /guides/, and three homes: Dockside Dreams, The Oasis and River House (no drive time; "about five miles from Anna Maria Island beaches", from `src/_data/guideStayHere.json`)
- CTA target: "Check dates" (`guide_property_check_dates_click`, placement `photo_day_compare` after the beach choice and `photo_day` at the end), then the home pages (`guide_stay_click`, placement `photo_day`) and /properties/; the booking kit and sticky bar are unchanged
- anti-claims: no guaranteed crowd levels, no promise of a space, no Seascape home on Anna Maria Island, no restroom, lifeguard or access claim without a source. "Full by 10am on peak-season weekends", "about 200 spaces" and "rarely fills" repeat what the guide already says; the rebuild adds no new capacity or fill time. No invitation to swim at Bean Point (`bean-point-swim-safety.test.js`). No picture of Manatee Beach that is not Manatee Beach; if it is an old postcard, the caption says so.

## Gate 0 Search And Attack Receipt

| Field | Answer |
| --- | --- |
| Target query family | best beaches (on) anna maria island; anna maria island beaches |
| Searcher intent | Informational: a visitor choosing which island beach to go to, and whether it is safe to swim |
| Current Seascape URL | https://seascape-vacations.com/guides/anna-maria-island-beaches/ |
| SERP observed date | 2026-12-29 |
| SERP stale after | 2027-01-28 |
| Current proof | Search Console 2026-06-26 to 2026-12-26: 0 clicks on the main queries. "best beaches anna maria island" 271 impressions, position 25.9; "best beach on anna maria island" 89, 29.5; "anna maria island beach" 82, 40.3 |
| Top visible competitors | teresaannmoon.com, somewheredownsouth.com, annamariaisland.com, compasshotel.com, tripadvisor.com |
| Competitor angle | Lists of every beach, one paragraph each |
| Visual/format gap | The lists do not say which beach suits which hour, or who should skip one |
| Seascape gap | Not in the mobile top 10 for any of five queries. The page describes each beach four or five times, repeats a map in every section and buries lifeguard hours and wheelchair access |
| Search fit | Title, description and canonical stay (guide title and meta freeze). The h1, headings and body change, and the FAQ text and its JSON-LD change together |
| Local/GBP proof | Not applicable: no local-pack or Google Business change |
| AEO/readback note | "Manatee or Coquina?" is a related question on both main queries, so the page answers it first, in plain text. The effect on AI answers is unmeasured |
| Recommendation | Improve the existing page; approved by Sawyer on 2026-12-30 |
| Attack status | completed |
| Query variants inspected | best beaches anna maria island; best beach on anna maria island; anna maria island beaches; two more in the report, all mobile |
| SERP source | Saved OpenSEO report ac07a434-5522-44c7-b9d2-29fa22873446, 2026-12-29 |
| Competitor URLs inspected | https://www.annamariaisland.com/; https://teresaannmoon.com/; https://somewheredownsouth.com/ (results read in the report; pages not opened) |
| Content gap and Seascape answer | Searchers ask Manatee or Coquina, can you swim, best for families, best for shells, and where to park. Each gets one direct answer |
| Design/format strategy | One drawn sky and sea that the reader moves through the day by scrolling or sliding the sun; a card per beach; one table. One small map |
| Seascape proof available | County and city sources below; drive times from `src/_data/seoPages.json` |
| Tools/plugins used | OpenSEO keyword and result-page lookups (about $0.15); free Search Console reads |
| OpenSEO evidence | ac07a434-5522-44c7-b9d2-29fa22873446, 2026-12-29: lead with Manatee versus Coquina, then swimming, families, shells and parking. Search Console, 2026-06-27 to 2026-12-27, read 2026-12-30: "best beaches anna maria island" 273 impressions at 25.9 and "best beach on anna maria island" 90 at 29.5 put "best beaches on Anna Maria Island" in the h1; "coquina beach vs manatee beach" at 11.7 keeps the comparison; public access and closing-time queries add two questions. No other page of ours competes for these |
| Decision and reason | Rebuild on the same address. The page has almost no clicks to lose and does not answer what people ask |

Dog-beach searches belong to `/guides/pet-friendly-anna-maria-island/` and are not targeted here.

## What changes

- The h1 becomes "The Best Beaches on Anna Maria Island", with "Before 10, Manatee. After 10, Coquina." as the bold line under it. Both approved by Sawyer on 2026-12-30.
- The sun slider replaces the photo opening. In that day's review a fresh judge ranked the slider preview first.
- The FAQ's best-beaches answer now leads with Manatee and Coquina, and sends people to Bean Point for sunset and shells, not swimming. The FAQ gains "Where is public beach access on Anna Maria Island?" and "What time do Anna Maria Island beaches close?". The public-access and free-parking answers carry the Bean Point swim warning. The visible text and the JSON-LD match.
- Every safety sentence from the live page stays, including where children should swim and the water safety heading.
- The Article JSON-LD headline follows the h1.
- Title, description, canonical and og/twitter do not change.
- Each beach appears once as a card. The map in every section, the chooser and the opening map go; one small map stays.
- The whole page is on the current look (`guideLook: v4`).
- The page says plainly that our homes are on the mainland.

## Source Files Changed

- src/guides/anna-maria-island-beaches.html
- src/_includes/layouts/guide-planning.njk
- src/_includes/partials/photo-day.njk
- src/css/photo-day.css
- src/assets/js/sun-day.js
- src/assets/js/sun-day-scene.js
- src/_data/beachDays.js
- src/_data/guidePlaces.json

## Sources checked 2026-12-30

- Manatee County beach pages (links below): Manatee Beach is open sunrise to 10pm and Coquina Beach sunrise to sunset, "unless otherwise posted". Lifeguards 9am to 5pm, later in summer.

## Sources checked 2026-12-29

- Manatee County, [Coquina Beach](https://www.mymanatee.org/connect/locations/location-details/coquina-beach): playground, concessions, gift shop, grills, picnic tables, showers, beach wheelchairs, walking trail, trolley stop, lifeguards.
- Manatee County, [Manatee Public Beach](https://www.mymanatee.org/connect/locations/location-details/manatee-public-beach): the same, plus water fountains. Pets prohibited. Parking can flood after summer rain. Free beach wheelchairs on 941-587-4902 and a 100 foot beach mat.
- Manatee County, [lifeguarded beaches](https://www.mymanatee.org/services-and-amenities/service-listing/service-details/find-a-lifeguarded-beach): Coquina, Cortez and Manatee only.
- Manatee County, [conditions](https://www.mymanatee.org/services-and-amenities/service-listing/service-details/check-beach-conditions): updated 10am and 3pm.
- Manatee County, [Route 5](https://www.mymanatee.org/services-and-amenities/service-listing/service-details/ride-route-5-anna-maria-island-trolley): free, 6am to 10:30pm daily, every 20 minutes, City Pier to Coquina Beach.

- Bean Point drownings and sign wording: the Herald-Tribune and AMI Sun links in `docs/briefs/2026-12-audit-accuracy-repairs.md`.
- Coquina's south end: visitors report no-swimming signs by the pass, and county lifeguards say to swim near a staffed tower. The page tells people not to swim there; it does not describe the signs.

## Sources checked 2026-12-23

- Manatee County (mymanatee.org): lifeguards, restrooms, showers, playground, beach wheelchairs and mats, free parking.
- City of Bradenton Beach (cityofbradentonbeach.com/180/Parking): city lots by Bridge Street close at 9pm.
- Photos: Wikimedia Commons, CC BY-SA, credited at the foot of the page with links.

- Larger photo files come from `docs/design/experiments/guide-look-study/photos/`; sources in `photo-sources.md` there.

## Measurement

- Baseline, frozen 2026-12-30: the 28 days from 2026-11-25 to 2026-12-22. Search Console, final: 1 click, 526 impressions, position 14.5 (results log `m-0ccced103deb1369`). GA4: 4 organic sessions, 0 organic stay clicks (the 2026-12-29 verdict note in `page-ledger-verdicts.json`). The window overlaps the December core update.
- Verdict: the Monday on or after 34 days live, so 2027-02-08 if it publishes on 2026-12-31. Revert if clicks or impressions fall 30% or more and the fall is not sitewide.
- Also read: `guide_property_check_dates_click` with placements `photo_day_compare` and `photo_day`, and `guide_stay_click` with placement `photo_day`.
- The page-ledger row and prediction ship in PR #1328. Set `shipped` to the first publish date.
