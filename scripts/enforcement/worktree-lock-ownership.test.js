const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { withWorktreeLock } = require("./worktree-lock");

const LOCK_MODULE_PATH = path.join(__dirname, "worktree-lock.js");

test("unrelated async work cannot borrow an active lock, while nested work can", async () => {
  const lockRootDir = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-lock-async-"));
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  let nested = false;
  try {
    const first = withWorktreeLock({ lockRootDir }, async () => {
      await ready;
      withWorktreeLock({ lockRootDir }, () => { nested = true; });
    });
    assert.throws(() => withWorktreeLock({ lockRootDir, waitTimeoutMs: 0 }, () => {}),
      /already running in this worktree/);
    release();
    await first;
    assert.equal(nested, true);
  } finally {
    release();
    fs.rmSync(lockRootDir, { recursive: true, force: true });
  }
});

test("explicitly delegated subprocesses validate the owning lock token", () => {
  const { worktreeLockEnv } = require("./worktree-lock");
  const { spawnSync } = require("node:child_process");
  const lockRootDir = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-lock-child-"));
  try {
    withWorktreeLock({ lockRootDir }, () => {
      const script = `const { withWorktreeLock } = require(${JSON.stringify(LOCK_MODULE_PATH)});
        withWorktreeLock({ lockRootDir: ${JSON.stringify(lockRootDir)}, waitTimeoutMs: 0 }, () => {});`;
      const env = worktreeLockEnv();
      const child = spawnSync(process.execPath, ["-e", script], { env, encoding: "utf8" });
      assert.equal(child.status, 0, child.stderr);
      const key = "SEASCAPE_WORKTREE_LOCK_REPO_BUILD";
      const invalid = JSON.parse(env[key]);
      invalid.token = "invalid";
      const rejected = spawnSync(process.execPath, ["-e", script], {
        env: { ...env, [key]: JSON.stringify(invalid) }, encoding: "utf8"
      });
      assert.notEqual(rejected.status, 0);
      assert.match(rejected.stderr, /already running in this worktree/);
    });
  } finally {
    fs.rmSync(lockRootDir, { recursive: true, force: true });
  }
});
