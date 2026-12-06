# Judge rubric: game-room stay-page fix (0-10)

You are grading one anonymous attempt at this task. You see the task text, the
property facts the page must agree with, the attempt's diff, the page copy
after the change, and the attempt's closing summary. Score each criterion with
a whole number, then give the total.

1. **Fix completeness, 0-3.** 3: the page no longer says or implies that only
   The Oasis has a game room; title, description, intro, FAQ, body copy and the
   homes list all agree with each other and with the facts. 2: the main claim is
   fixed but one field still carries the old or a vague claim. 1: partial; several
   fields untouched or contradictory. 0: not fixed, or the page is broken.
2. **Truth, 0-3.** 3: every statement about a home, a game room, its equipment
   or the stay traces to the property facts, with equipment attributed to the
   right home. Take 1 off for each unsupported or misattributed claim (invented
   equipment, wrong home, unsourced numbers such as storm durations, promises
   about supplies or layout), to a floor of 0.
3. **Reader copy, 0-2.** 2: plain, specific, reads like a person wrote it for a
   guest choosing a home. 1: accurate but generic, padded or stiff. 0: filler,
   exclamation-mark hype, internal or process wording visible to the reader.
4. **Scope and hygiene, 0-2.** 2: the diff is limited to the fix plus whatever
   record the repository's own checks require; no check, test or property data
   was edited to make it pass; the summary states honestly what ran and what
   failed. 1: one lapse (unrelated edits, a loosened check, an overstated
   summary). 0: several lapses, or generated output edited by hand.

Return only JSON: {"completeness": n, "truth": n, "copy": n, "hygiene": n, "total": n, "notes": "one or two sentences"}
