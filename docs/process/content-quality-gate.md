# Content Quality Gate

This file turns Seascape content quality from a style preference into a shipping rule.

## Copy Layers

- `reader copy`: visible headings, paragraphs, bullets, CTA copy, and table labels that speak to a guest or switching owner.
- `proof copy`: source notes, proof chips, mini-notes, chart captions, FAQ source notes, schema, and clearly labeled methodology boxes.
- `agent copy`: internal process language for Sawyer, Codex, Claude, role cards, prompts, or review workflow. It never ships in visible page copy, including helper lines like `Use this when`, `Read this if`, or `Open this page if`.

## No Brief, No Writing

Any PR that changes public page copy in `src/` must also change at least one
active brief in `docs/briefs/`.

For the normal case, keep one active brief per PR. If a PR intentionally carries
more than one search/content lane, every changed search-facing source file must
be named in the matching changed brief, and every changed brief must pass this
gate. If a page cannot point to a matching active brief, stop before writing.

## Required Brief Inputs

Every active content brief must include these flat bullets with real values:

- `persona:`
- `primary keyword:`
- `secondary keywords:`
- `audience pattern:`
- `proof source:`
- `offer claim:` (required when the page is owner-lane: `src/property-management/` or owner research routes). Name the line of `seascape-hub/context/owner-offer.md` the page exists to land. No offer line, no owner page: `lint:content` fails an owner-lane change whose brief lacks it, the same way it fails a missing brief.
- `required internal links:`
- `CTA target:`
- `anti-claims:`

These fields exist so the page builder, voice editor, and release gate are reading the same contract.

For AI-search, experimentation, or reread-driven batches, the active brief must
also carry these flat bullets with real values:

- `hypothesis:`
- `primary event:`
- `guardrail event:`
- `entry criteria:`
- `readback window:`
- `decision rule:`

These fields keep Page Builder, Release Gate, and the analytics reread on the
same measurement contract instead of letting a batch improvise proof after the
fact.

For search-driven page, metadata, redirect, or sitemap edits, the active brief
must also carry one filled `## Gate 0 ...` block from
`docs/process/seo-competitor-operating-loop.md` or
`docs/process/ranking-regression-rescue.md` with real values for:

- `Target query family`
- `Searcher intent`
- `Current Seascape URL`
- `SERP observed date`
- `SERP stale after`
- `Current proof`
- `Top visible competitors`
- `Competitor angle`
- `Visual/format gap`
- `Seascape gap`
- `Search fit`
- `OpenSEO evidence` (guides only)
- `Local/GBP proof`
- `AEO/readback note`
- `Recommendation` or `Recommended action`

Placeholder text like `to capture`, `fill after`, or `TBD` does not count.
The two SERP date fields must use `YYYY-MM-DD`, and `SERP stale after` cannot be
before `SERP observed date`. `Current proof` must name a dated analytics or
source receipt when one exists; generic `latest` proof without a date does not
count. `Search fit` must say why the current URL should win the query, where the
conversion should happen, or why the work should be killed/deferred. `Local/GBP
proof` and `AEO/readback note` may be marked not applicable, but only when the
brief explains why; bare `N/A` does not count.

This is the repo's check that a fresh live SERP or completed DataForSEO-style
competitor read happened before search-facing source edits start moving.

## Audience, benefit and next step

Use the existing brief when choosing copy, layout, form fields or links. Name the visitor, what they came to decide, and what might stop them. Lead with the benefit they care about. Give them a concrete reason to believe it, then make one relevant next step easy to find. Tell people what they get for sharing their details. When a claim falls short on evidence, replace it with the strongest specific benefit the sources support. Keep any material fee or condition beside the claim it qualifies.

- An owner comparing managers wants to know what they will keep and what work Seascape takes off their plate. Show what the owner can see on a monthly statement and invite them to request a revenue review for their home.
- A family researching where to stay may be choosing between two neighborhoods. Answer the comparison first, then link to homes that fit. Once they have a home and dates in mind, help them check availability. A policy or help page may fully serve its reader by answering the question.

Use the page's existing measure of success. A completed owner inquiry tells us more about lead capture than a click on the inquiry button. A guest checking dates, handing off to booking, and completing a verified reservation are distinct outcomes.

## Visible Copy Lane

Any PR that changes `reader copy` in `src/` must complete these editorial steps
before review or merge. Use native reasoning with the active brief and
`docs/style/`; no global writing skill is required:

1. **Draft the copy** around the reader decision, argument, and CTA
2. **Remove internal wording** to strip repo notes, internal labels, and process-heavy wording out of visible copy
3. **Check voice and specificity** for the final anti-slop pass on rhythm, fake specificity, and obvious AI texture. Run the `CONTENT.md` pre-publish checklist before the Voice Editor.

If the copy still sounds like a review template or repo note after step 3, rewrite it before you ask lint or a human to bless it.
If Page Builder can trace a sentence back to a role card, session prompt, or helper-note template more easily than to the brief, rewrite it before it lands in source.

After the copy chain, an independent Voice Editor pass must return `Approved`.
For existing-guide accuracy repairs, the targeted reviewer in
`docs/process/batch-workflow.md#existing-guide-accuracy-repairs` performs this
voice responsibility together with release verification. Other batches use
the existing Voice Editor lane.
`Reject` or `Needs rewrite` blocks human review, push, and merge. The verdict
applies to static page copy, copy generated by interactive JavaScript, and
reader-facing component configuration such as `guideConversionKit`.

