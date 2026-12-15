"use strict";

// The browser jobs report on every PR so they can be required checks. This
// decides whether a PR needs the suites themselves. Anything unfamiliar does.
const fs = require("node:fs");
const { changedFiles, isPerformanceNeutral } = require("../perf/performance-scope");

function shouldRunBrowser(event, cwd = process.cwd()) {
  const files = changedFiles(event, cwd);
  // Lighthouse may skip browser tests; the jobs that run them may not.
  return files.length === 0 ||
    files.some((file) => file.startsWith("tests/") || !isPerformanceNeutral(file));
}

if (require.main === module) {
  try {
    if (!process.env.GITHUB_OUTPUT) throw new Error("GITHUB_OUTPUT is required");
    const run = shouldRunBrowser(JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")));
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `run_browser=${run}\n`);
    console.log(run ? "Browser suite required" : "Only documentation or unit tests changed; this check reports without running the browser suite");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { shouldRunBrowser };
