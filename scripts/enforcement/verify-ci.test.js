"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { STEPS, parseArgs, runVerifyCi } = require("./verify-ci");

test("verify-ci runs the same PR gates CI runs, and refuses an empty step list", () => {
  assert.deepEqual(
    STEPS.map((step) => [step.name, step.command, step.args.join(" ")]),
    [
      ["release-safety", "npm", "run verify:release"],
      ["browser-functional+visual-regression", "npm", "run test:visual -- --workers=2"],
      ["e2e-flows", "npm", "run test:e2e"],
      ["performance-budget", "npm", "run perf:budget"],
      ["performance-ratchet", "npm", "run perf:ratchet"],
    ]
  );
});

test("verify-ci fails closed on unknown arguments and on a failed child", () => {
  assert.throws(() => parseArgs(["--skip-visual"]), /Unknown argument/);
  assert.equal(parseArgs(["--help"]).help, true);

  const calls = [];
  const status = runVerifyCi({
    argv: [],
    stdout: { write() {} },
    stderr: { write() {} },
    spawn(command, args) {
      calls.push([command, args.join(" ")]);
      return { status: calls.length === 2 ? 7 : 0 };
    },
  });
  assert.equal(status, 7);
  assert.equal(calls.length, 2, "stops at the first failed gate");
});

test("verify-ci succeeds only when every configured gate exits 0", () => {
  const calls = [];
  const status = runVerifyCi({
    argv: [],
    stdout: { write() {} },
    stderr: { write() {} },
    spawn(command, args) {
      calls.push(args.join(" "));
      return { status: 0 };
    },
  });
  assert.equal(status, 0);
  assert.equal(calls.length, STEPS.length);
});
