# Scales, states and forms

Use `system.space`, `system.motion`, `system.shadow` and `system.breakpoints` in the root `DESIGN.md`. Use only `system.colors` for new work. The existing scale check is `scripts/enforcement/waterline-tokens.test.js`. Follow [v4 components](v4-components.md) for route-specific controls.

- Use the scale’s `out` curve for presses and fades and `glide` for travel. Keep a complete static path under reduced motion. See [header and guide hover](hover-motion.md).
- Use space and hairlines to separate content. Preserve elevation where the component floats above a photo or page, such as the search pill. Keep the homepage cards and phone booking bar flat.

## Control states

- **Focus.** Default guest controls use a 3px blue outline with 4px offset. The footer uses white on ink. Preserve the header’s ink ring, the phone filter’s 2px ring on its visible pill and the owner form exception below. Check keyboard focus against the actual surface.
- **Disabled.** Use a muted label, rule background and no hover or press response. Explain the missing step, as the date picker does before Save.
- **Loading.** Keep the action legible and expose busy state with `aria-busy`. Use a 14px ring and an active verb for a pending button. The trip calendar uses its own loading dots.
- **Error.** Use `system.colors.error` for the 2px underline and 13px correction below the field. Set `aria-invalid` and explain how to recover in words.
- **Success.** Use a 2px ink underline and a 13px confirmation with a check icon. Clear it on edit.
- **Selected.** Use white text on ink for selected filters. Preserve the appropriate selected or pressed semantics and a visible focus indicator.

## Forms

- **Field:** label above in the 12px label style; control 46px tall with a 1px muted underline and no radius; help text 13px muted below. Textareas are at least 72px.
- **Owner evaluation form (Direction A on v4 tokens):** the `/property-management/` revenue-review form and owner-lander `owner-revenue-teardown` forms only. `var(--g-bg)` surfaces, `var(--g-ink)` text, one `var(--g-accent)` primary button, 1px `var(--g-line-control)` borders, 12px radius, ~56px fields with a floating label inside the box, name/email/phone in one grouped box, a 2px `var(--g-accent)` focus outline, a thin 4-segment progress bar (44px hit area), site-wide Plus Jakarta Sans. No champagne, tints, gradients or icons. Page chrome outside the form stays on live v4 aliases.
- **Field error:** the error state above, linked to the field with `aria-describedby`.
- **Error summary:** a 1px frame in `system.colors.error` at the top of the step with `role="alert"` and one link per field in error. The form status line stays `aria-live="polite"`.
- **Checkbox:** 18px native with an ink accent and the shared focus ring. On the owner evaluation form the accent is `var(--g-accent)`.
- **Form choice chip (distinct from a search filter):** 44px tall, 4px radius, ink fill when selected, `aria-pressed`. On the owner evaluation form: 12px radius, `var(--g-accent)` fill when selected.
- **Step indicator:** 44px squares; done and current steps are ink; the connector turns to a 2px ink line once a step is done. Owner evaluation form: four 4px segments, `var(--g-accent)` for current and complete.
- **File input:** a dashed muted frame 44px tall with a verb label; the native input is visually hidden.
- **Text button:** underlined 14px weight 500 with a 44px hit area, never a border.
- Never use a placeholder as the only label. Never disable a submit button: validate on submit and point to the field.
