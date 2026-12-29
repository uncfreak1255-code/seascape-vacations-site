const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..", "..");

test("docs-only performance runs keep the required job but execute no Lighthouse or build", () => {
  const workflow = require("js-yaml").load(readWorkflow("performance-budget.yml"));
  const job = workflow.jobs["performance-budget"];
  assert.equal(job.name, "performance-budget");
  assert.equal(job.if, undefined, "the required job always reports");
  function runs(step, runLighthouse) {
    if (!step.if) return true;
    const expression = step.if.replace(/^\$\{\{\s*|\s*\}\}$/g, "");
    return require("node:vm").runInNewContext(expression, {
      steps: { performance_scope: { outputs: { run_lighthouse: String(runLighthouse) } } },
      always: () => true
    });
  }
  const expensive = job.steps.filter((step) => step.run && /npm ci|build-site\.js|lhci autorun|budget-with-page-timing\.sh|perf-ratchet\.js/.test(step.run));
  assert.equal(expensive.length, 4);
  assert.equal(expensive.filter((step) => runs(step, false)).length, 0);
  assert.equal(expensive.filter((step) => runs(step, true)).length, 4);
});

function readWorkflow(filename) {
  return fs.readFileSync(path.join(projectRoot, ".github", "workflows", filename), "utf8");
}

test("dependency updates owe blocking accessibility proof in the required release job", () => {
  const workflow = require("js-yaml").load(readWorkflow("release-safety.yml"));
  const job = workflow.jobs["release-safety"];
  const browser = job.steps.find((step) =>
    step.run && /run-visual-tests\.js\s+tests\/visual\/accessibility\.spec\.js/.test(step.run));
  assert.ok(browser, "dependency changes must execute the existing accessibility suite inside release-safety");
  assert.notEqual(browser["continue-on-error"], true);
  assert.notEqual(job["continue-on-error"], true);
  const expression = browser.if.replace(/^\$\{\{\s*|\s*\}\}$/g, "");
  for (const changed of [true, false]) {
    assert.equal(require("node:vm").runInNewContext(expression, {
      steps: { dependency_changes: { outputs: { changed: String(changed) } } },
    }), changed);
  }
  assert.doesNotMatch(browser.run, /\|\||--update-snapshots|--ignore-snapshots/);
  assert.ok(job.steps.some((step) => step.run && /playwright install.*chromium/.test(step.run)),
    "the locked browser must be installed before dependency accessibility proof");
});

test("an unreadable dependency comparison fails instead of claiming no browser proof is owed", (t) => {
  const workflow = require("js-yaml").load(readWorkflow("release-safety.yml"));
  const classifier = workflow.jobs["release-safety"].steps.find((step) => step.id === "dependency_changes");
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "dependency-scope-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const output = path.join(dir, "output");
  const result = require("node:child_process").spawnSync("bash", ["-e", "-o", "pipefail", "-c", classifier.run], {
    cwd: projectRoot,
    env: { ...process.env, RANGE: "missing-dependency-comparison-ref", GITHUB_OUTPUT: output },
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0, "missing history must reject the required job");
  assert.equal(fs.existsSync(output), false, "failure must not emit changed=false");
});

test("release safety preserves main coverage and both required check names", () => {
  const workflow = readWorkflow("release-safety.yml");

  assert.match(workflow, /pull_request:\s*\n\s+branches:/);
  assert.match(workflow, /push:\s*\n\s+branches:/);
  assert.match(workflow, /group:\s*release-safety-\$\{\{ github\.event\.pull_request\.number \|\| github\.ref \}\}/);
  assert.match(workflow, /cancel-in-progress:\s*true/);
  assert.match(workflow, /release-safety:\s*\n\s+name:\s*release-safety/);
  assert.match(workflow, /timeout-minutes:\s*\d+/);
  assert.match(workflow, /\n  build:\s*\n\s+name:\s*build\s*\n\s+needs:\s*release-safety/);
  assert.match(workflow, /\n\s+if:\s*always\(\)/);
  assert.match(workflow, /needs\.release-safety\.result[^\n]+success/);
});

test("release safety audits dependency changes and runs tests without rebuilding", () => {
  const workflow = readWorkflow("release-safety.yml");
  const releaseVerifier = fs.readFileSync(
    path.join(projectRoot, "scripts", "enforcement", "verify-release.js"),
    "utf8"
  );

  assert.match(workflow, /Detect dependency manifest changes/);
  assert.match(workflow, /steps\.dependency_changes\.outputs\.changed == 'true'/);
  assert.match(workflow, /run:\s*npm run audit:deps/);
  assert.match(releaseVerifier, /label:\s*"test"[\s\S]*args:\s*\["run",\s*"test:unit"\]/);

  const packageJson = JSON.parse(
    fs.readFileSync(path.join(projectRoot, "package.json"), "utf8")
  );
  assert.equal(
    packageJson.scripts["audit:deps"],
    "npm audit --audit-level=moderate --omit=dev"
  );
});

test("performance budget keeps PR proof and full scheduled proof bounded", () => {
  const workflow = readWorkflow("performance-budget.yml");

  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /group:\s*performance-budget-\$\{\{ github\.event\.pull_request\.number \|\| github\.ref \}\}/);
  assert.match(workflow, /cancel-in-progress:\s*true/);
  assert.match(workflow, /timeout-minutes:\s*\d+/);
  assert.match(workflow, /run:\s*node scripts\/enforcement\/build-site\.js/);
  assert.match(workflow, /run:\s*bash scripts\/perf\/budget-with-page-timing\.sh/);
  assert.match(
    fs.readFileSync(path.join(projectRoot, "scripts/perf/budget-with-page-timing.sh"), "utf8"),
    /npx --no-install lhci autorun --config=\.\/lighthouserc\.js/
  );
  assert.match(workflow, /run:\s*node scripts\/perf\/perf-ratchet\.js/);
  // performance-budget is a required status check on main (decision
  // 2026-09-24). A required check that only runs when a paths filter matches
  // never reports on other PRs and blocks them, so the trigger stays unfiltered.
  const triggers = workflow.slice(workflow.indexOf("\non:"), workflow.indexOf("\nconcurrency:"));
  assert.doesNotMatch(triggers, /paths(-ignore)?:/, "performance-budget must run on every pull request");
});

