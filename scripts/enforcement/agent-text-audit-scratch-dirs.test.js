const fs = require("fs");
const os = require("os");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("child_process");
const { assertSafeRunId, createExclusiveDir } = require("../agent-text-audit/ablation/scratch-dirs");

// Fixture repos must not inherit a commit hook's GIT_DIR or GIT_INDEX_FILE: they
// would point these git calls at the real repository and can set core.bare there.
for (const key of Object.keys(process.env)) {
  if (key.startsWith("GIT_")) delete process.env[key];
}

const ablationDir = path.resolve(__dirname, "..", "agent-text-audit", "ablation");
const harness = path.join(ablationDir, "harness.sh");
const SENTINEL = "previous run, must survive";

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "ablation-scratch-"));
}

function git(cwd, args) {
  // Fixture commits must not inherit a host commit.gpgsign / ssh signing
  // program: signed commits fail on machines whose signer binary is broken.
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: "t",
    GIT_AUTHOR_EMAIL: "t@example.invalid",
    GIT_COMMITTER_NAME: "t",
    GIT_COMMITTER_EMAIL: "t@example.invalid",
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "commit.gpgsign",
    GIT_CONFIG_VALUE_0: "false"
  };
  const result = spawnSync("git", args, { cwd, env, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
}

// A tiny stand-in for conditions.git, so setup can run without the real conditions.
function fakeConditions(outDir) {
  const seed = path.join(outDir, "seed");
  fs.mkdirSync(seed);
  git(seed, ["init", "-q", "-b", "cond-A"]);
  fs.writeFileSync(path.join(seed, "README.md"), "seed\n");
  git(seed, ["add", "README.md"]);
  git(seed, ["commit", "-q", "-m", "seed"]);
  git(outDir, ["clone", "-q", "--bare", seed, "conditions.git"]);
}

function setup(outDir, runId, condition = "A") {
  return spawnSync("bash", [harness, "setup", outDir, runId, condition], {
    encoding: "utf8",
    env: { ...process.env, ABLATION_SKIP_INSTALL: "1" }
  });
}

test("run ids must be one plain name", () => {
  for (const runId of ["r1a2b3", "baseline-A", "run_7"]) assert.equal(assertSafeRunId(runId), runId);
  for (const runId of ["", "..", "../x", "a/b", "/abs", ".hidden", "-flag", "a b", "x".repeat(65), null]) {
    assert.throws(() => assertSafeRunId(runId), /unsafe run id/, `expected ${JSON.stringify(runId)} to be refused`);
  }
});

test("createExclusiveDir makes a fresh directory and refuses an existing one without touching it", () => {
  const root = tempDir();
  const fresh = createExclusiveDir(path.join(root, "nested", "fresh"));
  assert.equal(fs.statSync(fresh).isDirectory(), true);

  fs.writeFileSync(path.join(fresh, "sentinel.txt"), SENTINEL);
  assert.throws(() => createExclusiveDir(fresh), /refusing to reuse/);
  assert.equal(fs.readFileSync(path.join(fresh, "sentinel.txt"), "utf8"), SENTINEL);
});

test("harness setup creates a fresh run directory", () => {
  const outDir = tempDir();
  fakeConditions(outDir);

  const result = setup(outDir, "rfresh01");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(path.join(outDir, "runs", "rfresh01", "repo", "README.md")), true);
});

test("harness setup refuses an existing run directory and keeps what is in it", () => {
  const outDir = tempDir();
  fakeConditions(outDir);
  const previous = path.join(outDir, "runs", "rkeep01");
  fs.mkdirSync(previous, { recursive: true });
  fs.writeFileSync(path.join(previous, "sentinel.txt"), SENTINEL);

  const result = setup(outDir, "rkeep01");
  assert.equal(result.status, 3);
  assert.match(result.stderr, /refusing to reuse/);
  assert.equal(fs.readFileSync(path.join(previous, "sentinel.txt"), "utf8"), SENTINEL);
  assert.deepEqual(fs.readdirSync(previous), ["sentinel.txt"]);
});

test("harness setup refuses a run id that escapes the runs directory", () => {
  const outDir = tempDir();
  fakeConditions(outDir);
  fs.writeFileSync(path.join(outDir, "sentinel.txt"), SENTINEL);

  for (const runId of ["../escape", "a/b", "..", ".hidden"]) {
    const result = setup(outDir, runId);
    assert.equal(result.status, 2, `expected ${runId} to be refused`);
    assert.match(result.stderr, /unsafe run id/);
  }
  assert.equal(fs.existsSync(path.join(outDir, "escape")), false);
  assert.equal(fs.readFileSync(path.join(outDir, "sentinel.txt"), "utf8"), SENTINEL);
});

test("the condition builder refuses an out-dir that already holds conditions or a build directory", () => {
  for (const existing of ["conditions.git", "build"]) {
    const outDir = tempDir();
    fs.mkdirSync(path.join(outDir, existing));
    fs.writeFileSync(path.join(outDir, existing, "sentinel.txt"), SENTINEL);

    const result = spawnSync("node", [path.join(ablationDir, "build-conditions.js"), "HEAD", outDir], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /refusing to (overwrite|reuse)/);
    assert.equal(fs.readFileSync(path.join(outDir, existing, "sentinel.txt"), "utf8"), SENTINEL);
  }
});
