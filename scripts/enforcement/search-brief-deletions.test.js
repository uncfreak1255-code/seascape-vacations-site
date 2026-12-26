const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { assertSearchDecisionBriefContract } = require("./search-brief-gate");

function createFixture(files) {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-search-deletions-"));
  for (const [relativePath, content] of Object.entries(files)) {
    const absolutePath = path.join(rootDir, relativePath);
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, content);
  }
  return rootDir;
}

test("deleted search pages require a surviving active brief", () => {
  const rootDir = createFixture({});
  try {
    assert.throws(() => assertSearchDecisionBriefContract({
      rootDir,
      changedFiles: ["src/guides/removed.html", "docs/briefs/removed.md"]
    }), /Found 0 changed active brief files/);
  } finally {
    fs.rmSync(rootDir, { recursive: true, force: true });
  }
});

test("changed-file discovery includes deletions", () => {
  const { execFileSync } = require("node:child_process");
  const rootDir = createFixture({ "src/guides/example.html": "<h1>Example</h1>" });
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
  const git = (...args) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd: rootDir, env });
  try {
    git("init", "-q");
    git("add", "src/guides/example.html");
    git("commit", "-q", "-m", "fixture");
    fs.unlinkSync(path.join(rootDir, "src/guides/example.html"));
    const output = execFileSync(process.execPath, ["-e",
      `const { getChangedFiles } = require(${JSON.stringify(require.resolve("./search-brief-gate"))});
       console.log(JSON.stringify(getChangedFiles("HEAD", process.cwd())));`
    ], { cwd: rootDir, env, encoding: "utf8" });
    assert.deepEqual(JSON.parse(output), ["src/guides/example.html"]);
  } finally {
    fs.rmSync(rootDir, { recursive: true, force: true });
  }
});

