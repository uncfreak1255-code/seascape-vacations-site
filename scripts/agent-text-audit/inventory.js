#!/usr/bin/env node
// Regenerable inventory of agent-facing text. Writes inventory.json (files,
// duplicates, pins, totals) and claims.csv (one row per paragraph or list item).
// Claim classes are heuristic; claim-overrides.json holds hand-reviewed rows.
//
//   node scripts/agent-text-audit/inventory.js            # write both files
//   node scripts/agent-text-audit/inventory.js --stdout   # print totals only
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..", "..");
const outDir = __dirname;

// In scope: text written to steer agents, and the docs those files route to.
const IN_SCOPE = [
  { set: "root", match: /^(AGENTS|CLAUDE|GEMINI|REVIEW)\.md$/ },
  { set: "domain", match: /^(GLOSSARY|DESIGN)\.md$/ },
  { set: "domain", match: /^docs\/(style|architecture)\// },
  { set: "domain", match: /^docs\/(source-of-truth\.md|agents\/domain\.md)$/ },
  { set: "domain", match: /^\.agents\/(product-marketing-context\.md|seascape-control\/)/ },
  { set: "process", match: /^docs\/(process|runbooks|agents)\// },
  { set: "process", match: /^(\.agents\/skills|\.claude\/(skills|agents|rules|commands)|skills|plugins\/[^/]+\/(skills|agents|README\.md))(\/|$)/ },
  { set: "process", match: /^\.(cursor\/rules|codex\/rules)\// }
];
// Out of scope: business records and content. One line each, never classified.
const OUT_OF_SCOPE = [
  "docs/adr", "docs/archive", "docs/briefs", "docs/design", "docs/mockups", "docs/outreach", "docs/plans",
  "docs/portfolio", "docs/receipts", "docs/reports", "docs/research", "docs/reviews", "docs/status",
  "docs/strategy", "docs/superpowers", "seo-findings", "workspace", "plugins/seascape-seo-os/evals",
  "content-priorities-2026-10.md", "rank-tracker-latest.md", "src"
];
const TEXT_FILE = /(\.(md|mdc|txt)|\/NOTICE[^/]*)$/;

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
}

function trackedEntries() {
  return git(["ls-files", "-s"]).split("\n").filter(Boolean).map((line) => {
    const [meta, file] = line.split("\t");
    return { mode: meta.split(" ")[0], file };
  });
}

function scopeOf(file) {
  const rule = IN_SCOPE.find((entry) => entry.match.test(file));
  return rule ? rule.set : "";
}

const SAFETY = /hostaway|refund|message a guest|guest[- ]send|owner[- ]send|third part|production|publish production|deploy|secret|credential|token|\.env|approval|approve|spend|paid lookup|cost boundary|mailchimp|outlook|gmail|pricing|force-push|personal data|pii/i;
const PROHIBITION = /\b(never|do not|don't|must not|may not|without|only|prohibited|forbidden|hard-disabled|stop)\b/i;
const IMPERATIVE = /\b(never|do not|don't|must|always|required|requires|fails?|banned|blocked|only|before|after)\b/i;
const CHECK_REFERENCE = /scripts\/[\w./-]+\.(js|sh|py)|npm run [\w:-]+|\.github\/workflows\/|\.githooks\//;

function classify(text) {
  if (SAFETY.test(text) && PROHIBITION.test(text)) return "safety-exempt";
  if (CHECK_REFERENCE.test(text)) return "restates-code";
  if (IMPERATIVE.test(text) && /`[^`]+`/.test(text)) return "enforceable";
  return "judgment";
}

// A block is a paragraph, a list item, or a table row group; fenced code stays
// attached to the block before it. Frontmatter is one block.
function splitClaims(body) {
  const lines = body.split("\n");
  const claims = [];
  let current = null;
  let inFence = false;
  let inFrontmatter = lines[0] === "---";
  const flush = () => {
    if (current && current.text.trim()) claims.push(current);
    current = null;
  };
  lines.forEach((line, index) => {
    if (inFrontmatter) {
      current = current || { line: index + 1, text: "" };
      current.text += `${line}\n`;
      if (index > 0 && line === "---") { inFrontmatter = false; flush(); }
      return;
    }
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      current = current || { line: index + 1, text: "" };
      current.text += `${line}\n`;
      return;
    }
    if (inFence) { current.text += `${line}\n`; return; }
    if (!line.trim()) { flush(); return; }
    if (/^#{1,6}\s/.test(line)) { flush(); return; }
    if (/^\s*([-*+]|\d+[.)])\s/.test(line)) flush();
    current = current || { line: index + 1, text: "" };
    current.text += `${line}\n`;
  });
  flush();
  return claims;
}

const PATH_TOKEN = /`([^`\s]+)`/g;
const PATH_SHAPE = /^(?:\.{0,2}\/)?(?:[\w.@-]+\/)+[\w.@-]*$|^[\w.-]+\.(?:md|js|json|njk|toml|yml|yaml|sh|py|css|txt)$/;
const NOT_REPO_PATH = /^(https?:|\/Users\/|~\/|_site\/|node_modules\/|\/\.netlify\/|\.netlify\/|refs\/|origin\/|codex\/|claude\/|\.worktrees\/|\.claude\/worktrees\/|seascape-(hub|ops|analytics)|agent-issues|projects\/|\/tmp\/|tmp\/)/;

function repoScripts() {
  return Object.keys(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).scripts || {});
}

function findDeadPointers(file, text, scripts, trackedSet) {
  const dead = [];
  for (const match of text.matchAll(PATH_TOKEN)) {
    const token = match[1].replace(/[.,;:)]+$/, "").replace(/#.*$/, "").replace(/:\d+(-\d+)?$/, "");
    if (!PATH_SHAPE.test(token) || NOT_REPO_PATH.test(token) || /[<>*{}$|]/.test(token)) continue;
    if (!/\//.test(token) && !/^[A-Z]/.test(token) && !/\.(md|toml)$/.test(token)) continue;
    if (/^(SKILL|README|PLAN|AUDIT)\.md$/.test(token)) continue;
    const clean = token.replace(/^\.\//, "").replace(/\/$/, "");
    const candidates = [clean, path.posix.join(path.posix.dirname(file), clean)];
    // Skill-relative references resolve from the skill root.
    const skillRoot = file.match(/^(.*\/skills\/[^/]+)\//);
    if (skillRoot) candidates.push(path.posix.join(skillRoot[1], clean));
    const exists = candidates.some((candidate) =>
      trackedSet.has(candidate) || fs.existsSync(path.join(root, candidate)));
    if (!exists && /^(docs|scripts|src|tests|netlify|config|plugins|skills|\.agents|\.claude|\.github|\.githooks|[A-Z][A-Z_-]*\.md)/.test(clean)) {
      dead.push(token);
    }
  }
  for (const match of text.matchAll(/(?<![a-z])npm run ([\w:-]+)/g)) {
    if (!scripts.includes(match[1])) dead.push(`npm run ${match[1]}`);
  }
  return [...new Set(dead)];
}

function build() {
  const entries = trackedEntries();
  const trackedSet = new Set(entries.map((entry) => entry.file));
  const scripts = repoScripts();
  const overridesPath = path.join(outDir, "claim-overrides.json");
  const overrides = fs.existsSync(overridesPath) ? JSON.parse(fs.readFileSync(overridesPath, "utf8")) : {};
  const testSources = entries
    .filter((entry) => /^(scripts|tests)\/.*\.(js|ts|sh|py)$/.test(entry.file) && !entry.file.startsWith("scripts/agent-text-audit/"))
    .map((entry) => ({ file: entry.file, body: fs.readFileSync(path.join(root, entry.file), "utf8") }));

  const files = [];
  const claims = [];
  const bySha = new Map();
  const assets = { count: 0, bytes: 0 };

  for (const entry of entries) {
    const set = scopeOf(entry.file);
    if (!set) continue;
    if (entry.mode === "120000") {
      files.push({ file: entry.file, set, kind: "symlink", target: fs.readlinkSync(path.join(root, entry.file)), bytes: 0 });
      continue;
    }
    const buffer = fs.readFileSync(path.join(root, entry.file));
    if (!TEXT_FILE.test(entry.file)) {
      assets.count += 1;
      assets.bytes += buffer.length;
      continue;
    }
    const body = buffer.toString("utf8");
    const sha = crypto.createHash("sha256").update(buffer).digest("hex").slice(0, 16);
    const duplicateOf = bySha.get(sha) || "";
    if (!duplicateOf) bySha.set(sha, entry.file);
    const fileClaims = splitClaims(body);
    const counts = {};
    const deadPointers = new Set();
    for (const claim of fileClaims) {
      const key = `${entry.file}::${claim.text.trim().slice(0, 60)}`;
      const cls = overrides[key] || classify(claim.text);
      const dead = findDeadPointers(entry.file, claim.text, scripts, trackedSet);
      dead.forEach((pointer) => deadPointers.add(pointer));
      counts[cls] = (counts[cls] || 0) + Buffer.byteLength(claim.text);
      claims.push({
        file: entry.file,
        line: claim.line,
        bytes: Buffer.byteLength(claim.text),
        class: cls,
        dead_pointers: dead.join(" "),
        machine_path: /\/Users\/\w+/.test(claim.text) ? "yes" : "",
        excerpt: claim.text.trim().replace(/\s+/g, " ").slice(0, 90)
      });
    }
    files.push({
      file: entry.file,
      set,
      kind: "text",
      bytes: buffer.length,
      sha,
      duplicate_of: duplicateOf,
      claims: fileClaims.length,
      class_bytes: counts,
      dead_pointers: [...deadPointers],
      pinned_by: testSources.filter((source) => source.body.includes(entry.file)).map((source) => source.file)
    });
  }

  const textFiles = files.filter((file) => file.kind === "text");
  const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
  const bySet = {};
  const byClass = {};
  for (const file of textFiles) {
    bySet[file.set] = (bySet[file.set] || 0) + file.bytes;
    for (const [cls, bytes] of Object.entries(file.class_bytes)) byClass[cls] = (byClass[cls] || 0) + bytes;
  }
  const outOfScope = OUT_OF_SCOPE.map((prefix) => {
    const matched = entries.filter((entry) => entry.file === prefix || entry.file.startsWith(`${prefix}/`));
    return {
      path: prefix,
      files: matched.length,
      bytes: sum(matched, (entry) => (entry.mode === "120000" ? 0 : fs.statSync(path.join(root, entry.file)).size))
    };
  });

  return {
    inventory: {
      note: "Generated by scripts/agent-text-audit/inventory.js. Claim classes are heuristic unless listed in claim-overrides.json.",
      totals: {
        in_scope_text_files: textFiles.length,
        in_scope_text_bytes: sum(textFiles, (file) => file.bytes),
        unique_text_bytes: sum(textFiles.filter((file) => !file.duplicate_of), (file) => file.bytes),
        duplicate_text_bytes: sum(textFiles.filter((file) => file.duplicate_of), (file) => file.bytes),
        symlink_aliases: files.length - textFiles.length,
        non_text_assets_in_skill_dirs: assets,
        bytes_by_set: bySet,
        claim_bytes_by_class: byClass,
        claims: claims.length,
        files_with_dead_pointers: textFiles.filter((file) => file.dead_pointers.length).length,
        files_pinned_by_tests: textFiles.filter((file) => file.pinned_by.length).length
      },
      out_of_scope: outOfScope,
      files
    },
    claims
  };
}

function toCsv(rows) {
  const columns = ["file", "line", "bytes", "class", "dead_pointers", "machine_path", "excerpt"];
  const cell = (value) => `"${String(value).replace(/"/g, '""')}"`;
  return `${columns.join(",")}\n${rows.map((row) => columns.map((column) => cell(row[column])).join(",")).join("\n")}\n`;
}

if (require.main === module) {
  const { inventory, claims } = build();
  if (process.argv.includes("--stdout")) {
    process.stdout.write(`${JSON.stringify(inventory.totals, null, 2)}\n`);
  } else {
    fs.writeFileSync(path.join(outDir, "inventory.json"), `${JSON.stringify(inventory, null, 2)}\n`);
    fs.writeFileSync(path.join(outDir, "claims.csv"), toCsv(claims));
    process.stdout.write(`${JSON.stringify(inventory.totals, null, 2)}\n`);
  }
}

module.exports = { build, classify, findDeadPointers, splitClaims, scopeOf };
