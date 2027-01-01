// Agents copy what active guidance calls current. These files steer design work,
// so none may name a retired design system, palette or workflow as current.
// Dated history (docs/reports, docs/research, docs/design experiments, and the
// dated receipts in skill-policy.md) is out of scope on purpose.
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..", "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

function list(dir, match) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...list(rel, match));
    else if (match.test(entry.name)) out.push(rel);
  }
  return out;
}

const ACTIVE_GUIDANCE = [
  "AGENTS.md",
  "CLAUDE.md",
  "REVIEW.md",
  "brand/README.md",
  ".claude/skills/README.md",
  "docs/portfolio/golden-routes.md",
  ...list("docs/agents", /\.md$/),
  ...list("docs/process", /\.md$/),
  ...list(".agents/skills", /\.md$/),
  ...list(".claude/agents", /\.md$/),
  ...list("plugins/seascape-seo-os/skills", /\.md$/),
  ...list("plugins/seascape-seo-os/agents", /\.md$/),
].filter((rel) => fs.existsSync(path.join(root, rel)));

// Retired 2026-12-13 for Emil Kowalski's vendored design flow.
const RETIRED_WORKFLOW = /seascape-design-(?:specialist|critic)|design:lane|codex-seascape-design|seascape-design-studio/;
// Replaced by DESIGN.md v4 on 2026-12-03.
const RETIRED_SYSTEM = /\bWaterline\b|ink\/cream|\bcitron\b/i;
// skill-policy.md keeps dated receipts that name the retired skills as history.
const HISTORY_ALLOWED = new Set(["docs/process/skill-policy.md"]);

test("active design guidance names no retired workflow", () => {
  assert.ok(ACTIVE_GUIDANCE.length > 20, "the guidance list should cover the active docs");
  for (const rel of ACTIVE_GUIDANCE) {
    if (HISTORY_ALLOWED.has(rel)) continue;
    const hit = read(rel).match(RETIRED_WORKFLOW);
    assert.equal(hit, null, `${rel} still names ${hit && hit[0]}; the design flow is Emil's (docs/process/design-review-workflow.md)`);
  }
});

test("active design guidance calls no retired design system or palette current", () => {
  for (const rel of ACTIVE_GUIDANCE) {
    const hit = read(rel).match(RETIRED_SYSTEM);
    assert.equal(hit, null, `${rel} names ${hit && hit[0]}; DESIGN.md v4 system.colors is current`);
  }
});

test("the design rule and workflow route through Emil's flow and the v4 colors", () => {
  const rule = read("docs/agents/rules/design.md");
  const workflow = read("docs/process/design-review-workflow.md");
  for (const text of [rule, workflow]) {
    assert.match(text, /ask-emil/);
    assert.match(text, /prototype/);
    assert.match(text, /break-ui/);
    assert.match(text, /learn-taste/);
    assert.match(text, /design-review/);
    assert.match(text, /system\.colors/);
    assert.match(text, /npm run design:check/);
  }
  for (const skill of ["ask-emil", "prototype", "break-ui", "learn-taste", "improve-animations"]) {
    assert.ok(fs.existsSync(path.join(root, ".claude/skills", skill, "SKILL.md")), `${skill} must stay vendored`);
  }
});
