# Banned Patterns

`npm run lint:content` blocks the fixed banned phrases (AI-sludge words,
throat-clearing, business jargon, mechanical contrast structures, internal
review wording, instruction-template openers, funnel-mechanics lines, internal
travel-planning shorthand and owner jargon). The pattern lists at the top of
`scripts/enforcement/content-voice.test.js` and
`scripts/enforcement/content-voice-reader-phrases.js` are the authority; add a
phrase there, with a failing sample, instead of listing it here. This file keeps only
what a pattern cannot judge.

## Language Bans

- generic tourism-board adjectives that say nothing
- vague importance claims in any wording, and fake certainty when the proof is missing
- `keeps X separate` and other review-template phrasing in visible page copy
- agent meta-commentary on the page's own positioning
- generic hospitality filler: `resort-style amenities` (name the actual amenities), `luxury` as a standalone descriptor
- UI logic narrated at the user (say "book this week", not "short booking window")
- owner pages that say `full service` five different ways and still never explain the leak
- `leak` / `leakage` as owner-page shorthand
- `the home` (prefer `your home`/`your property` when clear)
- visible copy must name the vacation the reader wants or the home they can open, not planning shorthand

## Proof Bans

- stale sitewide review-count claims used as universal proof
- invented amenities or equipment
- plural waterfront language when only one property is actually waterfront
- direct-beach claims on near-island pages that are intentionally not beachfront
- random stat insertion that is not backed by current source or approved proof assets
- putting proof disclaimers, methodology notes, or quote limitations in the opening paragraph when they belong in a source/proof box below the visitor-facing hook
- amenity labels, bedroom or bathroom counts, or feature claims that differ between `src/_data/properties-fallback.json`, `src/properties/<slug>/index.njk`, and `src/llms.txt` — pick one authority and propagate, do not let those three files tell LLMs three different stories
