# CONTENT.md: how Seascape writes

This file is for every agent, bot or person who writes or edits words on seascape-vacations.com. It does for words what `DESIGN.md` does for looks.

Use Seascape's brand voice for the site and for both owner and guest marketing. Reserve Sawyer's
personal voice for messages he sends. For a campaign landing page, continue the existing brief
and follow [Hub's marketing guide](https://github.com/uncfreak1255-code/seascape-hub/blob/main/docs/agent-rails/marketing-brand-settings.md).
Keep the campaign's audience and action aligned. Advertising layouts can vary. Site pages still
follow `DESIGN.md` and the checks below. Routine page edits need no marketing plugin.

It sits on top of the rules that already exist. Read them in this order:

1. This file, for the voice, the patterns and the hard rules.
2. `docs/style/writing-style-guide.md`, `docs/style/voice.md`, `docs/style/banned-patterns.md`, `docs/style/approved-examples.md`.
3. `docs/process/content-quality-gate.md` and `docs/agents/rules/content-gate.md` for the workflow and the Voice Editor.

If two rules disagree, the stricter one wins. This file adds no second banned-word list. `docs/style/banned-patterns.md` keeps what a pattern cannot judge. The lint lists live in `scripts/enforcement/content-voice.test.js` and `scripts/enforcement/content-voice-reader-phrases.js`.

---

## 1. Hard rules (never break these)

| Rule | What it means on the page |
|---|---|
| Fee wording | Do not invent a fee percent, range, dollar amount, admin fee or minimum. The owner hub currently publishes the approved statement in `src/_includes/partials/owner-fee-statement.njk`. Other owner copy uses "a share of your home's net rent" and "we quote your exact fee after looking at your home" unless Sawyer has approved published numbers. The three new owner page types in `AGENTS.md` state no Seascape percentages, fee amounts, admin fees or minimums. |
| Names on the page | Guide bylines and article schema use "Sawyer Beckett". The owner hub currently names Sawyer and Patrick together; keep that published wording unless the same PR updates the tests that pin it. Do not add Patrick to a page whose brief or tests forbid the name. "David" is a retired name. Do not use it. Elsewhere say "we" or "our local team". |
| We manage, owners own | Seascape manages homes for their owners. Never write that Seascape owns them. "Our homes" as shorthand for the collection is fine. |
| Catalog count and place | Take the home count from `src/_data/properties-fallback.json` (or `homeCountWord` on owner templates). The current catalog is 8 managed homes in Bradenton and Sarasota. Sarasota Luxe is the Sarasota home. None is on Anna Maria Island. Dockside Dreams is the only waterfront home. Check the catalog before stating any other split. `docs/process/content-quality-gate.md` still bars an exact portfolio count in evergreen owner copy that is not derived from that catalog. |
| Ratings need a source and a month | Name the platform and the month every time. Never mix a Google rating with a home's Airbnb rating. Never invent a company-wide rating or a review count. Do not state a Google review count unless a current source in this repo records it. |
| Not the Miramar Beach resort | Seascape Vacations is not the Seascape Golf, Beach and Tennis Resort in Miramar Beach or any other similarly named business. Say that in schema, `llms.txt` and the About page. Keep it out of a page intro or a hero. |
| Verified facts only | Amenities, beds, capacity: `src/_data/properties.js` and `src/_data/properties-fallback.json`. Pool heat: `src/_data/poolHeatPolicy.json`. Owner proof: `src/_data/ownerProofAssets.json`. Business facts: the Hub. Unknown is not "no". Write "isn't listed" or ask, never guess. |
| No fixed saving | Never promise that booking direct is cheaper by an amount or a %. Tell guests to compare the complete total. Never invent a fixed percentage discount, a best-rate guarantee, or a free-pool-heat promise. Pool heat follows `src/_data/poolHeatPolicy.json`: paid on the listed homes, no charge at The Coastal, included at Relaxing Oasis. |
| No new guest pages | The 90-day focus is guides to bookings. Improve existing pages. Do not create a page for each search variation. New pages still need `open next batch` or a founder exception. The three owner page types in `AGENTS.md` are that exception. |
| Guide titles stay put | Change a guide's title or meta only if its rank drops more than 2 places. Check its settle window in `docs/status/page-ledger.json` before any edit. |
| Sawyer decides some words | Fee wording, rental-price wording (including pool heat prices), legal and cancellation wording, and any new page except the owner types named in `AGENTS.md`. Draft it, then ask. |

---

## 2. The voice

Seascape sounds like a local who runs these homes and would rather tell you the truth than sell you. Warm, plain, specific. Never gushy, never legal.

| Trait | Sounds like | Does not sound like |
|---|---|---|
| Reader first | "Room for 16, with two hot tubs." | "Seascape Vacations is the locally owned vacation rental manager..." |
| Plain | "Book direct and compare the full price." | "Leverage direct-booking value across channels." |
| Specific | "Two hot tubs and a putting green." | "Luxurious, spacious accommodations." |
| Honest | "A hot tub isn't listed for this home." | "No verified hot tub." |
| Calm about money and rules | "Pool heat is $40 a night, capped at $280 a stay." | "Great news! Heat your pool!" |
| Local | "The closest Seascape home to IMG Academy." | "Steps from paradise." |

Tone moves with the moment. Warmer in welcomes, reviews and confirmations. Flat and exact for prices, rules, cancellation, payments and errors. No exclamation marks in errors, rules or prices.

Site copy is "we" (Seascape Vacations). Guest messages are Sawyer in first person. Do not carry the message style (many exclamation marks, "so grateful") onto the site.

The pool-heat line in the table is the paid-home rate from `src/_data/poolHeatPolicy.json`. The Coastal and Relaxing Oasis use their own approved sentences.

### Would they repeat it?

Before drafting a page, email, ad, post or letter, read [Would they repeat it?](docs/style/would-they-repeat-it.md). Answer the reader's real question, make a true fact recognizable, say the catch and help before you sell. Prices, rules and problems stay plain.

---

## 3. Writing rules

1. **Lead with what the guest gets.** The headline answers "what's in it for me". Who we are, how we checked, and when, go lower.
2. **One job per section.** If a section explains, it does not also disclaim. Proof goes in a labeled source line under it.
3. **One fact per sentence.** Split anything over about 25 words. Paragraphs stay at 3 sentences or fewer on guest pages.
4. **Use the words guests use.** Check Search Console queries and guest reviews. "Pool heat", not "pool heating service". "Sleeps 12", not "occupancy capacity".
5. **Say "you".** Use "we" only after the page has named Seascape Vacations. Never use "we" in an error message.
6. **Numbers as numerals.** "8 homes", "12 guests", "$40 a night". Spell out a number that starts a sentence.
7. **Dates people read.** "September 2026" or "September 4, 2026". Never "2025-08-10" in visible copy.
8. **Buttons and links say where they go.** {verb} + {noun}: "Check dates", "Compare homes", "Request a revenue review". Never "Click here", "Learn more" alone, or "Submit".
9. **Pair the primary CTA with one low-friction line.** Put one short, truthful line right beside or beneath the primary booking button and the primary owner-inquiry button. Guest booking: "You'll see the full total before you pay." (the live trip form already says "You'll see the full price before you pay."). Owner inquiry: "We quote your exact fee after looking at your home." Never invent a fixed percentage discount, a best-rate guarantee, or a free-pool-heat promise to fill that line.
10. **Sentence case** for headings, buttons and labels. Proper nouns stay capitalized.
11. **Claims carry their proof or come out.** A rating stays only with its platform, count and month from a current source. "Top-rated" alone goes.

---

## 4. Do and don't

| Do | Don't |
|---|---|
| "What guests say after they stay" | "Seascape Vacations reviews: 12 quotes from 4 homes" |
| "You'll see the full price before you pay." | "Current availability and reservation terms are confirmed at checkout." |
| "No pets at this home. Service animals are welcome." | A legal paragraph as the first line of the pet answer |
| "Check dates" / "Compare these homes" | "Submit" / "Click here" / "Learn more" |
| "Direct isn't always cheaper, so compare the full total." | Repeat "There is no fixed saving." four times on one page |
| "From guest reviews on our booking listings, September 2026." (small, under the reviews) | "Checked September 4, 2026." in the hero |
| Put "not the Miramar Beach resort" in schema and About | Put it in the intro paragraph |
| "Help with your reservation" | "Help With A Current Reservation" |
| "A hot tub isn't listed for this home." | "No verified hot tub." |
| Answer the follow-up question on the same page | Make a new page for each way people phrase it |

The banned words and phrases list (`nestled`, `curated`, `Use this when`, `trip shape`, `proof boundaries` and the rest) is enforced from the lint files named at the top of this document. `docs/style/banned-patterns.md` keeps the bans a pattern cannot judge.

---

## 5. Trust lines: reviews, ratings, dates and sources

Fine print is still written for people. It just sits lower and smaller.

- **Order on the page:** headline (what the guest gets), then the proof itself (the reviews, the photo, the price), then one short source line.
- **Source line pattern:** `From [where], [Month Year].` For example: "From guest reviews on our booking listings, September 2026." or "Details from this home's booking listing, September 2026."
- **Review attribution:** name, month and year, rating, home. Quote word for word. Never edit a guest's words except to cut, and mark cuts with "...".
- **Counts:** do not count quotes for the reader. Show them. A count only appears when it is the platform's own count with a source and month.
- **Ratings:** one source per number, always named. Never average across Google and Airbnb.
- **Page dates:** "Updated December 1, 2026" only when the content really changed. The visible date matches `dateModified`. One page date. Fact dates live in source lines.
- **Qualifiers that change the decision** stay next to the claim, in plain words. "Sleeps 12. Airbnb and Vrbo list a lower cap for this home." Not in a separate disclaimer box.
- **Who wrote it:** guides keep "Reviewed by Sawyer Beckett" with one line about who he is. The byline never carries a disclaimer.

---

## 6. Page patterns

### Homepage
- Hero: a short headline about the guest's trip, then one line naming the homes and the place ("Private-pool vacation homes in Bradenton and Sarasota").
- Pass the paste test: if a competitor could use the headline and subhead unchanged, the subhead is not specific enough.
- Section headlines tell one story when skimmed. "About us" and "Features" are labels, not headlines.
- Owner block: one question owners recognize, one plain offer, one button, and the owner low-friction line from rule 9.
- Reviews: real quotes, attributed, with a small source line.
- Primary booking CTA: the guest low-friction line from rule 9, beside or beneath the button.

### Property page
- H1 is the home's name. The first line says what makes it different, in under 12 words ("A private waterfront dock, pool and spa.").
- Sleeping, pets, pool heat, parking, check-in: each answer starts with yes, no or the number, then the detail.
- Facts that apply to another home stay on that home's page.
- Booking block: "Choose your dates and group size." Then the button, with "You'll see the full total before you pay." (or the live "full price" line) right beside or beneath it.
- Source line at the bottom, short and dated by month.

### Stay collections (`/stays/`)
- First paragraph answers the search in 40 words or fewer: which homes, where, the one thing that matters (beach drive, heat price, capacity).
- One fact stated once. If a price or exception appears in the intro, the FAQ links back or restates it in one sentence, not five.
- Mainland honesty: "These homes are in Bradenton, not on Anna Maria Island. Plan to drive to the beach."
- Primary booking CTA carries the guest low-friction line from rule 9.

### Guides
- First 40 words answer the main question. Keep the gate's first-200-word direct answer, answer block and comparison table.
- A "Direct answer:" label is fine where tests require it. Do not repeat the same paragraph above and below it.
- Question headings only for questions guests really ask (Search Console, People Also Ask, guest messages). Answer in the first sentence under the heading. Other headings are statements.
- Each guide links in the text to the bookable homes that fit, with an anchor that names them.
- First-hand detail beats general advice. "Near the Warner Bayou boat ramp" beats "convenient location".
- A primary booking CTA on a guide carries the guest low-friction line from rule 9.

### Reviews
- Headline about guests' experience. Subhead names the homes and the place. Reviews come right after.
- Source line under the reviews. Disambiguation and legal entity go in schema and on About.
- No company-wide star rating unless it is a sourced Google rating with the month named.

### Owner pages
- Lead with the owner's money and peace of mind: what the home earned, what needs attention.
- "You" and "your home". Plain operating facts (who answers the phone, when statements arrive).
- Fee language follows the hard rules. No software vendor names on owner pages (`docs/style/voice.md`).
- One clear next step: "Request a revenue review", with "We quote your exact fee after looking at your home." right beside or beneath the button.

### About
- The one place for who we are: Seascape Vacations manages the catalog homes in Bradenton and Sarasota, the people who run them, phone number.
- The one visible place for "not the Miramar Beach resort or other similarly named businesses", written as one calm sentence.
- Keep the published team line unless a copy PR updates it and its tests together.

### FAQs
- Real questions, in guest words. The answer's first sentence stands alone if quoted.
- Keep FAQs because guests and AI answers use them. Visible answers and any FAQPage markup must match word for word.

### Forms, errors, empty states, support
- Labels name the thing ("Email"), buttons name the action ("Send my question").
- Errors say what happened and what to do, without "we" and without "please": "Your email didn't save. Try again in a minute."
- Empty states give the next step: "No homes match those dates. Try flexible dates or a smaller group."
- Support pages point to the one place with the binding terms, once: "Your cancellation terms are on your checkout page. That page is the one to go by."
- Primary booking and owner-inquiry submits carry the matching low-friction line from rule 9.

---

## 7. SEO and AEO rules

Google's own guide says optimizing for AI answers "is still SEO". Plain, specific, first-hand writing is the strategy. These rules keep it findable and quotable.

1. **Facts in visible text.** AI answers cite pages whose text supports the claim. Schema does not replace text.
2. **Entity in the natural places.** "Seascape Vacations" plus "Bradenton" or "Sarasota" in the title, meta description, H1 or first paragraph, wherever it reads naturally. Disambiguation stays in schema `disambiguatingDescription`, `llms.txt` and About.
3. **Answer first.** Main answer in the first 40 words. Each section's answer in its first sentence.
4. **Quotable sentences.** One fact per sentence, with the noun named ("Pool heat at The Oasis is $40 a night"), not "It's $40" three paragraphs from the subject.
5. **Follow-ups on the same page.** Cover the 5 to 8 questions a guest asks next. Never one page per phrasing. Google calls that scaled content abuse.
6. **Titles:** 65 characters or fewer, unique, what the page is about first, brand last. **Meta descriptions:** 160 characters or fewer, a full sentence, no disclaimers.
7. **Dates honest.** Change "Updated" only for a real change. Do not touch dates to look fresh.
8. **Sources beside claims.** Link the source (county, airport, platform) in the sentence or the source line.
9. **Schema is hygiene.** Keep it accurate and matching the page. Do not add schema expecting more AI citations.
10. **Internal links:** every guide and stay page links to bookable homes with descriptive anchors.

---

## 8. Before and after (writing patterns)

These examples teach the voice. They are not a live-page rewrite. Check the current page before you reuse a sentence. If a test pins the old wording, update that test in the same copy PR.

**1. Reviews intro.** Lead with "What guests say after they stay." Put the source line under the reviews, dated by month.

**2. Property source note.** "Details from this home's booking listing, September 2026. You'll see live dates, the full price and cancellation terms before you pay."

**3. Unknown amenity.** "A hot tub isn't listed for this home." Do not write "no verified hot tub."

**4. Book-direct answer.** One direct answer, then "Direct isn't always cheaper, so compare the full total with Airbnb or Vrbo first."

**5. Guest support.** H1 "Help with your reservation". Legal wording stays Sawyer's call.

**6. Paid pool heat.** "Yes, as an add-on. It's $40 a night, capped at $280 a stay." Then that home's facts from `src/_data/poolHeatPolicy.json`. Price wording needs Sawyer's yes.

---

## 9. Pre-publish checklist

Run it on every copy change, then run `npm run lint:content` and the Voice Editor as the content gate says.

- [ ] Headline says what the guest (or owner) gets. It fails the competitor paste test.
- [ ] You can point to the line a reader would repeat (`docs/style/would-they-repeat-it.md`).
- [ ] Main answer in the first 40 words. Required answer blocks and tables are intact.
- [ ] No disclaimer, method note, count or check date above the fold. Source line is short, dated by month, and below the proof.
- [ ] Every fact traces to `properties.js`, `properties-fallback.json`, `poolHeatPolicy.json`, `ownerProofAssets.json`, the Hub or a linked source. Unknowns say "isn't listed" or "ask us".
- [ ] Hard rules: no invented fee number, names follow section 1, "manage" not "own", catalog count and place, ratings named with source and month, no Miramar disambiguation in visible intros.
- [ ] Primary booking and owner-inquiry CTAs have one truthful low-friction line beside or beneath the button. No invented discount, best-rate guarantee, or free-pool-heat promise.
- [ ] One fact stated once per page. Repeats become a link or one short sentence.
- [ ] Sentences mostly under 25 words. Paragraphs 3 sentences or fewer on guest pages.
- [ ] Buttons and links are {verb} + {noun}. No "Click here", "Submit" or bare "Learn more".
- [ ] Sentence case. Numerals. Readable dates.
- [ ] Title 65 characters or fewer, meta 160 or fewer, both without disclaimers.
- [ ] Question headings only where guests really ask, answered in the first sentence.
- [ ] Visible FAQ answers match any FAQ markup. "Updated" date changed only for a real change.
- [ ] No banned pattern from `docs/style/banned-patterns.md` or the lint lists named at the top of this file.
- [ ] Anti-slop pass done (no hype words, no "please note").
- [ ] Any test that pins the old sentence is updated in the same PR to check the fact.
- [ ] Guide title and meta freeze and settle window respected. Not a new guest page. Fee, price, legal or cancellation wording has Sawyer's yes, except the owner-page types `AGENTS.md` already allows.
