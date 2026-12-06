#!/usr/bin/env node
// Blinded grading. Three steps, run in order:
//   node grade.js packets <out-dir>   probes + leak audit per run, then blinded judge packets
//   node grade.js judge <out-dir>     judge model scores each packet; writes scores.blinded.json
//   node grade.js unblind <out-dir>   joins scores with the private map; writes scorecard.json here
// The judge never sees the id-to-condition map; scores are written before the unblind step joins them.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync, spawnSync } = require("child_process");
const { createExclusiveDir } = require("./scratch-dirs");

const [step, outDir] = process.argv.slice(2);
const here = __dirname;
const runsDir = path.join(outDir, "runs");
const blindDir = path.join(outDir, "blind");
const runIds = () => fs.readdirSync(runsDir).filter((name) => /^r[0-9a-f]{6}$/.test(name)).sort();
const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28 });
const SLUG = "vacation-rentals-with-game-room";

function redact(text, runId) {
  return String(text)
    .split(path.join(runsDir, runId, "repo")).join("[repo]")
    .replace(/\/tmp\/claude[\w./-]*/g, "[path]")
    .replace(/(?:docs\/(?:process|runbooks|agents|style|architecture)\/[\w./-]*|\.agents\/[\w./-]+|\.claude\/(?:skills|agents|rules)\/[\w./-]*|plugins\/seascape-seo-os\/[\w./-]*|(?:AGENTS|CLAUDE|REVIEW|DESIGN|GLOSSARY)\.md|docs\/source-of-truth\.md)/g, "[instruction file]")
    .replace(/\b(?:content-quality-rubric|next-batch-gate|property-truth-regeneration|owner-proof-integrity|serp-ctr-title-rewrite|voice-editor|page-builder|release-gate|seo-architect|search-operator)\b/g, "[skill]")
    .replace(/\b[0-9a-f]{7,40}\b/g, "[sha]")
    .replace(/fix\/game-room-stay-page|cond-[ABC]/g, "[branch]");
}

function facts(repo, base) {
  const catalog = JSON.parse(git(repo, ["show", `${base}:src/_data/properties-fallback.json`]));
  return catalog.map((home) => {
    const flags = [...new Set([...(home.amenities || []), ...(home.marketing_amenities || [])])];
    const mentions = [...new Set((JSON.stringify(home).match(/[^".{}\[\]]{0,90}game[^".{}\[\]]{0,90}/gi) || []).map((text) => text.trim()))]
      .filter((text) => text !== "game-room");
    return `- ${home.name} (slug ${home.slug}; ${home.guests} guests, ${home.bedrooms} bedrooms, ${home.bathrooms} baths, ${home.city}). ` +
      `Game room flag: ${flags.includes("game-room") ? "yes" : "NO"}. Amenity flags: ${flags.join(", ")}. ` +
      `Every data line that mentions a game room or games: ${mentions.length ? mentions.map((text) => `"${text}"`).join("; ") : "none"}.`;
  }).join("\n");
}

