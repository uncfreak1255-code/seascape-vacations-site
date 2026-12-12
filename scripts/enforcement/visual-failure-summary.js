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

function isScreenshotMismatch(test) {
  const runs = Array.isArray(test.results) ? test.results : [];
  const messages = [
    test.error?.message,
    ...runs.flatMap((run) => [run.error?.message, ...(run.errors || []).map((error) => error.message)]),
  ].filter(Boolean).join("\n");
  return /toHaveScreenshot|Screenshot comparison failed|Expected an image|Screenshot comparison/i.test(messages);
}

function collectResults(report) {
  const failed = new Map();
  const passed = new Set();
  let total = 0;
  const walk = (suite) => {
    for (const spec of suite.specs || []) {
      for (const run of spec.tests || []) {
        if (run.status === "skipped") continue;
        if (!["expected", "unexpected", "flaky"].includes(run.status) ||
            !Array.isArray(run.results) || !run.results.length || !spec.file || !spec.title || !run.projectName) {
          throw new Error("Incomplete test result");
        }
        total += 1;
        const key = testKey(run.projectName, spec.file, spec.title);
        if (run.status === "unexpected") {
          failed.set(key, isScreenshotMismatch(run) ? "screenshot" : "test");
        } else if (run.status === "expected" && run.results.some((r) => r.status === "passed")) passed.add(key);
      }
    }
    for (const child of suite.suites || []) walk(child);
  };
  for (const suite of report.suites || []) walk(suite);
  return { failed, passed, total };
}

function compareWithKnown({ failed, passed, total }, knownTests) {
  const known = new Set(knownTests);
  const added = [];
  const inherited = [];
  const ordinary = [];
  for (const [key, kind] of failed) {
    if (kind === "test") ordinary.push(key);
    else if (known.has(key)) inherited.push(key);
    else added.push(key);
  }
  return {
    total,
    added: added.sort(),
    inherited: inherited.sort(),
    ordinary: ordinary.sort(),
    // Only tests that ran and passed: a filtered run says nothing about the rest.
    nowPassing: [...known].filter((key) => passed.has(key)).sort(),
  };
}

function formatSummary({ added, inherited, ordinary, nowPassing, total }, knownSource) {
  const lines = [
    "## Visual run observation",
    "",
    `- Evidence: ${total > 0 ? total + " reported test(s), excluding skipped" : "incomplete: no test results recorded"}`,
    `- New screenshot differences: ${added.length}`,
    `- Screenshot differences on known test names (tests/visual/known-failures.json, ${knownSource}): ${inherited.length}`,
    `- Other test failures: ${ordinary.length}`,
  ];
  if (added.length > 0) {
    lines.push("", "### New failures", "", ...added.map((key) => `- ${key}`));
  }
  if (ordinary.length > 0) {
    lines.push("", "### Other test failures", "", ...ordinary.map((key) => `- ${key}`));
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
    return "## Visual run observation\n\n- Evidence: incomplete: visual-results.json is missing\n";
  }
  if (stat.mtimeMs < sinceMs) return "## Visual run observation\n\n- Evidence: incomplete: visual-results.json is stale\n";
  try {
    const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const known = JSON.parse(fs.readFileSync(knownPath, "utf8"));
    if (!Array.isArray(report.suites) || !Array.isArray(known.tests) || typeof known.source !== "string") {
      return "## Visual run observation\n\n- Evidence: incomplete: report or known-failures data has an invalid shape\n";
    }
    return formatSummary(compareWithKnown(collectResults(report), known.tests), known.source);
  } catch {
    return "## Visual run observation\n\n- Evidence: incomplete: report or known-failures data could not be read\n";
  }
}

function writeVisualSummary(projectRoot, sinceMs, env = process.env) {
  const summary = summarizeVisualRun({
    reportPath: path.join(projectRoot, "artifacts", "visual-results.json"),
    knownPath: path.join(projectRoot, "tests", "visual", "known-failures.json"),
    sinceMs,
  });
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
