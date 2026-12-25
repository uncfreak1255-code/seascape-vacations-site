// The browser checks must report on every PR, and may skip their suites only
// when nothing a browser test covers has changed.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync, spawnSync } = require("node:child_process");

// Hook Git variables belong to the outer checkout, never fixture repositories.
for (const key of Object.keys(process.env)) {
  if (key.startsWith("GIT_")) delete process.env[key];
}

function scopeOf(t, files, breakEvent = (event) => event) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "browser-scope-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = () => { git("add", "-A"); git("commit", "-qm", "fixture"); return git("rev-parse", "HEAD"); };
  git("init", "-q");
  git("config", "user.email", "fixture@example.test");
  git("config", "user.name", "Fixture");
  git("config", "commit.gpgsign", "false");
  fs.writeFileSync(path.join(root, "seed"), "seed\n");
  const base = commit();
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), "changed\n");
  }
  const head = files.length ? commit() : base;
  const eventFile = path.join(root, ".git", "event.json"), output = path.join(root, ".git", "output");
  fs.writeFileSync(output, "");
  fs.writeFileSync(eventFile, JSON.stringify(breakEvent({ pull_request: { base: { sha: base }, head: { sha: head } } })));
  const result = spawnSync(process.execPath, [path.join(__dirname, "browser-scope.js")], {
    cwd: root, encoding: "utf8", env: { ...process.env, GITHUB_EVENT_PATH: eventFile, GITHUB_OUTPUT: output }
  });
  return { status: result.status, output: fs.readFileSync(output, "utf8") };
}

test("documentation and unit-test PRs report without a browser run", (t) => {
  assert.deepEqual(
    scopeOf(t, ["docs/guide.md", "AGENTS.md", "scripts/enforcement/schema-truth.test.js"]),
    { status: 0, output: "run_browser=false\n" }
  );
});

test("site, browser-test, workflow, mixed and unknown changes run the browser suites", (t) => {
  for (const files of [
    ["src/index.html"], ["tests/visual/visual.spec.js"], ["tests/e2e/site-flows.e2e.ts"],
    ["tests/visual/__screenshots__/a.png"], ["playwright.config.js"], ["e2e.config.ts"],
    ["package.json"], ["package-lock.json"], [".github/workflows/e2e-flows.yml"],
    ["scripts/enforcement/browser-scope.js"], ["unknown.md"], ["docs/guide.md", "src/guide.md"], [],
  ]) {
    assert.deepEqual(scopeOf(t, files), { status: 0, output: "run_browser=true\n" }, files.join());
  }
});

test("an unreadable change list fails the check instead of skipping the suite", (t) => {
  for (const breakEvent of [
    () => ({}),
    (event) => { event.pull_request.base.sha = "0".repeat(40); return event; },
  ]) {
    const { status, output } = scopeOf(t, ["docs/guide.md"], breakEvent);
    assert.notEqual(status, 0);
    assert.equal(output, "");
  }
});

test("the browser suites report on every PR and skip only what the scope says", () => {
  for (const [file, jobs] of [["playwright-visual.yml", ["browser-functional-shard", "visual-regression"]], ["e2e-flows.yml", ["e2e-flows"]]]) {
    const workflow = require("js-yaml").load(
      fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", file), "utf8")
    );
    assert.deepEqual(workflow.on, { pull_request: { branches: ["main"] } }, `${file}: no paths filter`);
    // visual-job-split.test.js covers browser-functional, which only reports the split.
    const suites = Object.entries(workflow.jobs).filter(([name]) => name !== "browser-functional" && name !== "scope");
    assert.deepEqual(suites.map(([name]) => name), jobs);
    const scope = workflow.jobs.scope;
    assert.equal(scope.outputs.run_browser, "${{ steps.browser_scope.outputs.run_browser }}");
    const [scan, classify] = scope.steps;
    assert.match(scan.uses, /^actions\/checkout@/);
    assert.equal(scan.with["fetch-depth"], 2);
    assert.equal(classify.id, "browser_scope");
    assert.equal(classify.run, "node scripts/enforcement/browser-scope.js");
    for (const [name, job] of suites) {
      assert.equal(job.needs, "scope");
      assert.equal(job.if, "!cancelled()", name);
      assert.equal(job.name, undefined, name);
      const [guard, ...rest] = job.steps;
      assert.equal(guard.run, "exit 1");
      for (const [result, value, reject] of [
        ["success", "true", false], ["success", "false", false], ["success", "", true],
        ["failure", "false", true], ["skipped", "", true], ["cancelled", "true", true],
      ]) {
        assert.equal(vm.runInNewContext(guard.if, {
          needs: { scope: { result, outputs: { run_browser: value } } },
        }), reject, name);
      }
      assert.match(rest[0].uses, /^actions\/checkout@/);
      assert.equal(rest[0].with["fetch-depth"], 0, "site builds need history");
      const ran = (outputs, failed) => rest.filter((step) => {
        assert.ok(step.if, `${name}: ${step.run || step.uses} must follow the scope`);
        const expression = step.if.replace(/^\$\{\{\s*|\s*\}\}$/g, "");
        const wanted = vm.runInNewContext(expression, {
          needs: { scope: { outputs } }, failure: () => failed, cancelled: () => false,
        });
        return wanted && (!failed || /failure\(\)|cancelled\(\)/.test(expression));
      });
      assert.deepEqual(ran({ run_browser: "false" }, false), [], `${name}: nothing runs for docs`);
      assert.deepEqual(ran({}, true), [], `${name}: nothing runs after a failed scope`);
      const suite = ran({ run_browser: "true" }, false).map((step) => step.run).filter(Boolean);
      if (name === "e2e-flows") {
        assert.equal(rest[0].with.filter, "blob:none");
        assert.equal(suite.shift(), "bash scripts/enforcement/prefetch-page-history.sh");
      }
      assert.equal(suite.length, 3, `${name}: install, browser, suite`);
      assert.match(suite[2], /run-visual-tests\.js|npm run test:e2e/);
      const uploads = rest.filter((step) => /upload-artifact/.test(step.uses || ""));
      assert.ok(uploads.every((step) => ran({ run_browser: "true" }, true).includes(step)), `${name}: failures keep their evidence`);
      // upload-artifact leaves out dot-folders by default and only warns.
      for (const { with: upload } of uploads) {
        if (/(^|[\n/])\.[^./]/.test(upload.path)) {
          assert.equal(upload["include-hidden-files"], true, `${name}: ${upload.name} would upload nothing`);
        }
      }
    }
  }
});
