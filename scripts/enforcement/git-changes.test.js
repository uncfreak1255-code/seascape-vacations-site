const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { getChangedFiles } = require("./git-changes");

test("range discovery scans the supplied checkout and excludes deletions", (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "release-inputs-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-q");
  fs.writeFileSync(path.join(cwd, "changed.txt"), "original");
  fs.writeFileSync(path.join(cwd, "deleted.txt"), "original");
  git("add", "--", "changed.txt", "deleted.txt");
  const base = git("write-tree");
  fs.writeFileSync(path.join(cwd, "changed.txt"), "new text");
  fs.unlinkSync(path.join(cwd, "deleted.txt"));
  fs.writeFileSync(path.join(cwd, "added.txt"), "added");
  git("add", "--", "added.txt");

  assert.deepEqual(getChangedFiles(base, cwd), ["added.txt", "changed.txt"]);
  assert.deepEqual(getChangedFiles("", cwd), []);
  assert.throws(() => getChangedFiles("missing-ref", cwd));
});
