const { spawnSync } = require("node:child_process");

function gitOutput(args, cwd = process.cwd()) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error((result.stderr || "").trim() || `Command failed: git ${args.join(" ")}`);
  }
  return (result.stdout || "").trim();
}

function getChangedFiles(range, cwd = process.cwd()) {
  if (!range) return [];
  const output = gitOutput(["diff", "--name-only", "--diff-filter=ACMR", range], cwd);
  return output.split("\n").filter(Boolean);
}

module.exports = { getChangedFiles, gitOutput };
