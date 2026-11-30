// Splits a Playwright JSON report's failures into new ones and the ones main
// already had (tests/visual/known-failures.json), so a red visual run shows
// at a glance whether the PR caused anything. Report only: exit codes are
// unchanged. Refresh the list after a baseline refresh (see
// docs/process/checks-and-runners.md).
const fs = require("node:fs");
const path = require("node:path");

function testKey(projectName, file, title) {
  return `${projectName} › ${file} › ${title}`;
}

function collectResults(report) {
  const failed = new Set();
  const passed = new Set();
  const walk = (suite) => {
    for (const spec of suite.specs || []) {
      for (const run of spec.tests || []) {
        const key = testKey(run.projectName, spec.file, spec.title);
        if (run.status === "unexpected") failed.add(key);
        else if (run.status === "expected" || run.status === "flaky") passed.add(key);
      }
    }
    for (const child of suite.suites || []) walk(child);
  };
  for (const suite of report.suites || []) walk(suite);
  return { failed, passed };
}

function compareWithKnown({ failed, passed }, knownTests) {
  const known = new Set(knownTests);
  return {
    added: [...failed].filter((key) => !known.has(key)).sort(),
    inherited: [...failed].filter((key) => known.has(key)).sort(),
    // Only tests that ran and passed: a filtered run says nothing about the rest.
    nowPassing: [...known].filter((key) => passed.has(key)).sort(),
  };
}

function formatSummary({ added, inherited, nowPassing }, knownSource) {
  const lines = [
    "## Visual failures: new vs inherited",
    "",
    `- New in this run: ${added.length}`,
    `- Inherited from main (tests/visual/known-failures.json, ${knownSource}): ${inherited.length}`,
  ];
  if (added.length > 0) {
    lines.push("", "### New failures", "", ...added.map((key) => `- ${key}`));
  }
  if (nowPassing.length > 0) {
    lines.push(
      "",
      `### Known failures that now pass (${nowPassing.length}): remove them from tests/visual/known-failures.json`,
      "",
      ...nowPassing.map((key) => `- ${key}`)
    );
  }
  return `${lines.join("\n")}\n`;
}

function summarizeVisualRun({ reportPath, knownPath, sinceMs = 0 }) {
  let stat;
  try {
    stat = fs.statSync(reportPath);
  } catch {
    return null;
  }
  if (stat.mtimeMs < sinceMs) return null; // stale report from an earlier run
  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  const known = JSON.parse(fs.readFileSync(knownPath, "utf8"));
  return formatSummary(compareWithKnown(collectResults(report), known.tests), known.source);
}

function writeVisualSummary(projectRoot, sinceMs, env = process.env) {
  const summary = summarizeVisualRun({
    reportPath: path.join(projectRoot, "artifacts", "visual-results.json"),
    knownPath: path.join(projectRoot, "tests", "visual", "known-failures.json"),
    sinceMs,
  });
  if (!summary) return null;
  console.log(`\n${summary}`);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summary);
  return summary;
}

module.exports = {
  collectResults,
  compareWithKnown,
  formatSummary,
  summarizeVisualRun,
  testKey,
  writeVisualSummary,
};
