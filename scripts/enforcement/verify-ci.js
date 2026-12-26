#!/usr/bin/env node

"use strict";

// One local command for the same PR gates GitHub runs. Screenshot comparison
// stays authoritative on hosted macOS; this still runs the identical commands.
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..", "..");

const STEPS = [
  { name: "release-safety", command: "npm", args: ["run", "verify:release"] },
  { name: "browser-functional+visual-regression", command: "npm", args: ["run", "test:visual", "--", "--workers=2"] },
  { name: "e2e-flows", command: "npm", args: ["run", "test:e2e"] },
  { name: "performance-budget", command: "npm", args: ["run", "perf:budget"] },
  { name: "performance-ratchet", command: "npm", args: ["run", "perf:ratchet"] },
];

function parseArgs(argv) {
  if (argv.includes("--help") || argv.includes("-h")) {
    return { help: true };
  }
  if (argv.length > 0) {
    throw new Error(`Unknown argument: ${argv[0]}`);
  }
  return { help: false };
}

function runVerifyCi({
  argv = process.argv.slice(2),
  spawn = spawnSync,
  cwd = projectRoot,
  stdout = process.stdout,
  stderr = process.stderr,
} = {}) {
  const options = parseArgs(argv);
  if (options.help) {
    stdout.write("Usage: npm run verify:ci\n");
    stdout.write("Runs verify:release, test:visual --workers=2, test:e2e, perf:budget, and perf:ratchet.\n");
    return 0;
  }

  if (!Array.isArray(STEPS) || STEPS.length === 0) {
    stderr.write("verify-ci: no CI steps configured\n");
    return 1;
  }

  for (const step of STEPS) {
    stdout.write(`\n==> ${step.name}: ${step.command} ${step.args.join(" ")}\n`);
    const result = spawn(step.command, step.args, {
      cwd,
      stdio: "inherit",
      env: process.env,
    });
    const status = Number.isInteger(result.status) ? result.status : 1;
    if (status !== 0) {
      stderr.write(`verify-ci: ${step.name} failed with exit ${status}\n`);
      return status;
    }
  }

  stdout.write("\nverify-ci: all CI-equivalent checks passed\n");
  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = runVerifyCi();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

module.exports = { STEPS, parseArgs, runVerifyCi };
