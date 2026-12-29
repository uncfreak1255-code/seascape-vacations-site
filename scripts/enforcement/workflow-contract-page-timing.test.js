const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..", "..");
function readWorkflow(filename) {
  return fs.readFileSync(path.join(projectRoot, ".github", "workflows", filename), "utf8");
}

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
