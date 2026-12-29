const test = require("node:test");
const assert = require("node:assert/strict");
const { createProofRunner } = require("./proof-runner");

test("both proof commands share one timeout deadline", () => {
  const observedTimeouts = [];
  const timestamps = [1_000, 1_200, 1_700];
  const runner = createProofRunner("/repo", {
    now: () => timestamps.shift(),
    timeoutMs: 1_000,
    spawn: (_command, options) => {
      observedTimeouts.push(options.timeout);
      return { status: 0, stdout: "ok", stderr: "" };
    },
  });

  assert.equal(runner("npm run proof").status, 0);
  assert.equal(runner("npm test").status, 0);
  assert.deepEqual(observedTimeouts, [800, 300]);
});

test("timed-out proof terminates the detached descendant group", () => {
  const terminated = [];
  const runner = createProofRunner("/repo", {
    terminateProcessTree: (pid) => terminated.push(pid),
    spawn: () => ({
      error: { code: "ETIMEDOUT" },
      pid: 4242,
      signal: "SIGTERM",
      status: null,
      stdout: "",
      stderr: ""
    })
  });

  assert.equal(runner("npm run proof").status, 1);
  assert.deepEqual(terminated, [4242]);
});
