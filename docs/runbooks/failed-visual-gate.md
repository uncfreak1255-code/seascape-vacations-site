# Failed Visual Gate

Use this when `npm run test:visual`, `npm run proof:visual`, or manual
screenshot review says the visual result is not trustworthy yet.

In CI, start here when `visual-regression` is red. A red `browser-functional`
is not a picture difference, so never answer it with a baseline refresh.

## Immediate Actions

1. Decide whether the diff is intentional or a regression.
2. Re-open the affected route in a fresh local browser session and inspect the
   changed section live.
3. If the change is intentional, finish the design-review loop and only then
   refresh the baseline or proof output.
4. If the change is unintentional, fix the source before touching baselines.
5. Re-run the visual gate with fresh desktop and mobile proof for the changed
   route.

Useful commands:

```bash
npm run test:visual
npm run proof:visual
```

If the intended design changed and the repo flow calls for a baseline refresh,
regenerate the committed baselines with the workflow instead of editing
screenshots by hand or committing local `--update-snapshots` output:

1. Push the task branch.
2. Run the `update-visual-baselines.yml` workflow (`Actions` -> `Update Visual
   Baselines` -> `Run workflow`, or `gh workflow run update-visual-baselines.yml
   -f branch=<task-branch> -f grep=<route-slug>`). `branch` is required; `grep`
   limits the run to specs matching the route slug. It runs on a hosted
   macOS runner, so a cloud thread can start it. Open the `baseline-review`
   artifact to see before and after pictures.
3. Dispatch from `main` (the default); a skipped `commit-baselines` job means
   the run came from another ref and nothing was committed. The workflow commits the new screenshots to the task branch as a bot commit. That commit does not restart the PR checks. Push your next real commit,
   or with none left, run `gh pr close <pr>` then `gh pr reopen <pr>`. The
   pre-commit hook blocks an empty commit.
4. Pull the branch, look at the new screenshots, and confirm they show the
   intended design before asking for review.

## Source Of Truth

- current local route rendering
- visual diff output
- fresh desktop/mobile screenshots

## Proof Gate

- `npm run test:visual` passes
- fresh desktop/mobile proof shows the intended design
- the reviewer can see the changed section clearly, not just a giant full-page
  capture

## Do Not

- update baselines to hide a bug
- ask Sawyer for review while the visual result is still ambiguous
