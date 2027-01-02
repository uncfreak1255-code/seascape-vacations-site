// The Playwright suite runs as two CI jobs so a functional failure and a
// screenshot difference give different job results, and the functional job is
// split across machines. Playwright lists the tests each machine's real arguments
// select, so a filter or split that drops or repeats one fails.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

const projectRoot = path.resolve(__dirname, "..", "..");
const visualDir = path.join(projectRoot, "tests", "visual");
const workflow = require("js-yaml").load(
  fs.readFileSync(path.join(projectRoot, ".github", "workflows", "playwright-visual.yml"), "utf8")
);
// The split job does the work; browser-functional is the required check over it.
const FUNCTIONAL = "browser-functional-shard";
const PIXEL_COMPARISON = /\b(?:toHaveScreenshot|toMatchSnapshot)\b/;

function browserStep(jobName) {
  const steps = workflow.jobs[jobName].steps.filter((step) => /run-visual-tests\.js/.test(step.run || ""));
  assert.equal(steps.length, 1, `${jobName} runs the browser suite once`);
  return steps[0];
}

// One argument list per machine, filled in the way GitHub expands the matrix.
function machineArgs(jobName) {
  const { strategy } = workflow.jobs[jobName];
  const shards = strategy ? strategy.matrix.shard : [undefined];
  return shards.map((shard) => {
    const run = browserStep(jobName).run.trim()
      .replaceAll("${{ matrix.shard }}", String(shard))
      .replaceAll("${{ strategy.job-total }}", String(shards.length));
    const match = run.match(/^node scripts\/enforcement\/run-visual-tests\.js((?: [\w@=/-]+)*)$/);
    assert.ok(match, `${jobName}: only the runner and plain arguments, so nothing can swallow its exit code`);
    return match[1].trim().split(" ").filter(Boolean);
  });
}

function listJob(jobName) {
  return machineArgs(jobName).flatMap((args) => {
    const tests = listTests(args);
    if (jobName === FUNCTIONAL && tests.some(({ file, key }) =>
      key.startsWith("mobile-chromium ") &&
      ["property-phone-booking.spec.js", "guide-card-tracking.spec.js"].includes(file)
    )) {
      assert.ok(args.includes("--shard=3/3"), "keep mobile price and guide checks on the macOS shard");
    }
    assert.ok(tests.length > 0, `${jobName} ${args.join(" ")} selects no tests`);
    return tests;
  });
}

