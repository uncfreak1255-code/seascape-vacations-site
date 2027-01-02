"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { STEPS, parseArgs, runVerifyCi } = require("./verify-ci");

test("verify-ci runs the documented local checks and refuses an empty step list", () => {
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

function checkLocalClaims(text) {
  assert.doesNotMatch(text, /Hostaway cache sync|same PR gates CI runs|CI-equivalent/i);
}

test("replay #1377: reject retired build steps and false hosted CI claims", () => {
  for (const claim of ["Hostaway cache sync", "runs the same PR gates CI runs", "all CI-equivalent checks passed"]) {
    assert.throws(() => checkLocalClaims(claim), assert.AssertionError);
  }
});

test("local verification reports only what it ran", () => {
  let output = "";
  runVerifyCi({
    argv: [], spawn: () => ({ status: 0 }),
    stdout: { write(chunk) { output += chunk; } }
  });
  checkLocalClaims(output);
  const instructions = require("node:fs").readFileSync(
    require("node:path").join(__dirname, "../../AGENTS.md"), "utf8"
  );
  const testing = instructions.split("## Testing\n")[1].split("\n## ")[0];
  checkLocalClaims(testing);
  for (const step of STEPS) {
    assert.ok(testing.includes(`\`${step.args.slice(1).join(" ")}\``),
      `AGENTS.md lost the local command for ${step.name}`);
  }
});
