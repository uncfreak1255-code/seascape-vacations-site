const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const {
  collectResults,
  compareWithKnown,
  summarizeVisualRun,
  testKey,
} = require("./visual-failure-summary");

const KNOWN = path.resolve(__dirname, "..", "..", "tests", "visual", "known-failures.json");

function report(runs) {
  // Nested suites, as Playwright writes them.
  return {
    suites: [{
      title: "visual.spec.js",
      specs: [],
      suites: [{
        title: "group",
        specs: runs.map(([projectName, title, status, message]) => ({
          file: "visual.spec.js",
          title,
          tests: [{
            projectName,
            status,
            results: [{ status: status === "unexpected" ? "failed" : "passed", error: message ? { message } : undefined }],
          }],
        })),
      }],
    }],
  };
}

test("failures split into new and inherited; only tests that ran and passed count as fixed", () => {
  const results = collectResults(report([
    ["mobile-chromium", "home matches", "unexpected", "Screenshot comparison failed"],
    ["desktop-chromium", "guides matches", "unexpected", "Screenshot comparison failed"],
    ["desktop-chromium", "link works", "unexpected", "expect(locator).toHaveAttribute failed"],
    ["desktop-chromium", "about matches", "expected"],
    ["desktop-chromium", "retry matches", "flaky"],
  ]));
  const known = [
    testKey("mobile-chromium", "visual.spec.js", "home matches"),
    testKey("desktop-chromium", "visual.spec.js", "about matches"),
    testKey("desktop-chromium", "visual.spec.js", "not run this time"),
  ];
  const { added, inherited, nowPassing } = compareWithKnown(results, known);
  assert.deepEqual(added, ["desktop-chromium › visual.spec.js › guides matches"]);
  assert.deepEqual(inherited, ["mobile-chromium › visual.spec.js › home matches"]);
  assert.deepEqual([...results.failed].filter(([, kind]) => kind === "test").map(([key]) => key), ["desktop-chromium › visual.spec.js › link works"]);
  assert.deepEqual(nowPassing, ["desktop-chromium › visual.spec.js › about matches"]);
});

test("summary names the new failures and skips a report older than the run", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visual-summary-"));
  try {
    const reportPath = path.join(dir, "visual-results.json");
    const knownPath = path.join(dir, "known.json");
    fs.writeFileSync(reportPath, JSON.stringify(report([["mobile-chromium", "home matches", "unexpected", "Screenshot comparison failed"]])));
    fs.writeFileSync(knownPath, JSON.stringify({ source: "run 1", tests: [] }));
    const summary = summarizeVisualRun({ reportPath, knownPath });
    assert.match(summary, /Evidence: 1 reported test/);
    assert.match(summary, /New screenshot differences: 1/);
    assert.match(summary, /- mobile-chromium › visual\.spec\.js › home matches/);
    assert.match(summarizeVisualRun({ reportPath, knownPath, sinceMs: Date.now() + 60_000 }), /Evidence: incomplete: visual-results.json is stale/);
    assert.match(summarizeVisualRun({ reportPath: path.join(dir, "missing.json"), knownPath }), /Evidence: incomplete: visual-results.json is missing/);
    fs.writeFileSync(reportPath, JSON.stringify(report([["mobile", "not executed", "skipped"]])));
    assert.match(summarizeVisualRun({ reportPath, knownPath }), /incomplete: no test results/);
    fs.writeFileSync(reportPath, "{");
    assert.match(summarizeVisualRun({ reportPath, knownPath }), /could not be read/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("PR 1213/1214 route screenshot mismatches are isolated from other failures", () => {
  const results = collectResults(report([
    ["desktop-chromium", "guide-ami-vs-longboat matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed. Expected an image 1440px by 10218px, received 1440px by 10985px."],
    ["mobile-chromium", "guide-ami-vs-longboat matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed. Expected an image 393px by 16703px, received 393px by 17942px."],
    ["desktop-chromium", "owner-fee-revenue-leak-benchmark-2026 matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed."],
    ["mobile-chromium", "owner-fee-revenue-leak-benchmark-2026 matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed."],
    ["desktop-chromium", "property-management matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed."],
    ["mobile-chromium", "property-management matches the approved marketing baseline", "unexpected", "expect(page).toHaveScreenshot(expected) failed."],
    ["desktop-chromium", "availability interaction works", "unexpected", "expect(locator).toBeVisible failed"],
  ]));
  const result = compareWithKnown(results, [testKey("desktop-chromium", "visual.spec.js", "owner-fee-revenue-leak-benchmark-2026 matches the approved marketing baseline")]);
  assert.equal(result.added.length, 5);
  assert.equal(result.inherited.length, 1);
  assert.deepEqual(result.ordinary, ["desktop-chromium › visual.spec.js › availability interaction works"]);
});

test("zero recorded tests and missing baseline are reported as incomplete evidence", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visual-incomplete-"));
  try {
    const reportPath = path.join(dir, "visual-results.json");
    const knownPath = path.join(dir, "known.json");
    fs.writeFileSync(reportPath, JSON.stringify({ suites: [] }));
    fs.writeFileSync(knownPath, JSON.stringify({ source: "main", tests: [] }));
    assert.match(summarizeVisualRun({ reportPath, knownPath }), /incomplete: no test results recorded/);
    fs.writeFileSync(reportPath, JSON.stringify(report([])));
    assert.match(summarizeVisualRun({ reportPath, knownPath: path.join(dir, "missing.json") }), /could not be read/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the checked-in known-failures list is sorted, unique and names real spec files", () => {
  const known = JSON.parse(fs.readFileSync(KNOWN, "utf8"));
  assert.ok(known.source, "record which run the list came from");
  assert.deepEqual(known.tests, [...new Set(known.tests)].sort());
  for (const key of known.tests) {
    const [project, file] = key.split(" › ");
    assert.match(project, /^(desktop|mobile)-chromium$/, key);
    assert.ok(fs.existsSync(path.resolve(__dirname, "..", "..", "tests", "visual", file)), key);
  }
});
