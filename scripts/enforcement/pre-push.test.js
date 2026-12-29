const test = require("node:test");
const assert = require("node:assert/strict");

const { buildVerificationPlan } = require("./pre-push");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

function runHook(targets, guardExit = 0) {
  const input = targets.map(target =>
    `refs/heads/topic ${"a".repeat(40)} refs/heads/${target} ${"0".repeat(40)}`
  ).join("\n");
  // Run the tracked shell hook. Stand in for both readers so neither can push
  // or start a nested release verification inside the test suite.
  const result = spawnSync("sh", ["-c", `
    node() {
      printf '%s\\n' "$1"
      cat
      case "$1" in */guardrail-pre-push.js) return ${guardExit} ;; esac
    }
    . .githooks/pre-push
  `], { cwd: path.resolve(__dirname, "../.."), input, encoding: "utf8" });
  return { ...result, input };
}

test("both push gates see every ref even when the first consumes stdin", () => {
  const result = runHook(["topic", "second"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, [
    `${process.env.HOME}/.codex/guardrail-kit/bin/guardrail-pre-push.js`,
    result.input, "scripts/enforcement/pre-push.js", result.input, ""
  ].join("\n"));
  const denied = runHook(["topic"], 7);
  assert.equal(denied.status, 7);
  assert.doesNotMatch(denied.stdout, /scripts\/enforcement/);
});

test("a production destination rejects the entire push before verification", () => {
  assert.throws(() => buildVerificationPlan({
    refs: [{ remoteRef: "refs/heads/topic" }, { remoteRef: "refs/heads/production" }],
    changedFiles: [], range: "origin/main...HEAD"
  }), /production/);
});

test("buildVerificationPlan escalates branch pushes with deploy-sensitive changes", () => {
  const plan = buildVerificationPlan({
    refs: [
      {
        localRef: "refs/heads/codex/pre-push-release-gate",
        localSha: "abc123",
        remoteRef: "refs/heads/codex/pre-push-release-gate",
        remoteSha: "0000000000000000000000000000000000000000"
      }
    ],
    changedFiles: ["src/guides/bradenton-area-guide/index.html", "docs/process/git-session-rules.md"],
    range: "origin/main...HEAD"
  });

  assert.equal(plan.fullVerificationReason, "deploy-sensitive changes detected");
  assert.deepEqual(plan.deploySensitivePaths, ["src/guides/bradenton-area-guide/index.html"]);
  assert.deepEqual(plan.commands, [
    {
      command: "node",
      args: ["scripts/enforcement/verify-release.js", "--paths-only", "--range", "origin/main...HEAD"]
    },
    {
      command: "node",
      args: ["scripts/enforcement/verify-release.js", "--range", "origin/main...HEAD"]
    }
  ]);
});

test("buildVerificationPlan keeps docs-only branch pushes on path checks", () => {
  const plan = buildVerificationPlan({
    refs: [
      {
        localRef: "refs/heads/codex/pre-push-release-gate",
        localSha: "abc123",
        remoteRef: "refs/heads/codex/pre-push-release-gate",
        remoteSha: "0000000000000000000000000000000000000000"
      }
    ],
    changedFiles: ["docs/process/git-session-rules.md", "rank-tracker-latest.md"],
    range: "origin/main...HEAD"
  });

  assert.equal(plan.fullVerificationReason, null);
  assert.deepEqual(plan.deploySensitivePaths, []);
  assert.deepEqual(plan.commands, [
    {
      command: "node",
      args: ["scripts/enforcement/verify-release.js", "--paths-only", "--range", "origin/main...HEAD"]
    }
  ]);
});

test("buildVerificationPlan still escalates protected main pushes", () => {
  const plan = buildVerificationPlan({
    refs: [
      {
        localRef: "refs/heads/codex/pre-push-release-gate",
        localSha: "abc123",
        remoteRef: "refs/heads/main",
        remoteSha: "def456"
      }
    ],
    changedFiles: ["docs/process/git-session-rules.md"],
    range: "origin/main...HEAD"
  });

  assert.equal(plan.fullVerificationReason, "protected main push detected");
  assert.deepEqual(plan.deploySensitivePaths, []);
  assert.deepEqual(plan.commands, [
    {
      command: "node",
      args: ["scripts/enforcement/verify-release.js", "--paths-only", "--range", "origin/main...HEAD"]
    },
    {
      command: "node",
      args: ["scripts/enforcement/verify-release.js", "--range", "origin/main...HEAD"]
    }
  ]);
});
