"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const { readPageLedger, auditPages } = require("./page-ledger");

const root = path.resolve(__dirname, "../..");
const directory = path.join(root, ".agents/skills/verify-seascape-site/features");
const read = file => fs.readFileSync(path.join(directory, file), "utf8");
const targets = ["desktop-chromium", "mobile-chromium"];
const phoneOnly = "phone-sized visitors can open navigation and reach the owner review";
const key = (title, target) => `${target} / ${title}`;

function featureMap() {
  const index = [...read("README.md").matchAll(/\]\(([\w-]+\.md)\)/g)].map(match => match[1]);
  const files = fs.readdirSync(directory).filter(file => file.endsWith(".md") && file !== "README.md");
  assert.ok(files.length, "Empty feature map");
  assert.deepEqual(index.sort(), files.sort(), "Index each feature exactly once");
  const cases = new Map();
  for (const file of files) {
    const body = read(file);
    const sources = [...body.matchAll(/^- Source: `(src\/[^\x60]+)`$/gm)];
    const tests = [...body.matchAll(/^- Test: (.+)$/gm)];
    assert.ok(sources.length && tests.length, `${file} needs source and test entries`);
    for (const [, source] of sources) {
      assert.ok(fs.existsSync(path.join(root, source)), `${file} lost ${source}`);
    }
    for (const [, title] of tests) {
      assert.ok(!cases.has(title), `Duplicate journey: ${title}`);
      cases.set(title, file);
    }
  }
  return cases;
}

function checkCoverage(cases, pairs) {
  const expected = new Set([...cases.keys()].flatMap(title => targets.map(target => key(title, target))));
  for (const { title, target, disposition } of pairs) {
    assert.equal(disposition, "run", `Disabled journey: ${title}`);
    assert.ok(expected.delete(key(title, target)), `Unmapped or duplicate journey: ${key(title, target)}`);
  }
  assert.equal(expected.size, 0, `Missing from browser suite: ${[...expected].join(", ")}`);
}

function checkReport(pairs, run) {
  assert.equal(run.status, "passed");
  assert.equal(run.exitCode, 0);
  const pending = new Map(pairs.map(pair => [pair.id, pair]));
  for (const result of run.results) {
    const pair = pending.get(result.id);
    assert.ok(pair, `Unknown or repeated browser result: ${result.id}`);
    const label = key(pair.title, pair.target);
    assert.equal(result.targetId, pair.target, label);
    assert.deepEqual(result.titlePath, pair.titlePath, label);
    const skip = pair.title === phoneOnly && pair.target === "desktop-chromium";
    assert.equal(result.status, skip ? "skipped" : "passed", label);
    assert.equal(result.attempts.length, 1, label);
    assert.equal(result.attempts[0].cleanup, "complete", label);
    pending.delete(result.id);
  }
  assert.equal(pending.size, 0, `Missing results: ${[...pending.values()].map(p => key(p.title, p.target)).join(", ")}`);
}

const options = { cwd: root, env: { ...process.env, E2E_TELEMETRY_DISABLED: "1", SEASCAPE_DISABLE_PUBLIC_AVAILABILITY: "1" } };
function discover() {
  const runner = path.join(root, "node_modules/.bin/e2e");
  return JSON.parse(execFileSync(process.execPath, [runner, "list", "--reporter", "json"], options)).pairs;
}

function maintain() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const { pages } = readPageLedger();
  const { due, unpublished } = auditPages(pages, today);
  const linked = pages.filter(row => row.readbackFile && row.verdict !== "replaced").map(row => row.route);
  console.log("Validated local comparisons:", linked.join(" ") || "none");
  const external = due.filter(route => !linked.includes(route));
  if (external.length) console.log("Due without a linked local comparison:", external.length, "Check Analytics and each brief.");
  if (due.length) console.log("Verdicts due (" + due.length + "):", due.join(" "));
  if (unpublished.length) console.log("Check publication before measurement:", unpublished.join(" "));
  const cases = featureMap();
  const pairs = discover();
  checkCoverage(cases, pairs);
  const parent = path.join(root, "artifacts");
  fs.mkdirSync(parent, { recursive: true });
  const dir = fs.mkdtempSync(path.join(parent, "features-"));
  console.log("Evidence:", dir);
  execFileSync("npm", ["run", "test:e2e", "--", "--no-cache", "--output", dir], { ...options, stdio: "inherit" });
  const { run } = JSON.parse(fs.readFileSync(path.join(dir, "report.json"), "utf8"));
  checkReport(pairs, run);
  for (const feature of new Set(cases.values())) {
    const titles = [...cases].filter(([, file]) => file === feature).map(([title]) => title);
    const results = run.results.filter(result => titles.includes(result.titlePath[0]));
    console.log(feature, results.filter(result => result.status === "passed").length, "passed,", results.filter(result => result.status === "skipped").length, "skipped");
  }
}

if (require.main === module) maintain();
module.exports = { featureMap, checkCoverage, checkReport, discover };
