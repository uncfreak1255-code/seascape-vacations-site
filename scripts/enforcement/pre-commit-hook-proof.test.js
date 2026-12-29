const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

// Fixture repos must not inherit a commit hook's GIT_DIR or GIT_INDEX_FILE: they
// would point these git calls at the real repository and can set core.bare there.
for (const key of Object.keys(process.env)) {
  if (key.startsWith("GIT_")) delete process.env[key];
}

const HOOK = path.resolve(__dirname, "..", "..", ".githooks", "pre-commit");

// The scratch HOME provides a stub kit, so the real hook runs without depending
// on the machine's installation.
function runHook(t, proof) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "hook-proof-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  assert.equal(spawnSync("git", ["init", "-q"], { cwd: root }).status, 0);
  const kitBin = path.join(root, ".codex", "guardrail-kit", "bin");
  fs.mkdirSync(kitBin, { recursive: true });
  fs.writeFileSync(path.join(kitBin, "guardrail-pre-commit.js"), "");
  fs.mkdirSync(path.join(root, "scripts/enforcement"), { recursive: true });
  for (const name of ["pre-commit.js", "check-staged-file-size.js"]) {
    fs.writeFileSync(path.join(root, "scripts/enforcement", name), "");
  }
  if (proof !== undefined) {
    fs.mkdirSync(path.join(root, ".keel"));
    fs.writeFileSync(path.join(root, ".keel", "verify"), proof);
  }
  return spawnSync("sh", [HOOK], {
    cwd: root,
    env: { ...process.env, HOME: root },
    encoding: "utf8",
  });
}

test("a failing proof command blocks the commit, shows the end of its output and keeps the exit code", t => {
  const result = runHook(t, `for i in $(seq 1 50); do echo "proof-line-$i"; done; echo "Node 22.22.0 is running; this repo pins Node 24.22.2" >&2; exit 4\n`);
  assert.equal(result.status, 4, result.stderr);
  assert.match(result.stderr, /proof command failed \(exit 4\)/);
  assert.match(result.stderr, /\| Node 22\.22\.0 is running; this repo pins Node 24\.22\.2/);
  assert.match(result.stderr, /\| proof-line-50/);
  assert.doesNotMatch(result.stderr, /proof-line-10\b/, "only the tail is shown");
});

test("a passing proof command prints nothing", t => {
  const result = runHook(t, "echo proof-ran-ok\n");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.equal(result.stdout, "");
});

test("the proof command runs from the repo root", t => {
  const result = runHook(t, "test -f .keel/verify || exit 9\n");
  assert.equal(result.status, 0, result.stderr);
});

test("a missing or blank proof file runs nothing", t => {
  assert.equal(runHook(t).status, 0);
  assert.equal(runHook(t, "  \n\n").status, 0);
});

test("the hook no longer loads keel", () => {
  assert.doesNotMatch(fs.readFileSync(HOOK, "utf8"), /keel-core|KEEL_CORE|keel_run_proof/);
});