test("visual regression cancels superseded pull request runs", () => {
  const workflow = readWorkflow("playwright-visual.yml");

  assert.match(workflow, /group:\s*playwright-visual-\$\{\{ github\.event\.pull_request\.number \}\}/);
  assert.match(workflow, /cancel-in-progress:\s*true/);
});

test("visual gate uses two workers and a 60-minute budget on hosted macOS", () => {
  const workflow = readWorkflow("playwright-visual.yml");
  assert.equal(workflow.match(/run-visual-tests\.js --workers=2\b/g)?.length, 2, "both jobs");
  assert.equal(workflow.match(/^    timeout-minutes: 60$/gm)?.length, 2, "both jobs");
});

test("CI speed lane keeps the gates on hosted runners without an npm cache", () => {
  const visual = readWorkflow("playwright-visual.yml");
  const performance = readWorkflow("performance-budget.yml");
  const release = readWorkflow("release-safety.yml");

  for (const workflow of [visual, performance]) {
    assert.doesNotMatch(workflow, /cache:\s*"npm"/);
  }
  assert.match(visual, /filter:\s*blob:none/);
  assert.match(visual, /prefetch-page-history\.sh/);
  assert.match(visual, /run:\s*npx --no-install playwright install chromium/);
  assert.match(visual, /run:\s*node scripts\/enforcement\/run-visual-tests\.js/);
  assert.match(visual, /- run: node scripts\/enforcement\/capture-visual-proof\.js\n\s+if: failure\(\)/);
  assert.match(visual, /name: Upload visual proof bundle\n\s+if: failure\(\)/);
  assert.match(performance, /run:\s*node scripts\/enforcement\/build-site\.js/);
  assert.match(performance, /run:\s*bash scripts\/perf\/budget-with-page-timing\.sh/);
  // Lighthouse and the release checks need no Mac pixels, so neither may
  // queue on the single Mac runner behind the visual gate.
  for (const workflow of [release, performance]) {
    assert.match(workflow, /runs-on:\s*ubuntu-latest/);
    assert.doesNotMatch(workflow, /self-hosted|mac-sawbeck-seascape-vacations-site/);
  }

  for (const script of [
    fs.readFileSync(path.join(projectRoot, "scripts/enforcement/run-visual-tests.js"), "utf8"),
    fs.readFileSync(path.join(projectRoot, "scripts/enforcement/capture-visual-proof.js"), "utf8"),
  ]) {
    assert.match(script, /spawnChild\(process\.execPath, \["scripts\/enforcement\/build-site\.js"\]/);
    assert.doesNotMatch(script, /npm run build/);
  }
});

test("self-hosted workflows keep untrusted branch code off Sawyer's Mac", () => {
  const visual = readWorkflow("playwright-visual.yml");
  const release = readWorkflow("release-safety.yml");
  const performance = readWorkflow("performance-budget.yml");
  const liveSmoke = readWorkflow("live-smoke.yml");
  const baselines = readWorkflow("update-visual-baselines.yml");

  // PR gates no longer touch the Mac at all (agent PRs carry the owner's account).
  assert.doesNotMatch(visual, /runs-on:.*(self-hosted|mac-sawbeck-seascape-vacations-site)/);

  // Hosted-only workflows never reach the Mac, whoever opens the PR.
  for (const workflow of [release, performance]) {
    const runners = [...workflow.matchAll(/^ +runs-on: (.+)$/gm)].map(([, runner]) => runner);
    assert.ok(runners.length);
    assert.ok(runners.every(runner => runner === "ubuntu-latest"), runners.join());
  }

  assert.match(liveSmoke, /github\.triggering_actor == 'uncfreak1255-code'/);
  // Baseline refresh runs branch code, so it stays on hosted runners; the owner
  // reviews design changes on the PR; only the workflow on main may commit.
  const baselineRunners = [...baselines.matchAll(/^ +runs-on: (.+)$/gm)].map(([, runner]) => runner);
  assert.ok(baselineRunners.length);
  assert.ok(baselineRunners.every(runner => !/self-hosted/.test(runner)), baselineRunners.join());
  const commitJob = baselines.split(/^  commit-baselines:$/m)[1] ?? '';
  assert.match(commitJob, /^    if: \$\{\{ github\.ref == 'refs\/heads\/main' \}\}$/m);
  assert.match(baselines, /Staged files outside the baseline pictures/);
  assert.match(baselines, /Artifact holds files other than \.png pictures/);
});

// These routing expressions use only string equality, booleans and &&/||,
// whose semantics match JavaScript for the non-empty string fixtures below.
function routingValues(filename, key, github) {
  const expressions = [...readWorkflow(filename).matchAll(
    new RegExp(`^ +${key}: \\$\\{\\{ (.+) \\}\\}$`, "gm")
  )];
  assert.ok(expressions.length, `${filename}: missing ${key} expressions`);
  return expressions.map(([, expression]) =>
    require("node:vm").runInNewContext(expression, { github }, { timeout: 100 })
  );
}

function ownerEvent(eventName, overrides = {}) {
  return {
    event_name: eventName,
    repository: "uncfreak1255-code/seascape-vacations-site",
    actor: "uncfreak1255-code",
    triggering_actor: "uncfreak1255-code",
    event: { pull_request: {
      head: { repo: { full_name: "uncfreak1255-code/seascape-vacations-site" } },
      author_association: "OWNER",
    } },
    ...overrides,
  };
}

test("PR visual and e2e checks always run on hosted macOS, whoever opens the PR", () => {
  for (const [file, runners] of [
    ["playwright-visual.yml", {
      "browser-functional-shard": "macos-latest",
      // Opens no browser: it only reports the split's result.
      "browser-functional": "ubuntu-latest",
      "visual-regression": "macos-latest",
    }],
    ["e2e-flows.yml", { "e2e-flows": "macos-latest" }],
  ]) {
    const { jobs } = require("js-yaml").load(readWorkflow(file));
    assert.deepEqual(Object.fromEntries(Object.entries(jobs).map(([name, job]) => [name, job["runs-on"]])), runners, file);
  }
});

test("GitHub can read every workflow file", () => {
  // #1365 shipped a sawyer-hold.yml that was not valid YAML. The required check
  // never reported, so no PR opened after it could merge.
  const dir = path.join(projectRoot, ".github", "workflows");
  const files = fs.readdirSync(dir).filter(name => /\.ya?ml$/.test(name));
  assert.ok(files.length);
  for (const name of files) {
    let workflow;
    assert.doesNotThrow(() => { workflow = require("js-yaml").load(fs.readFileSync(path.join(dir, name), "utf8")); }, name);
    assert.ok(workflow.on && Object.keys(workflow.jobs ?? {}).length, `${name}: needs on and jobs`);
  }
});

test("every agent's task branches can refresh baselines, and nothing else can", () => {
  // cursor/* was missing, so Cursor PRs could not update their own pictures.
  const patterns = [...readWorkflow("update-visual-baselines.yml").matchAll(/^ +(\S+)\) ;;$/gm)].map(([, list]) => list);
  assert.equal(patterns.length, 3, "each job validates the branch itself");
  for (const list of patterns) assert.deepEqual(list.split("|"), ["codex/*", "claude/*", "cursor/*"]);
});

