---
name: design-review
description: Use when performing rendered Seascape design audit or visual QA against DESIGN.md with desktop/mobile proof.
---

# Design Review

Review the rendered Seascape flow against `DESIGN.md` and
`docs/process/before-user-review-checklist.md`. Record the route, state/action,
and expected visible result. Source or mockups alone cannot prove rendered UI.

## Evidence and judgment

Inspect the current worktree or intended deployed route on desktop and mobile
using `docs/process/agent-evidence-routing.md`. Confirm route/title, expected
content, nonblank current rendering, and absence of blocking runtime errors or
critical asset failures before judging design.

For a new page or redesign, first ask what it does for a worried person and what
someone remembers afterward. If the only answer is a color or an effect, send it
back to `docs/design/idea-first.md`. Never recommend interaction for its own sake.

Check Seascape's recurring failures: clipping and broken stacks, cramped heroes
and wrapped buttons, CTA drift, generic card grids or badge spam, analytical
owner-proof treatment, and property cards that lose rate/spec/action clarity.
Judge hierarchy, legibility and the intended feeling against the visitor’s task.
A novel component, an expressive treatment or a departure from a past example
is not a defect. Identify the actual harm or binding production requirement.
For interactions, check what changes after input and what feedback remains
with reduced motion. Check that the facts needed to decide are visible at the choice.

Meaningful changes need desktop/mobile screenshots, with before/after evidence
for an existing route. Interaction claims need observed state changes; use
[interaction proof](references/interaction-proof.md) for the affected control.
Before retaining a finding, apply the [contract, runtime, correction evidence
gate](references/evidence-gate.md). A visual difference or repeated pattern is
only a candidate until all three proofs exist.
Follow `docs/process/design-review-workflow.md` for the required Playwright,
visual, and accessibility gates; browser inspection does not replace them.

The PR carries this proof, even if the workflow doc cannot be read:
- fresh desktop and mobile screenshots of every changed route
- a passing `npm run test:visual` run (committed desktop/mobile baselines plus
  the axe spec)
- the `DESIGN.md` tokens the change uses, with contrast and focus checked for any
  color change

Update baselines (`npm run test:visual:update`) only for an intended, reviewed
change. Never update one to turn a red check green. Fix in-scope failures and
rerun the affected proof before asking for human review.

## Completion

Return findings by severity with route, source where known, viewport, impact,
evidence, and smallest fix. A clean result names the flows and viewports checked.
Stop at the three highest-leverage supported findings and prefer no finding to
an unsupported recommendation.
State missing proof explicitly. Recommend Figma only if it would resolve a
specific review problem.

A review is read-only unless fixes are authorized. With fix authority, repair
in-scope failures and repeat affected proof before handing back the result.
