# Golden Routes — the Seascape design conformance bar

These routes are family references for composition under the current v4
`DESIGN.md` law. Some still carry pre-v4 colors, type or treatments from
`system.legacy`: copy their structure, never those tokens, and take colors only
from `system.colors`. Preserve useful family composition without copying
anything `DESIGN.md` lists under "Retired on new surfaces".
When a new or rebuilt page needs a "what good looks like" target, match one of
these — not an arbitrary legacy page. They are the conformance bar (must meet the
`DESIGN.md` law), which is distinct from the visual-regression baseline (must not
change pixels unexpectedly).

New or rebuilt pages must use shared layout and tokens (no per-page `<style>`
shell or inline hex; pass `npm run lint:design`), real Gulf Coast photography,
self-hosted fonts and shared navigation/footer. Give each one a memorable,
decisive moment rather than a neutral wall of text.

## The set

| Route | Family | Why it's the bar |
|---|---|---|
| `/guides/shelling-guide-florida/` | Guide (field journal) | The original modern guide: shared `guide-field-journal.njk` layout, real cover photo, ledger, sticky rail, responsive `.journal-matrix`. |
| `/guides/anna-maria-island-vs-siesta-key/` | Guide (comparison) | Split-photo "versus" hero from real photography, verdict-first decision path, on-brand tokenized callouts. The comparison-family reference. |
| `/property-management/` | Owner money page | The owner hub: real photography, editorial proof, and a clear revenue-review path. |
| `/research/owner-fee-revenue-leak-benchmark-2026/` | Research | Editorial data presentation — proof that reads as a report, not a dashboard. |
| `/` (homepage) | Homepage | The guest reference: real-photo opening, restrained navigation, and decisive booking actions. |

## North-star theme per family (the one-line brief)

- **Comparison guides:** *a decisive local's verdict, not a neutral encyclopedia.*
  The reader should know which side wins for their trip within the first screen.
- **Field-journal guides:** *a Gulf Coast field report* — conditions, choices, and
  what a local would actually do.
- **Owner money pages:** *proof a skeptical owner can verify*, presented with
  editorial warmth, not SaaS polish.
- **Research pages:** *a premium local report*, where the data is the art
  direction.

## How this is used in the loop

- Design variants (Emil's `prototype` flow in `docs/process/design-review-workflow.md`)
  are judged against the matching golden route, not against whatever legacy page exists.
- When the drift-locked visual baselines are rebuilt, rebuild them from these
  on-standard routes so the regression gate teaches the right bar.
- `docs/reports/2026-07-21-design-loop-audit.md` explains why a designated bar is
  necessary: without it, the only concrete reference the machinery has is a
  baseline set that still includes bespoke legacy pages.