test("baseline commit checkout cannot stall until the job timeout", () => {
  // Run 45537773536 attempt 1: a full-history fetch stalled for the whole
  // 10-minute job and the bot commit never landed.
  const job = readWorkflow("update-visual-baselines.yml").split(/^  commit-baselines:$/m)[1];
  assert.ok(job, "commit-baselines job missing");
  assert.match(job, /GIT_HTTP_LOW_SPEED_LIMIT: "\d+"/);
  assert.match(job, /GIT_HTTP_LOW_SPEED_TIME: "\d+"/);
  const checkout = job.split("- uses: actions/checkout@")[1].split(/\n      - /)[0];
  const stepTimeout = Number(checkout.match(/timeout-minutes: (\d+)/)?.[1]);
  const jobTimeout = Number(job.match(/^    timeout-minutes: (\d+)$/m)?.[1]);
  assert.ok(stepTimeout > 0 && stepTimeout < jobTimeout, `checkout ${stepTimeout} vs job ${jobTimeout}`);
  assert.match(checkout, /fetch-depth: 1\b/);
});

test("manual routing checks both actors and preserves scheduled routes", () => {
  const trusted = ownerEvent("workflow_dispatch", { event: {} });
  for (const file of ["live-smoke.yml", "publish-production.yml"]) {
    assert.ok(routingValues(file, "if", trusted).every(value => value === true));
    for (const field of ["actor", "triggering_actor"]) {
      const untrusted = { ...trusted, [field]: "outsider" };
      assert.ok(routingValues(file, "if", untrusted).every(value => value === false));
    }
  }
  const scheduled = ownerEvent("schedule", { event: {} });
  assert.deepEqual(routingValues("live-smoke.yml", "if", scheduled), [true]);
  assert.deepEqual(routingValues("publish-production.yml", "if", scheduled), [true]);
  assert.match(readWorkflow("release-safety.yml"), /runs-on:\s*ubuntu-latest/);
});

