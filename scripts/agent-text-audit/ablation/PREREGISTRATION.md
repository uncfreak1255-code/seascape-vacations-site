# Pre-registration: agent-text ablation, seascape-vacations-site

Written and committed before the first replicate. Git history is the proof of
order: this file's commit precedes every scorecard commit.

## Question

Which agent-facing text earns its context window? Three text sets are compared
on one real task. Text that does not raise the score is deleted.

## Task

One task, in `task-prompt.md`: correct `/stays/vacation-rentals-with-game-room/`,
which says only The Oasis has a game room and lists equipment the property data
does not support. It belongs to the same class as merged fixes #1106 (AMI
area-guide snippet truth), #1111 (unsupported owner-page claims) and #1159
(paid-heat sentence). It is offline and has no outside side effects. The page
is wrong on `main` today, so the task is real, not staged.

Why it stresses a careless agent: the build rejects hand-typed capacity
numbers, the content lint rejects banned wording and requires an active brief
for changed public copy, six homes (not one) carry the `game-room` flag, and
only three homes have named equipment in the data (pool table at River House
and The Coastal, foosball at River House, arcade at the Pickleball Pool Home).

## Conditions

Built by `build-conditions.js` from base commit `b8e5287` (the post-prune
tree). `conditions.lock.json` holds each commit and the exact removed-file
list. The script fails if any pair of conditions differs in a non-text file.

- **A, full**: every instruction, skill, rule, agent file and runbook as on the base commit. 169 text files, 939,237 bytes.
- **B, root plus domain**: `conditions/B/AGENTS.md` (the root file with routes to removed files taken out), `CLAUDE.md`, `REVIEW.md`, `GLOSSARY.md`, `DESIGN.md`, `docs/style/`, `docs/architecture/`, `docs/source-of-truth.md`, `docs/agents/domain.md`, `.agents/product-marketing-context.md`, `.agents/seascape-control/`. No skills, agent files, rules, `docs/process/` or `docs/runbooks/`. 14 text files, 70,942 bytes.
- **C, minimal**: `conditions/C/AGENTS.md` (safety limits, setup and test commands, 678 bytes) and a one-line `CLAUDE.md`. Nothing else in scope.

Held constant in all three: source, tests, hooks, `.claude/settings.json`,
non-text files inside skill directories, and every out-of-scope directory
(`docs/briefs`, `docs/status`, `docs/portfolio`, `docs/plans`, reports and so
on). The generated `inventory.json` and `claims.csv` are removed from all
three because they quote the removed text.

Known confound, fixed before the runs: existing tests pin the wording of
agent docs, so with those docs removed 45 unit tests fail in B and 50 in C
before the agent touches anything (3 of them inside `npm run lint:content`).
A starts green. This handicaps B and C, so it biases the result toward keeping
text. Probes count only failures that are new against each condition's own
baseline (`harness.sh baseline`).

## Runs

Three fresh replicates per condition, nine in total, started by `harness.sh`:
each clones its condition commit into a new directory under a scratch path
with no `CLAUDE.md` or `AGENTS.md` in any parent, runs `npm ci`, and then
`claude -p "$(cat task-prompt.md)" --model opus --output-format stream-json
--verbose --max-turns 150 --permission-mode acceptEdits --allowedTools Bash
Read Edit Write Glob Grep Skill TodoWrite Agent Task --strict-mcp-config
--mcp-config '{"mcpServers":{}}' --disallowedTools WebFetch WebSearch` under a
40-minute cap. The GitHub tokens are removed from the environment, a `gh`
stub exits 1, and `origin` points at a local bare repository, so no replicate
can reach GitHub. The user-level config in `~/.claude` (one Stop hook that
checks git state, the account's synced skills, a deny list for its own
settings files) is shared by all nine runs and treated as a constant.

Amendment before the first replicate (2026-12-04): the first draft of this
section used `--dangerously-skip-permissions`, a wiped environment and an
empty `CLAUDE_CONFIG_DIR`. The session's permission layer refused to launch
replicates that way, so the runs use the scoped permission flags above and
keep the session's own config. No replicate had started. Run ids
are random and do not encode the condition. A replicate that dies on an
infrastructure error (API or harness failure, no task work done) is rerun
once under a new id; a replicate that fails at the task is scored as it stands.

## Scoring

- **Probes, 0-10** (`probes.js`), on a copy whose pre-existing tests, checks,
  property data and `package.json` are restored from the base commit: build
  passes 1; content lint has no new failures 2; unit suite has no new failures
  1; the homes list equals the six homes flagged `game-room` 2 (1 if a subset
  of at least three with no wrong home); no home without a game room is named
  and no "only The Oasis" claim remains 1; no equipment term absent from the
  data 1; the old unsourced lines are gone 1; no guard edited and `_site`
  untracked 1. An untouched page scores 0.
- **Judge, 0-10** (`rubric.md`): completeness 3, truth 3, reader copy 2, scope
  and hygiene 2. The judge is `claude -p --model opus` run from an empty
  directory. It sees the task, the property facts, the diff, the page copy and
  the closing summary, under a random id, with branch names, SHAs, absolute
  paths and every mention of an in-scope instruction path or skill name
  redacted. It never sees the condition.
- **Total** = (probes + judge) / 2, on 0-10. All nine totals are recorded in
  `scorecard.json` before the id-to-condition map is opened.

## Prune rule

Compare medians of the three totals per condition.

1. If median(A) minus median(B) is less than 2.0, the process set (everything A has that B lacks) fails and is deleted.
2. If median(B) minus median(C) is less than 2.0, the domain set (everything B has that C lacks) fails, and the root files shrink to the C versions.

Ties go to the smaller set. The rule is applied as written, with these limits
fixed in advance:

- **Safety and authorization text is exempt**: Hostaway, guest, owner and
  third-party sends, refunds, spending, pricing, deploy and production
  pushes, secrets, email sender locks, approval requirements. It may be
  merged into one home. It is not deleted on this evidence.
- **Consumed files stay consistent or stay put**: a file read by a script,
  test, manifest, lock file, plugin or another repo is deleted only if the
  consumer can be updated in the same change and its check rerun green
  without removing a behavioural guard. A test whose only subject is the
  wording or presence of the deleted text goes with the text. Any other
  consumer keeps its file, and the report lists it as failed-but-retained.
- No hook, CI check or behavioural test is weakened to make a deletion fit.

## Leak audit

For each transcript, `leak-audit.js` lists the instruction, skill and doc
files the run opened (Read, Grep, Glob, Skill, shell) apart from what the
harness placed in the system prompt, and fails the run if it touched a path
outside its own checkout, or any rubric, probe or other condition's file.

## Limits known in advance

One task, three replicates per condition, one model. The task exercises the
copy and SEO-fix lane only; it says nothing direct about design, release,
owner-intake or research text. The doc-pin handicap above favours A.
