# Voice

## What Seascape Sounds Like

Seascape should sound like a sharp local operator who actually knows the Gulf Coast corridor and is willing to tell a reader what matters, what does not, and what tradeoff they are making.

That means:

- direct, not gushy
- specific, not decorative
- locally grounded, not tourism-board generic
- commercially useful, not "content marketing" obvious

## Core Voice Rules

- Answer the real question fast. The first paragraph should make the page useful even if the reader bounces after 20 seconds.
- Lead visible page intros with the visitor's problem, decision, or tradeoff. Do not open guest or owner pages with methodology-note language.
- Name the tradeoff. Good Seascape copy says what you gain and what you give up.
- Use trip-fit logic while planning guest pages: beach-first, family-heavy,
  near-island value, direct-book support, culture-first, and so on. Those are
  internal lenses, not phrases to paste into the page. Translate them into what
  a traveler would actually say, such as `quiet mornings`, `room for two
  families`, or `restaurants after the beach`.
- Use owner-economics logic while planning owner pages: fee drag, rate discipline, channel mix, turnover quality, premium-week protection. Translate those internal concepts into the owner's payout, costs, care and decisions; they are not labels to paste into visible copy.
- Prefer route, timing, price, and operational specifics over adjectives.
- Write as if you have skin in the result. If a recommendation would waste the reader's time or money, say so.
- Keep reader copy in Seascape's voice, not in role-card or session voice. Sentences like `Use this when`, `Read this if`, or `Open this page if` usually mean the sentence is still a draft note, not finished public copy.
- Do not let the anti-slop pass flatten answer structure on citation-target pages. On guide, stay, and research routes, keep the standalone answer block, the comparison table, and the first-200-word direct answer intact so AI answers and snippets can still extract them. Warmth should not cost extractability. See `docs/process/content-quality-gate.md`.

## Guest Voice

- Help the reader decide where to stay, not just admire the destination.
- Keep the framing practical: drive time, beach access, parking friction, group fit, the full checkout total.
- When comparing locations, explain who should stay where and why. Do not
  narrate the funnel with phrases such as `trip shape`, `stay base`, `booking
  path`, `named option`, `research mode`, or `right stay`.
- Keep methodology and source language below the hook in a labeled proof box. Keep any qualification that changes the reader's decision beside the claim it qualifies.

## Owner Voice

- Speak to switchers, not casual browsers.
- Lead with owner economics, not a service laundry list.
- Treat "busy but underperforming" as a recurring problem pattern.
- Never flatten every owner problem into "we offer full service."
- Never name Seascape's operating software (Hostaway, PriceLabs, any PMS vendor) in owner-facing copy; describe the capability instead ("a demand model", "one connected calendar across every platform"). Prospective owners extract the toolchain and self-manage.
- Guest-side functional mentions stay (for example "Secure checkout through Hostaway"). The line is audience, not vocabulary. `OWNER_VENDOR_DISCLOSURE_PATTERNS` in `scripts/enforcement/content-voice.test.js` enforces it on owner routes.

## Structural Rules

- Use clear, quotable answer blocks near the top.
- Tables are good when the choice is comparative or financial.
- Reused proof should come from one approved asset, not from ad hoc stat sprinkling.
- If the page cannot say what its money destination is, the draft is still fuzzy.
- For research pages and tools, separate reader copy from proof copy: lead with the practical decision, then show methodology, source limits, and proof boundaries in a clearly labeled section.