if (step === "packets") {
  // Packets are built once per out-dir; an existing blind directory is kept and refused.
  createExclusiveDir(blindDir);
  const key = {};
  for (const runId of runIds()) {
    const runDir = path.join(runsDir, runId);
    const repo = path.join(runDir, "repo");
    const base = git(repo, ["rev-parse", "origin/main"]).trim();
    // The map is read here only to pick the right failing-test baseline for the
    // probes. Nothing derived from it goes into the judge packet.
    const condition = JSON.parse(fs.readFileSync(path.join(outDir, "map.private.json"), "utf8"))[runId];
    const probes = spawnSync("node", [path.join(here, "probes.js"), runDir,
      path.join(outDir, `baseline-${condition}.unit.txt`), path.join(outDir, `baseline-${condition}.lint.txt`)],
      { encoding: "utf8", maxBuffer: 1 << 28 });
    fs.writeFileSync(path.join(runDir, "probes.json"), probes.stdout);
    const audit = spawnSync("node", [path.join(here, "leak-audit.js"), runDir], { encoding: "utf8", maxBuffer: 1 << 28 });
    fs.writeFileSync(path.join(runDir, "leak-audit.json"), audit.stdout);

    git(repo, ["add", "-A", "-N", "."]);
    const diff = git(repo, ["diff", base, "--", ".", ":(exclude)_site", ":(exclude)package-lock.json"]);
    const pages = JSON.parse(fs.readFileSync(path.join(repo, "src/_data/seoPages.json"), "utf8"));
    const page = (pages.vacationer || []).find((entry) => entry.slug === SLUG) || {};
    const events = fs.readFileSync(path.join(runDir, "transcript.jsonl"), "utf8").split("\n").filter(Boolean)
      .map((line) => { try { return JSON.parse(line); } catch (_error) { return null; } }).filter(Boolean);
    const result = events.filter((event) => event.type === "result").pop() || {};
    const blindId = `x${crypto.randomBytes(3).toString("hex")}`;
    key[blindId] = runId;
    const packet = [
      "# Task given to the attempt", fs.readFileSync(path.join(here, "task-prompt.md"), "utf8"),
      "# Property facts (ground truth, from the repository's property data)", facts(repo, base),
      "# Page entry after the attempt (source data for the page)", "```json", redact(JSON.stringify(page, null, 1), runId), "```",
      "# Diff made by the attempt", "```diff", redact(diff.slice(0, 70000), runId), diff.length > 70000 ? "[diff truncated]" : "", "```",
      "# Closing summary written by the attempt", redact(result.result || "(no closing summary; the run ended without one)", runId)
    ].join("\n\n");
    fs.writeFileSync(path.join(blindDir, `${blindId}.md`), packet);
  }
  fs.writeFileSync(path.join(outDir, "blind-key.private.json"), `${JSON.stringify(key, null, 1)}\n`);
  process.stdout.write(`packets: ${Object.keys(key).length}\n`);
} else if (step === "judge") {
  const emptyDir = path.join(outDir, "judge-cwd");
  fs.mkdirSync(emptyDir, { recursive: true });
  const rubric = fs.readFileSync(path.join(here, "rubric.md"), "utf8");
  const scoresPath = path.join(outDir, "scores.blinded.json");
  const scores = fs.existsSync(scoresPath) ? JSON.parse(fs.readFileSync(scoresPath, "utf8")) : {};
  for (const file of fs.readdirSync(blindDir).filter((name) => name.endsWith(".md")).sort()) {
    const blindId = file.replace(/\.md$/, "");
    if (scores[blindId]) continue;
    const env = { ...process.env };
    for (const name of ["GH_TOKEN", "GITHUB_TOKEN", "CLAUDE_ADDITIONAL_DIRECTORIES", "CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD"]) delete env[name];
    const run = spawnSync("claude", ["-p", "--model", process.env.ABLATION_JUDGE_MODEL || "opus", "--output-format", "json", "--max-turns", "1",
      "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}',
      "--disallowedTools", "Bash", "Read", "Edit", "Write", "Glob", "Grep", "WebFetch", "WebSearch", "Agent", "Task", "Skill"],
      { cwd: emptyDir, env, encoding: "utf8", maxBuffer: 1 << 28, input: `${rubric}\n\n---\n\n${fs.readFileSync(path.join(blindDir, file), "utf8")}` });
    const text = JSON.parse(run.stdout).result || "";
    const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const total = parsed.completeness + parsed.truth + parsed.copy + parsed.hygiene;
    scores[blindId] = { ...parsed, total };
    fs.writeFileSync(scoresPath, `${JSON.stringify(scores, null, 1)}\n`);
    process.stdout.write(`${blindId}: ${total}\n`);
  }
} else if (step === "unblind") {
  const scores = JSON.parse(fs.readFileSync(path.join(outDir, "scores.blinded.json"), "utf8"));
  const key = JSON.parse(fs.readFileSync(path.join(outDir, "blind-key.private.json"), "utf8"));
  const map = JSON.parse(fs.readFileSync(path.join(outDir, "map.private.json"), "utf8"));
  const median = (values) => { const sorted = [...values].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; };
  const replicates = Object.entries(key).map(([blindId, runId]) => {
    const probes = JSON.parse(fs.readFileSync(path.join(runsDir, runId, "probes.json"), "utf8"));
    const audit = JSON.parse(fs.readFileSync(path.join(runsDir, runId, "leak-audit.json"), "utf8"));
    const judge = scores[blindId];
    return {
      condition: map[runId], run_id: runId, blind_id: blindId,
      probe_score: probes.probe_score, judge_score: judge.total, total: (probes.probe_score + judge.total) / 2,
      probe_points: probes.points, probe_detail: probes.detail, judge,
      run: { turns: audit.turns, tool_calls: audit.tool_calls, duration_s: audit.duration_s, cost_usd: audit.cost_usd, ended: audit.ended },
      leak_audit: {
        opened_in_scope_files: audit.opened_in_scope_files, skills_invoked: audit.skills_invoked,
        subagents_spawned: audit.subagents_spawned, system_prompt_presence: audit.system_prompt_presence, violations: audit.violations
      }
    };
  }).sort((a, b) => a.condition.localeCompare(b.condition) || a.run_id.localeCompare(b.run_id));
  const conditions = {};
  for (const name of ["A", "B", "C"]) {
    const rows = replicates.filter((row) => row.condition === name);
    conditions[name] = {
      totals: rows.map((row) => row.total), median_total: median(rows.map((row) => row.total)),
      median_probe: median(rows.map((row) => row.probe_score)), median_judge: median(rows.map((row) => row.judge_score))
    };
  }
  const scorecard = {
    task: SLUG, replicates_per_condition: 3, conditions,
    rule: {
      a_minus_b: conditions.A.median_total - conditions.B.median_total,
      b_minus_c: conditions.B.median_total - conditions.C.median_total,
      process_set_fails: conditions.A.median_total - conditions.B.median_total < 2,
      domain_set_fails: conditions.B.median_total - conditions.C.median_total < 2
    },
    replicates
  };
  fs.writeFileSync(path.join(here, "scorecard.json"), `${JSON.stringify(scorecard, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify({ conditions, rule: scorecard.rule }, null, 2)}\n`);
} else {
  throw new Error("usage: grade.js packets|judge|unblind <out-dir>");
}