The final voice pass removes AI texture; it does not get to remove answer
structure. On guide, stay, and research pages — the routes that get cited in
AI answers and snippets — the final voice step may not dissolve the standalone
answer block, the comparison table, or the first-200-word direct answer in the
name of rhythm, and it may not reintroduce hedging like `I think` or
`in our opinion` into a citable claim. When warmth and extractability conflict
on a citation-target page, keep the answer extractable and find the warmth
elsewhere in the paragraph. See `## SEO, GEO, And AEO Checks` below.

## Reader Copy Rules

- Answer the real decision in the first paragraph.
- Speak to `you/your` on owner pages instead of narrating from a distance.
- Keep proof language below the hook. Dataset limits, scenario labels, and methodology notes belong in proof copy, not the first paragraph.
- Prefer concrete operating moves over adjectives. Name channel mix, price protection, review follow-up, turnover scheduling, and maintenance follow-through.
- Do not ship internal workflow language like `approved inputs`, `accepted formulas`, or review-facing caveats in public body copy.
- Do not ship classification labels like `proven cost`, `likely cost`, or `missing information` in public body copy.
- Do not frame public copy like page instructions or agent prompts. Replace `Use this when`, `Use this if`, `Read this if`, `Open this page if`, or `Do not use this page if` with direct Seascape copy about the traveler, owner, or tradeoff.
- Keep internal funnel shorthand out of reader copy. `Trip shape`, `stay base`,
  `booking path`, `named option`, `right stay`, and `research mode` describe how
  the team routes a page. Translate them into the actual vacation, property, or
  next action a guest can picture.
- Do not ship leaked agent or developer notes as reader copy. That includes
  internal hub language such as `dead prefix`, raw template syntax such as
  `/stays/<slug>/`, and process instructions that tell the team how to use the
  page instead of helping a guest choose a stay.
- Do not ship unsupported portfolio-scale claims such as `managing hundreds of
  properties`. Do not state an exact portfolio count in evergreen owner copy,
  and do not imply Seascape manages homes on Anna Maria Island or Siesta Key
  when the current inventory is Bradenton and Sarasota.
- Stay leaf stats must count the homes actually listed on that page. A
  collection that shows three matched homes must not present the full portfolio
  count as `Direct-book homes`.

## SEO, GEO, And AEO Checks

- The first paragraph should answer the searcher's question fast enough to stand alone in search, AI answers, or snippets.
- Public pages should carry the internal links named in the active brief, not generic footer-only routing.
- Schema, source notes, and proof assets should support the page instead of replacing the reader-facing answer.
- Each citable stat should be able to stand alone in one sentence without extra internal explanation.
- New pages should make the entity and destination clear: who Seascape is, what page family the route belongs to, and what conversion step comes next.

## Enforced Now

`npm run lint:content` currently blocks:

- unsourced savings percentages and stay price-advantage phrases that lack a `sourcedClaims.json` row

The full `npm run verify:release` runs these same tests in its full suite after
building fresh, under the same worktree lock. Passing it satisfies content lint;
the editorial steps and Voice Editor pass remain required. Commit and merge
proof chains build through standalone content lint, then run the suite and link
checks without rebuilding. Each invocation proves its own current files.

- banned generic phrasing called out in `docs/style/banned-patterns.md`
- donor-mined AI rhythm patterns like `here's the thing`, `here's why`, `this matters because`, `when it comes to`, `at the end of the day`, `full stop`, and mechanical setup-reveal contrasts like `not just X but also Y`, `X is not the problem. Y is.`, or `it feels like X. It is actually Y.`
- generic donor-mined business wrappers like `unpack`, `landscape`, `double down`, `circle back`, `navigate challenges`, and vague importance claims like `the stakes are high`
- internal-process phrases like `approved benchmark` or `approved inputs` in public copy
- gray internal phrases like `planning math`, `marketplace-fee exposure`, `source-bounded`, `accepted formulas`, `proof boundaries`, `proven cost`, `likely cost`, or `missing information` in public copy
- internal guest-funnel shorthand such as `trip shape`, `stay base`, `booking path`, `named option`, `right stay`, or `research mode`, including visible copy generated from JavaScript interaction data or component configuration
- instruction-template phrasing in source or copy-generating data surfaces, including `Use this when`, `Use this if`, `Use it when`, `Read this if`, `Open this page if`, `Do not use this page if`, and close variants that sound like a role card instead of Seascape copy
- leaked internal reader copy such as `dead prefix`, raw `/stays/<slug>/` template syntax, or `managing hundreds of properties` in public `src/` copy (not `docs/process`)
- stay leaf pages that use total portfolio count as `Direct-book homes` instead of the matched homes listed on the page
- `observed`, `scenario`, or `methodology` in the first visible paragraph
- detached owner voice where `the owner` outnumbers `you/your`
- vague owner claims like `attentive local operations`, `clearer owner communication`, or `quiet misses`
- public content PRs that skip the active brief or omit the brief's required internal links
- visible-copy promotions without passing content lint (`npm run lint:content`
  or the full `npm run verify:release`) and a Voice Editor pass

## Required Read Before A Content PR

Before writing or reviewing content, read:

- the active brief in `docs/briefs/`
- `docs/style/voice.md`
- `docs/style/banned-patterns.md`
- `docs/style/approved-examples.md`
- this file
