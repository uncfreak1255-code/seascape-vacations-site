"use strict";

const fs = require("node:fs");
const { execFileSync } = require("node:child_process");

// Only conventional test entry points are exempt. Helpers, workflow files,
// build inputs and unfamiliar paths still exercise the full performance gate.
function isPerformanceNeutral(file) {
  if (/[\r\n]/.test(file)) return false;
  if (/^scripts\/(?:enforcement|recovery|evals|perf)\/[\w-]+\.test\.js$/.test(file)) return true;
  if (/^tests\/(?:visual\/[\w-]+\.spec\.js|e2e\/[\w-]+\.e2e\.ts)$/.test(file)) return true;
  return ["AGENTS.md", "CLAUDE.md", "README.md"].includes(file) ||
    /^docs\/.+\.md$/.test(file);
}

// Every file the PR's checked-out merge changes. Throws when Git cannot answer.
function changedFiles(event, cwd) {
  const { base, head } = event.pull_request || {};
  if (![base?.sha, head?.sha].every((sha) => /^[a-f0-9]{40}$/.test(sha || ""))) {
    throw new Error("Performance scope requires the PR's full base and head SHAs");
  }
  const git = (args) => execFileSync("git", args, { cwd, encoding: "utf8" });
  // Inspect what this job actually builds, including any newer base changes.
  git(["merge-base", "--is-ancestor", head.sha, "HEAD"]);
  // Disabling rename detection includes the old source path when moved into docs.
  return git(["diff", "--no-renames", "--name-only", "-z", base.sha, "HEAD", "--"])
    .split("\0").filter(Boolean);
}

function shouldRunLighthouse(eventName, event, cwd = process.cwd()) {
  if (eventName !== "pull_request") return true;
  const files = changedFiles(event, cwd);
  return files.length === 0 || files.some((file) => !isPerformanceNeutral(file));
}

if (require.main === module) {
  try {
    const eventName = process.env.GITHUB_EVENT_NAME;
    const event = eventName === "pull_request"
      ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")) : {};
    const run = shouldRunLighthouse(eventName, event);
    if (!process.env.GITHUB_OUTPUT) throw new Error("GITHUB_OUTPUT is required");
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `run_lighthouse=${run}\n`);
    console.log(run ? "Full Lighthouse and byte-size checks required" : "Only documentation or test entries changed; required performance check reports without Lighthouse");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { changedFiles, isPerformanceNeutral, shouldRunLighthouse };