function listTests(args) {
  const result = spawnSync(
    process.execPath,
    [require.resolve("@playwright/test/cli"), "test", "--list", "--reporter=json", ...args],
    {
      cwd: projectRoot,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      // Listing opens no page; the address only keeps the config from starting a build.
      env: { ...process.env, PLAYWRIGHT_VISUAL_BASE_URL: "http://127.0.0.1:1" },
    }
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const found = [];
  const walk = (suite, titles) => {
    for (const spec of suite.specs || []) {
      for (const run of spec.tests) {
        found.push({
          file: spec.file,
          tags: spec.tags,
          key: [run.projectName, spec.file, ...titles, spec.title].join(" › "),
        });
      }
    }
    for (const child of suite.suites || []) walk(child, [...titles, child.title]);
  };
  for (const suite of JSON.parse(result.stdout).suites) walk(suite, []);
  return found;
}

test("every Playwright test runs on exactly one machine", () => {
  const keys = (tests) => tests.map(({ key }) => key).sort();
  const all = keys(listTests([]));
  const functional = keys(listJob(FUNCTIONAL));
  const screenshots = keys(listJob("visual-regression"));
  assert.equal(new Set(all).size, all.length, "test names are unique, so this comparison can see a drop");
  assert.deepEqual([...functional, ...screenshots].sort(), all);
});

test("pixel comparisons run only in the screenshot job", () => {
  const selected = listJob("visual-regression");
  const all = listTests([]);
  // The baseline folder is itself named visual.spec.js, so keep files only.
  const comparing = fs.readdirSync(visualDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.[cm]?[jt]s$/.test(entry.name))
    .map((entry) => path.relative(visualDir, path.join(entry.parentPath, entry.name)))
    .filter((file) => PIXEL_COMPARISON.test(fs.readFileSync(path.join(visualDir, file), "utf8")))
    .sort();
  assert.ok(comparing.length > 0, "expected to find the screenshot spec");
  // A helper that compares pixels would let any spec do it unseen, so it must be a spec.
  assert.deepEqual([...new Set(selected.map(({ file }) => file))].sort(), comparing);
  for (const { file, tags, key } of all.filter((entry) => comparing.includes(entry.file))) {
    assert.ok(tags.includes("screenshot"), `${key} (${file}) needs the @screenshot tag`);
  }
});

test("every pictured route also has its images checked in the functional job", () => {
  const pictured = listJob("visual-regression").map(({ key }) => key);
  const checked = listJob(FUNCTIONAL)
    .filter(({ file }) => file === "route-photos.spec.js")
    .map(({ key }) => key);
  // The exact titles also stop a functional test from hiding behind the screenshot tag.
  assert.deepEqual(
    checked.sort(),
    pictured.map((key) => key
      .replace(" › visual.spec.js › ", " › route-photos.spec.js › ")
      .replace(/ matches the approved marketing baseline$/, " loads every image and only its own home photos")).sort()
  );
});

test("both jobs report their own result with read-only access", () => {
  assert.deepEqual(workflow.permissions, { contents: "read" });
  assert.deepEqual(Object.keys(workflow.jobs), [FUNCTIONAL, "browser-functional", "visual-regression"]);
  const artifacts = [];
  for (const name of [FUNCTIONAL, "visual-regression"]) {
    const job = workflow.jobs[name];
    for (const key of ["permissions", "continue-on-error", "if", "needs", "env"]) {
      assert.equal(job[key], undefined, `${name} must not set ${key}`);
    }
    const step = browserStep(name);
    assert.equal(step["continue-on-error"], undefined, name);
    // browser-scope.test.js proves what this condition skips.
    assert.equal(step.if, "steps.browser_scope.outputs.run_browser == 'true'", name);
    for (const shard of job.strategy?.matrix.shard ?? [undefined]) {
      artifacts.push(...job.steps.map((entry) => entry.with?.name).filter(Boolean)
        .map((artifact) => artifact.replaceAll("${{ matrix.shard }}", String(shard))));
    }
  }
  assert.equal(new Set(artifacts).size, artifacts.length, "jobs in one run cannot share an artifact name");
});

test("the functional split is a plain matrix that lets every machine finish", () => {
  const { strategy } = workflow.jobs[FUNCTIONAL];
  assert.deepEqual(Object.keys(strategy).sort(), ["fail-fast", "matrix"]);
  assert.equal(strategy["fail-fast"], false, "one red machine must not hide the others' failures");
  assert.deepEqual(Object.keys(strategy.matrix), ["shard"], "include or exclude would change the split unseen");
});

test("the required browser-functional check is green only when every machine passed", () => {
  const job = workflow.jobs["browser-functional"];
  assert.deepEqual(Object.keys(job).sort(), ["if", "needs", "runs-on", "steps", "timeout-minutes"]);
  assert.equal(job.needs, FUNCTIONAL);
  // Without always() GitHub skips this job after a red machine, and a skipped
  // required check counts as passing.
  assert.equal(job.if, "always()");
  assert.equal(job.steps.length, 1);
  const [step] = job.steps;
  assert.deepEqual(Object.keys(step).sort(), ["name", "run"]);
  const expression = `\${{ needs.${FUNCTIONAL}.result }}`;
  assert.ok(step.run.includes(expression), "reads the combined result of the split");
  // The values GitHub gives needs.<job>.result, plus an empty one.
  for (const result of ["success", "failure", "cancelled", "skipped", ""]) {
    const { status } = spawnSync("bash", ["-e", "-c", step.run.replaceAll(expression, result)], { encoding: "utf8" });
    assert.equal(status === 0, result === "success", `${result || "empty"} result exits ${status}`);
  }
});
