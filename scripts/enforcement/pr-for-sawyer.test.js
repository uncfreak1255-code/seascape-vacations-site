"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { inspectBody } = require("./pr-for-sawyer");

const projectRoot = path.resolve(__dirname, "..", "..");
const script = path.join(__dirname, "pr-for-sawyer.js");

const GOOD = [
  "**For Sawyer**",
  "- What: Holds now use drafts, and every PR starts with this summary.",
  "- Risk: low",
  "- You: merge on green",
  "",
  "## Why",
  "Sawyer asked for a readable PR.",
].join("\n");

test("a body that starts with For Sawyer stays quiet", () => {
  assert.deepEqual(inspectBody(GOOD), { ok: true, reason: "For Sawyer block is present" });
});

test("a missing, empty, or incomplete block warns", () => {
  assert.equal(inspectBody("").ok, false);
  assert.equal(inspectBody("## Why\nNo summary.").ok, false);
  assert.equal(inspectBody("**For Sawyer**\n- What: only this line").ok, false);
  assert.match(inspectBody("## Why\nNo summary.").reason, /does not start/);
});

test("leading HTML comments still count as the start of the body", () => {
  const wrapped = `<!-- CURSOR_AGENT_PR_BODY_BEGIN -->\n${GOOD}`;
  assert.equal(inspectBody(wrapped).ok, true);
});

test("the CLI warns on a bad body and stays quiet on a good one, and always exits 0", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pr-for-sawyer-"));
  const badEvent = path.join(dir, "bad.json");
  const goodEvent = path.join(dir, "good.json");
  fs.writeFileSync(badEvent, JSON.stringify({ pull_request: { body: "## Why\nMissing." } }));
  fs.writeFileSync(goodEvent, JSON.stringify({ pull_request: { body: GOOD } }));

  const badEnv = { ...process.env, GITHUB_EVENT_PATH: badEvent };
  const goodEnv = { ...process.env, GITHUB_EVENT_PATH: goodEvent };
  delete badEnv.PR_BODY;
  delete goodEnv.PR_BODY;
  const bad = spawnSync(process.execPath, [script], { encoding: "utf8", env: badEnv });
  const good = spawnSync(process.execPath, [script], { encoding: "utf8", env: goodEnv });
  const empty = spawnSync(process.execPath, [script], {
    encoding: "utf8",
    env: { ...process.env, GITHUB_EVENT_PATH: "", PR_BODY: "" },
  });

  assert.equal(bad.status, 0);
  assert.match(bad.stdout, /::warning title=For Sawyer::/);
  assert.equal(good.status, 0);
  assert.match(good.stdout, /For Sawyer block is present/);
  assert.doesNotMatch(good.stdout, /::warning/);
  assert.equal(empty.status, 0);
  assert.match(empty.stdout, /::warning title=For Sawyer::/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the For Sawyer workflow is informational, hosted, and never a required-style failure", () => {
  const workflow = fs.readFileSync(
    path.join(projectRoot, ".github", "workflows", "pr-for-sawyer.yml"),
    "utf8"
  );
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /runs-on:\s*ubuntu-latest/);
  assert.match(workflow, /continue-on-error:\s*true/);
  assert.match(workflow, /timeout-minutes:\s*[12]\b/);
  assert.doesNotMatch(workflow, /npm ci|openai|anthropic|codex review/i);
});

test("sawyer-hold always passes quickly and no longer reads hold labels", () => {
  const workflow = fs.readFileSync(
    path.join(projectRoot, ".github", "workflows", "sawyer-hold.yml"),
    "utf8"
  );
  assert.match(workflow, /name:\s*sawyer-hold/);
  assert.match(workflow, /holds now use drafts/);
  assert.doesNotMatch(workflow, /hold_re|needs-sawyer|do-not-merge|gh api/);
  assert.match(workflow, /timeout-minutes:\s*[12]\b/);
});

test("the PR template starts with the For Sawyer block", () => {
  const template = fs.readFileSync(
    path.join(projectRoot, ".github", "pull_request_template.md"),
    "utf8"
  );
  assert.equal(inspectBody(template).ok, true);
});
