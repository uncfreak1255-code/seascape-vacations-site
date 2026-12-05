#!/usr/bin/env node
// Builds the three ablation commits from one base commit. They differ only in
// agent-facing text (markdown, NOTICE files and the symlinks that alias them).
//   node build-conditions.js <base-sha> <out-dir>
// Writes <out-dir>/conditions.git (bare, branches cond-A, cond-B, cond-C) and
// prints the manifest that conditions.lock.json records. Refuses to run if
// <out-dir>/conditions.git or <out-dir>/build already exists; it never clears a
// path it did not create.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { scopeOf } = require("../inventory");
const { assertAbsent, createExclusiveDir } = require("./scratch-dirs");

const repoRoot = path.resolve(__dirname, "..", "..", "..");
const [baseSha, outDir] = process.argv.slice(2);
if (!baseSha || !outDir) throw new Error("usage: build-conditions.js <base-sha> <out-dir>");

const TEXT_FILE = /(\.(md|mdc|txt)|\/NOTICE[^/]*)$/;
const GENERATED = ["scripts/agent-text-audit/inventory.json", "scripts/agent-text-audit/claims.csv"];
const ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: "ablation", GIT_AUTHOR_EMAIL: "ablation@example.invalid", GIT_AUTHOR_DATE: "2026-12-04T00:00:00Z",
  GIT_COMMITTER_NAME: "ablation", GIT_COMMITTER_EMAIL: "ablation@example.invalid", GIT_COMMITTER_DATE: "2026-12-04T00:00:00Z"
};
const git = (cwd, args) => execFileSync("git", args, { cwd, env: ENV, encoding: "utf8", maxBuffer: 1 << 28 }).trim();

assertAbsent(path.join(outDir, "conditions.git"));
// Exclusive create: from here on `work` is a directory this process made.
const work = createExclusiveDir(path.join(outDir, "build"));
git(repoRoot, ["clone", "-q", "--no-hardlinks", repoRoot, work]);
git(work, ["checkout", "-q", "--detach", baseSha]);

const entries = git(work, ["ls-files", "-s"]).split("\n").map((line) => {
  const [meta, file] = line.split("\t");
  return { mode: meta.split(" ")[0], file };
});
const isText = (entry) => entry.mode === "120000" || TEXT_FILE.test(entry.file);
const inSet = (sets) => entries.filter((entry) => sets.includes(scopeOf(entry.file)) && isText(entry)).map((entry) => entry.file);

// A keeps everything. B drops process and workflow text. C also drops domain
// text and REVIEW.md, leaving a minimal AGENTS.md and CLAUDE.md.
const CONDITIONS = {
  A: { remove: [], replaceFrom: null },
  B: { remove: inSet(["process"]), replaceFrom: "B" },
  C: { remove: [...inSet(["process", "domain"]), "REVIEW.md"], replaceFrom: "C" }
};

const manifest = { base: baseSha, conditions: {} };
for (const [name, spec] of Object.entries(CONDITIONS)) {
  git(work, ["checkout", "-q", "-B", `cond-${name}`, baseSha]);
  git(work, ["rm", "-q", "--", ...GENERATED]);
  if (spec.remove.length) git(work, ["rm", "-q", "--", ...spec.remove]);
  if (spec.replaceFrom) {
    for (const file of ["AGENTS.md", "CLAUDE.md"]) {
      fs.copyFileSync(path.join(__dirname, "conditions", spec.replaceFrom, file), path.join(work, file));
    }
    git(work, ["add", "AGENTS.md", "CLAUDE.md"]);
  }
  git(work, ["commit", "-q", "-m", "ablation condition"]);
  const text = git(work, ["ls-files", "-s"]).split("\n")
    .map((line) => { const [meta, file] = line.split("\t"); return { mode: meta.split(" ")[0], file }; })
    .filter((entry) => scopeOf(entry.file) && entry.mode !== "120000" && TEXT_FILE.test(entry.file));
  manifest.conditions[name] = {
    commit: git(work, ["rev-parse", "HEAD"]),
    removed: spec.remove.sort(),
    replaced: spec.replaceFrom ? ["AGENTS.md", "CLAUDE.md"] : [],
    in_scope_text_files: text.length,
    in_scope_text_bytes: text.reduce((sum, entry) => sum + fs.statSync(path.join(work, entry.file)).size, 0)
  };
}

// Proof that the conditions differ only in text files.
for (const [left, right] of [["A", "B"], ["B", "C"], ["A", "C"]]) {
  const changed = git(work, ["diff", "--name-only", `cond-${left}`, `cond-${right}`]).split("\n").filter(Boolean);
  const nonText = changed.filter((file) => !TEXT_FILE.test(file) && !entries.some((entry) => entry.file === file && entry.mode === "120000"));
  if (nonText.length) throw new Error(`cond-${left}..cond-${right} differs in non-text files: ${nonText.join(", ")}`);
  manifest.conditions[right][`diff_from_${left}`] = git(work, ["diff", "--shortstat", `cond-${left}`, `cond-${right}`]);
}

git(outDir, ["clone", "-q", "--bare", work, "conditions.git"]);
for (const name of Object.keys(CONDITIONS)) {
  git(path.join(outDir, "conditions.git"), ["update-ref", `refs/heads/cond-${name}`, manifest.conditions[name].commit]);
}
// Remove only the work directory created above by this process.
fs.rmSync(work, { recursive: true, force: true });
process.stdout.write(`${JSON.stringify(manifest, null, 2)}\n`);
