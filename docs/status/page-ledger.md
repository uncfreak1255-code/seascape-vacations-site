# Page ledger rules

The machine-readable ledger is `docs/status/page-ledger.json`. This file holds
the field rules so that JSON can stay under the staged-file size gate.

Pages settling after a published SEO change. While an entry is inside its settle
window, `scripts/enforcement/page-settle-gate.js` fails a release range that
edits its sources unless a commit carries a `Settle-Override: <reason>` trailer.
Add an entry in the PR that ships a title, meta, heading or body change meant to
move rankings or that improves a `/stays/`, `/properties/` or `/property-management/` page; the gate reads the JSON at the range base, so the shipping PR is
not blocked by its own entry.

Verdict tracking (Sawyer, 2026-11-20, agent-issues #80): each entry also carries
`kind`, `baseline`, `verdictDue` (rounded up to a Monday; the Monday verdict task
judges it), optional `finalVerdictDue`, and `verdict` (null until written: keep,
keep-no-lift, revert, or replaced). Changes under the 2026-12-09 policy in `docs/status/next-batch.md` (`/stays/`, `/properties/`, `/property-management/`) are judged by property-view and booking clicks over 4–6 weeks, not impressions; name that metric in `baseline`. A revert needs evidence of harm, such as the
brief's position-loss limit or zero clicks above its impression floor; no lift
means keep-no-lift. One verdict per page: a later change on the same route
replaces the earlier entry's verdict. A harm verdict on a held guide or new page
goes to Sawyer as a proposal.

AI-surface numbers (Google AI Overview and AI Mode, Search Console
`scope: generativeAi`) are information only. Before/after figures for a ledger
page live in the analytics gen-AI receipts, starting with
`seascape-analytics docs/status/gsc-gen-ai-baseline-2026-12-09.md@3f8f0c5`; cite
the receipt and its SHA in a verdict that mentions them. They do not change
keep, keep-no-lift or revert: those criteria stay as written above.

A page's Search Console clicks, impressions or position in a verdict come
from the analytics results log, `seascape-analytics docs/status/measurements.jsonl`
(seascape-analytics #498). Three rules hold:

- A baseline counts only if it uses final Search Console data.
- A baseline and the reading compared to it cover the same number of days.
- An early read is not a verdict. Only a `final-read` row can support keep,
  keep-no-lift or revert.

From seascape-analytics, record a reading with
`./scripts/gsc-search-performance.sh --page <canonical URL> --window-start <date> --window-end <date> --record baseline|early-read|final-read --source-revision <40-char Site SHA>`.
The command refuses a window that is not fully final. Compare two rows with
`python3 scripts/gsc_measurement_compare.py <baseline id> <later id>`, which
refuses unequal windows and labels an early read. A verdict that cites a
page's Search Console figures names both row ids: the baseline and the
`final-read`. For an entry whose baseline predates the log, first record that
same window as a `baseline` row. Query-level figures are outside the log.

`shipped` and `live` are the America/New_York date of the first production
publish that contains the change; `shipped` is the settle-gate switch; leave it
null for shared source files and put the live date in `live`. Fact fixes are in
`liveChecks`, which the gate does not read.

## Closed rows

`docs/status/page-ledger-verdicts.json`, which `verdictsFile` names, holds
finished rows so the ledger keeps room for open ones. In the PR that writes a
row's last verdict, move the whole row there unchanged. A row stays in the
ledger while `finalVerdictDue` or a dated watch in its note is still ahead. The
gate reads both files, so a moved row holds its page until its window ends.
Finished fact-fix rows move the same way, from `liveChecks` in
`page-ledger-live-checks.json` to `liveChecks` in the verdicts file.
Before moving a row that has a prediction, confirm `scripts/seo_desk.py` on
seascape-analytics `main` reads `verdictsFile`; until it does, the move makes
the Desk hold every candidate for an unmatched prediction.

## Predictions

Each change logs its expected effect before its verdict (Hub
`decisions/2026-12-10-seo-aeo-desk-is-the-strategist.md`). Predictions live in
`docs/status/page-ledger-predictions.json`, which `predictionsFile` names, so
the ledger stays under the size gate. One prediction per open route, written
before the verdict; a prediction is never edited after its verdict date.

- `metric`: `gsc-clicks` (guides, results-log rows), `gsc-impressions` (new
  pages), `property-view-and-booking-clicks` (`/stays/`, `/properties/`),
  `owner-cta-and-form-start` (`/property-management/`), or a named GA4 event
  such as `guide_stay_click`.
- `direction`: `up`, `flat` or `down`.
- `band`: `none`, `small` or `large`. For a metric with 10 or more in the
  baseline, none is a change under 20%, small 20–100% and large more than 100%. Below 10,
  none is a change of 2 or fewer, small 3–9, large 10 or more.
- `control`: an unchanged page of the same kind, read over the same windows.
- `baselineRef`: the results-log row id, or where the baseline comes from.
- `earlyReadSeen`: true when post-change data was read before writing. Score
  those separately: they are not out-of-sample.
- `secondary`: an optional second metric with its own direction and band.

The prediction does not change the verdict criteria above. At the verdict, the
Desk scores it: direction hit, band hit. A window that overlaps a confound in
the file's `confounds` list is labeled confounded and compared with its control.
