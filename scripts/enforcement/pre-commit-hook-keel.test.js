const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

const HOOK = path.resolve(__dirname, "..", "..", ".githooks", "pre-commit");
const GUARDRAIL_LINE = 'node "/Users/sawbeck/.codex/guardrail-kit/bin/guardrail-pre-commit.js"\n';

// Runs a copy of the real hook in a scratch repo: the machine-wide guardrail
// line is dropped and the repo's own checks are stubbed, so only the keel
// block is under test.
function runHook(t, keelBody) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hook-keel-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.equal(spawnSync("git", ["init", "-q"], { cwd: root }).status, 0);
  const hook = fs.readFileSync(HOOK, "utf8");
  assert.ok(hook.includes(GUARDRAIL_LINE), "hook layout changed; update this test");
  fs.writeFileSync(path.join(root, "hook"), hook.replace(GUARDRAIL_LINE, ""));
  fs.mkdirSync(path.join(root, "scripts/enforcement"), { recursive: true });
  for (const name of ["pre-commit.js", "check-staged-file-size.js"]) {
    fs.writeFileSync(path.join(root, "scripts/enforcement", name), "");
  }
  const core = path.join(root, "keel-core.sh");
  fs.writeFileSync(core, `keel_run_proof() {\n${keelBody}\n}\n`);
  return spawnSync("sh", [path.join(root, "hook")], {
    cwd: root,
    env: { ...process.env, KEEL_CORE: core },
    encoding: "utf8",
  });
}

test("a failed keel proof shows the end of its log and keeps the exit code", t => {
  const lines = Array.from({ length: 30 }, (_, i) => `proof-line-${i + 1}`).join("\n");
  const result = runHook(t, `
    mkdir -p .keel/receipts
    printf '%s\\n' "${lines}" "Node 22.22.0 is running; this repo pins Node 24.22.2" > .keel/receipts/20261130T000000Z.log
    echo "keel: PROOF FAILED (exit 4). See .keel/receipts/20261130T000000Z.log." >&2
    return 4`);
  assert.equal(result.status, 4, result.stderr);
  assert.match(result.stderr, /\| Node 22\.22\.0 is running; this repo pins Node 24\.22\.2/);
  assert.match(result.stderr, /\| proof-line-30/);
  assert.doesNotMatch(result.stderr, /proof-line-10\b/, "only the tail is shown");
});

test("a passing keel proof prints nothing extra", t => {
  const result = runHook(t, "return 0");
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stderr, /last lines of the proof output/);
});
