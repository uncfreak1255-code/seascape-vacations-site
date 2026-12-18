# Before Merge Checklist

Use this before anything lands on `main`.

## 1. Workspace check

- [ ] I am working on `codex/<task>`, not in the root `main` folder
- [ ] `git status --short` shows only intended task changes
- [ ] I am not hand-editing `_site`
- [ ] I am not using `DEPLOY THIS FOLDER TO NETLIFY/` as the source

## 2. Build check

- [ ] `npm run build` passes
- [ ] The build output I care about exists in `_site`

## 3. Task verification check

Run the checks that match the task.

Recovery baseline:

```bash
npm run verify:recovery:p0
npm run verify:recovery:guides
npm run verify:recovery:remediation
```

If the task does not touch all three areas, run the relevant subset and note why.

- [ ] If visible `src/` copy changed, I completed **Draft the copy** -> **Remove internal wording** -> **Check voice and specificity** and passed content lint through `npm run lint:content` or the full `npm run verify:release` gate.
- [ ] If I changed a search-facing page, `src/_data/seoPages.json`, `_redirects`, or `src/sitemap.njk`, the active brief includes a filled Gate 0 block from `docs/process/seo-competitor-operating-loop.md` or `docs/process/ranking-regression-rescue.md`.
- [ ] If I changed `src/llms.txt`, `src/ai-discovery.json.njk`, `src/robots.txt`, or a citation-oriented intro/module, I used `docs/process/ai-citation-audit-usage.md` and ran the relevant AI-surface checks.
- [ ] If this is an AI-search or experiment batch, the active brief names a `hypothesis`, `primary event`, `guardrail event`, `entry criteria`, `readback window`, and `decision rule`.
- [ ] I did not claim AI citation lift, booking lift, or owner-demand lift without analytics-owned proof.
- [ ] If schema, AI discovery, or JSON-LD verification failed at any point, I used `docs/runbooks/failed-schema-smoke.md` before retrying the gate.

AI-search / citation surface checks:

```bash
node --test scripts/enforcement/ai-discovery-schema.test.js
npm run verify:jsonld
npm run verify:links
```

## 4. Route smoke check

Open or `curl` the changed routes locally or on a preview deploy.

Minimum expectation:

- [ ] the route returns the expected status
- [ ] the page shows the new content, not old cached content or stale local output
- [ ] redirects go where they should
- [ ] no obvious broken CTA or dead-end link was introduced
- [ ] any user-review route already passed `docs/process/before-user-review-checklist.md`

Examples:

```bash
curl -I -s http://localhost:8080/property-management/ | sed -n '1,20p'
curl -I -s http://localhost:8080/guides/anna-maria-island-area-guide/ | sed -n '1,20p'
curl -I -s http://localhost:8080/properties/dockside-dreams/ | sed -n '1,20p'
```

## 5. Visual evidence check

If the task changed layout, CSS, spacing, typography, imagery, component structure, or visual hierarchy:

- [ ] I captured fresh desktop screenshots for every changed route or changed visual section
- [ ] I captured fresh mobile screenshots for every changed route or changed visual section
- [ ] For desktop presentation changes I compared the same affected views against the approved mobile build at 375, 390, 430 and 700px, then checked the transition at 701px and desktop at 768, 1024, 1280, 1440 and 1920px. I attached the evidence, investigated unexpected differences and kept mobile visual changes separate for approval.
- [ ] For a shared booking surface I ran the responsive trip and artwork tests in the browser suite. With the calendar open and a stay selected, I verified keyboard focus, dates, guest count, quoted amount and checkout destination across the breakpoint. Use fixtures for availability and pricing. Never submit a reservation.
- [ ] For long pages, I used enough screenshots to cover the changed sections instead of trusting one giant full-page image
- [ ] I reviewed the screenshots myself and verified any capture artifact in a live browser before merge
- [ ] Before merge, I embedded the visual proof set in the PR description (desktop + mobile) so reviewers see the actual design changes; links may supplement but do not replace it.
- [ ] If the visual gate or screenshot proof failed, I used `docs/runbooks/failed-visual-gate.md` before calling the branch merge-ready.

## 6. Diff check

- [ ] `git diff --stat` matches the task I think I did
- [ ] no unrelated files are being pulled in
- [ ] generated churn is understood, not accidental

## Codex review

- Request `@codex review` on every PR, Dependabot's included, on the head
  you intend to merge, and answer each finding before merge. If the run is
  unfinished after 15 minutes, request it again naming the head SHA.
- Where `pr-gate-wait` is installed, wait for checks and review with
  `pr-gate-wait <pr> -R uncfreak1255-code/seascape-vacations-site` (exit 0
  ready, 1 blocker, 2 usage error, 3 timeout) rather than a hand-written
  polling loop; elsewhere read `gh pr checks <pr>`.
- Codex unavailability (quota, outage, or no result) does not block a
  BASELINE PR; say so in the PR body. A Dependabot PR is the exception: it
  waits for a finished Codex review of its head (`~/.claude/canon/pr-policy.md`
  "Dependabot update PRs").

## 7. Release decision

Only merge or push `main` if this sentence is true:

> I am comfortable with this exact branch becoming production.

If that sentence feels too strong, do not merge.

- [ ] If public legal or trust copy is blocked on approval, I followed `docs/runbooks/legal-approval-blocked.md` and did not merge on guesswork.

## 8. After merge

- [ ] a merge does not deploy by itself: Publish Production ships `main` to the
  `production` branch at the next 09:05 UTC run. Until then report the work as
  merged and queued for publish, not shipped. Do not push to `production` or
  dispatch the workflow to hurry it.
- [ ] after that publish, confirm the Netlify production deploy completed, or was
  skipped on purpose for an agent-docs, tooling or CI-only batch
  (`scripts/enforcement/netlify-ignore-build.js`)
- [ ] complete `docs/process/post-merge-runtime-proof-checklist.md` against that
  published deploy
- [ ] capture the post-merge proof receipt in the PR comment or merge closeout note

Useful production checks:

```bash
node scripts/recovery/assert-live-smoke.js https://seascape-vacations.com
node scripts/recovery/assert-live-entity-schema-coverage.js https://seascape-vacations.com
curl -I -s https://seascape-vacations.com/property-management/ | sed -n '1,20p'
curl -I -s https://seascape-vacations.com/property-owners/ | sed -n '1,20p'
```

## Hard no list

Do not merge when:

- the task only "probably works"
- verification was skipped
- `main` is being used like a scratchpad
- you are relying on memory instead of checking the routes
- you expect to "fix it after deploy"