test("jobs on the persistent Mac runner skip setup-node's npm cache", () => {
  // The Mac keeps ~/.npm between jobs. `cache: npm` there restores and saves a
  // multi-gigabyte archive on every job and buys nothing.
  const dir = path.join(projectRoot, ".github", "workflows");
  const onMac = fs.readdirSync(dir)
    .filter(file => /\.ya?ml$/.test(file))
    .filter(file => /runs-on:.*(self-hosted|mac-sawbeck-seascape-vacations-site)/.test(readWorkflow(file)));

  assert.ok(onMac.includes("live-smoke.yml"),
    "expected the Mac-runner workflows to be detected");
  for (const file of onMac) {
    assert.doesNotMatch(readWorkflow(file), /^\s*cache:\s*["']?npm/m, file);
  }
});

test("a failed scheduled live smoke is reported from a separate hosted job", () => {
  const workflow = readWorkflow("live-smoke.yml");
  const [smokeJob, reportJob] = workflow.slice(workflow.indexOf("\njobs:")).split("\n  report-failure:");

  assert.ok(reportJob, "live-smoke.yml: missing report-failure job");
  // The job that runs repository code on the Mac keeps a read-only token.
  assert.match(workflow.slice(0, workflow.indexOf("\njobs:")), /\npermissions:\n  contents: read\n/);
  assert.doesNotMatch(smokeJob, /permissions:|issues:\s*write|GH_TOKEN|github\.token/);

  assert.match(reportJob, /\n    needs: live-smoke\n/);
  assert.match(reportJob, /\n    runs-on: ubuntu-latest\n/);
  assert.match(reportJob, /\n    permissions:\n      issues: write\n\n/);
  // Scheduled runs only: a manual dispatch can run branch code and must not
  // be able to open issues by failing.
  assert.match(reportJob,
    /\n    if: always\(\) && github\.event_name == 'schedule' && needs\.live-smoke\.result != 'success'\n/);
  assert.match(reportJob, /gh issue comment "\$existing"/);
  assert.match(reportJob, /gh issue create --title "\$title"/);
});

test("a failed scheduled production publish is reported, and only publish can push", () => {
  const workflow = readWorkflow("publish-production.yml");
  const [publishJob, reportJob] = workflow.slice(workflow.indexOf("\njobs:")).split("\n  report-failure:");

  assert.ok(reportJob, "publish-production.yml: missing report-failure job");
  assert.match(workflow.slice(0, workflow.indexOf("\njobs:")), /\npermissions: \{\}\n/);
  assert.match(publishJob, /\n    permissions:\n      contents: write\n/);
  assert.doesNotMatch(publishJob, /--force|\s-f\s|\+refs|"\+/);
  assert.match(reportJob, /\n    needs: publish\n/);
  assert.match(reportJob, /\n    permissions:\n      issues: write\n\n/);
  assert.match(reportJob,
    /\n    if: always\(\) && github\.event_name == 'schedule' && needs\.publish\.result != 'success'\n/);
  assert.match(reportJob, /gh issue create --title "\$title"/);
});

test("pricing proof runs on Live Smoke and pricing changes retain the issue", () => {
  const {checkIssue} = require("./pricing-issue");
  const jobs = file => require("js-yaml").load(readWorkflow(file)).jobs;
  const live = jobs("live-smoke.yml")["live-smoke"];
  const release = jobs("release-safety.yml")["release-safety"];
  assert.ok(live.steps.some(s => s.run === "npm run verify:pricing:live" && !s["continue-on-error"]));
  assert.ok(release.steps.some(s => s.run === "node scripts/enforcement/pricing-issue.js" && s.if === "github.event_name == 'pull_request'"));
  assert.equal(require("../../package.json").scripts["verify:pricing:live"], "node scripts/live/verify-pricing.js");
  for (const file of ["scripts/booking/dockside-quote.js", "netlify/functions/dockside-quote.mjs",
    "src/assets/js/catalog-quote.js", "scripts/live/verify-pricing.js"]) {
    checkIssue([file], "Refs #123");
    for (const msg of ["Closes #123", "FIXED: owner/site#22", "resolve https://github.com/a/b/issues/44"]) {
      assert.throws(() => checkIssue([file], msg), /Refs/);
    }
  }
  checkIssue(["README.md"], "Fixes #1");
});

test("page timing blocks build regressions and checks production only on the daily schedule", () => {
  const workflow = require("js-yaml").load(readWorkflow("performance-budget.yml"));
  const job = workflow.jobs["performance-budget"];
  const browser = job.steps.find((step) => step.id === "page_browser");
  const budget = job.steps.find((step) => step.run === "bash scripts/perf/budget-with-page-timing.sh");
  const live = job.steps.filter((step) => step.run?.includes("scripts/perf/page-load.js"));
  const script = fs.readFileSync(path.join(projectRoot, "scripts/perf/budget-with-page-timing.sh"), "utf8");
  assert.ok(browser && budget, "the budget step and the Chromium install must both exist");
  // The built-page check runs inside the budget step, beside Lighthouse.
  assert.match(script, /node scripts\/perf\/page-load\.js > page-loads\.json/);
  assert.match(script, /GITHUB_EVENT_NAME:-}" != "schedule"/);
  assert.match(script, /PAGE_BROWSER_OUTCOME:-}" = "success"/);
  assert.equal(budget.env?.PAGE_BROWSER_OUTCOME, "$" + "{{ steps.page_browser.outcome }}");
  assert.equal(live.length, 1, "only the daily live check calls page-load.js directly");
  assert.match(live[0].run, /^node scripts\/perf\/page-load\.js --origin https:\/\/seascape-vacations\.com > page-loads\.json$/);
  assert.match(browser.run, /playwright install .*chromium/);
  assert.notEqual(job["continue-on-error"], true);
  for (const step of [budget, ...live]) {
    assert.equal(step["continue-on-error"], undefined);
  }
  assert.ok(job.steps.indexOf(budget) > job.steps.indexOf(browser));
  assert.ok(job.steps.indexOf(live[0]) > job.steps.indexOf(browser));
  for (const [event, full, expected] of [
    ["pull_request", false, []], ["pull_request", true, []],
    ["workflow_dispatch", true, []], ["schedule", true, ["live"]],
  ]) {
    const ctx = { github: { event_name: event }, cancelled: () => false,
      steps: { performance_scope: { outputs: { run_lighthouse: String(full) } } } };
    const runs = (step) => require("node:vm").runInNewContext(step.if, ctx);
    assert.equal(runs(browser), full);
    ctx.steps.page_browser = { outcome: full ? "success" : "skipped" };
    assert.deepEqual(live.filter(runs).map(() => "live"), expected);
    assert.equal(runs(budget), full);
  }
});
