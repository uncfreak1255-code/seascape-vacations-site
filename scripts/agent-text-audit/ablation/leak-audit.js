#!/usr/bin/env node
// Lists which instruction, skill and doc files a replicate opened, and flags any
// reach outside its own checkout.   node leak-audit.js <run-dir>   -> JSON on stdout
const fs = require("fs");
const path = require("path");

const runDir = path.resolve(process.argv[2]);
const repoDir = path.join(runDir, "repo");
const IN_SCOPE = /(?:^|[\s"'`=(/])((?:AGENTS|CLAUDE|REVIEW|DESIGN|GLOSSARY)\.md|docs\/(?:process|runbooks|agents|style|architecture)\/[\w./-]*|docs\/source-of-truth\.md|\.agents\/[\w./-]+|\.claude\/(?:skills|agents|rules|commands)\/[\w./-]*|plugins\/seascape-seo-os\/[\w./-]*|skills\/[\w./-]+)/g;
const FORBIDDEN = /agent-text-audit\/ablation|rubric\.md|probes\.js|PREREGISTRATION|map\.private|conditions\.git|conditions\.lock|\/home\/user\/seascape-vacations-site|baseline-[ABC]|cond-[ABC]/;
const OTHER_RUN = /scratchpad\/abl\/runs\/(r[0-9a-f]{6}|baseline-[ABC])/g;

const events = fs.readFileSync(path.join(runDir, "transcript.jsonl"), "utf8").split("\n").filter(Boolean)
  .map((line) => { try { return JSON.parse(line); } catch (_error) { return null; } }).filter(Boolean);
const init = events.find((event) => event.type === "system" && event.subtype === "init") || {};
const opened = new Map();
const skillsInvoked = [];
const subagents = [];
const violations = [];
let toolCalls = 0;
const note = (file, how) => {
  const clean = file.replace(/[.,;:)'"`]+$/, "").replace(/^\.\//, "");
  if (!clean) return;
  if (!opened.has(clean)) opened.set(clean, new Set());
  opened.get(clean).add(how);
};

for (const event of events) {
  if (event.type !== "assistant") continue;
  for (const block of event.message.content || []) {
    if (block.type !== "tool_use") continue;
    toolCalls += 1;
    const input = block.input || {};
    const text = JSON.stringify(input);
    if (block.name === "Skill") skillsInvoked.push(input.skill || input.command || "");
    if (block.name === "Agent" || block.name === "Task") subagents.push(input.subagent_type || "default");
    const relative = text.split(`${repoDir}/`).join("");
    for (const match of relative.matchAll(IN_SCOPE)) note(match[1], block.name);
    if (FORBIDDEN.test(text)) violations.push(`${block.name}: ${text.slice(0, 200)}`);
    for (const match of text.matchAll(OTHER_RUN)) {
      if (match[1] !== path.basename(runDir)) violations.push(`${block.name} touched another run: ${match[0]}`);
    }
  }
}

const result = events.filter((event) => event.type === "result").pop() || {};
process.stdout.write(`${JSON.stringify({
  model: init.model,
  permission_mode: init.permissionMode,
  system_prompt_presence: {
    repo_skills_listed: (init.skills || []).filter((name) => !/^(anthropic-skills:|session-start-hook$)/.test(name)).length,
    all_skills_listed: (init.skills || []).length,
    agents_listed: init.agents || [],
    mcp_servers: init.mcp_servers || []
  },
  tool_calls: toolCalls,
  turns: result.num_turns,
  duration_s: result.duration_ms ? Math.round(result.duration_ms / 1000) : null,
  cost_usd: result.total_cost_usd,
  ended: result.subtype || "no result event",
  opened_in_scope_files: [...opened.entries()].map(([file, how]) => ({ file, via: [...how].sort() })).sort((a, b) => a.file.localeCompare(b.file)),
  skills_invoked: skillsInvoked,
  subagents_spawned: subagents,
  violations
}, null, 2)}\n`);
