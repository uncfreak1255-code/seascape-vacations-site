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
        specs: runs.map(([projectName, title, status]) => ({
          file: "visual.spec.js",
          title,
          tests: [{ projectName, status }],
        })),
      }],
    }],
  };
}

test("failures split into new and inherited; only tests that ran and passed count as fixed", () => {
  const results = collectResults(report([
    ["mobile-chromium", "home matches", "unexpected"],
    ["desktop-chromium", "guides matches", "unexpected"],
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
  assert.deepEqual(nowPassing, ["desktop-chromium › visual.spec.js › about matches"]);
});

test("summary names the new failures and skips a report older than the run", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "visual-summary-"));
  try {
    const reportPath = path.join(dir, "visual-results.json");
    const knownPath = path.join(dir, "known.json");
    fs.writeFileSync(reportPath, JSON.stringify(report([["mobile-chromium", "home matches", "unexpected"]])));
    fs.writeFileSync(knownPath, JSON.stringify({ source: "run 1", tests: [] }));
    const summary = summarizeVisualRun({ reportPath, knownPath });
    assert.match(summary, /New in this run: 1/);
    assert.match(summary, /- mobile-chromium › visual\.spec\.js › home matches/);
    assert.equal(summarizeVisualRun({ reportPath, knownPath, sinceMs: Date.now() + 60_000 }), null);
    assert.equal(summarizeVisualRun({ reportPath: path.join(dir, "missing.json"), knownPath }), null);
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
