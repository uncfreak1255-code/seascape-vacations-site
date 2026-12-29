"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "budget-with-page-timing.sh");

// Fake npx and node record when each check starts and ends, and exit with the
// status the test asks for. The timestamps show whether the two checks overlapped.
function run({ event = "pull_request", browser = "success", lhExit = 0, pageExit = 0 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "budget-pages-"));
  const bin = path.join(dir, "bin");
  fs.mkdirSync(bin);
  const log = path.join(dir, "log.txt");
  const fake = (name, exit) => fs.writeFileSync(path.join(bin, name), [
    "#!/usr/bin/env bash",
    "echo \"" + name + " start $(date +%s%N)\" >> \"$LOG\"",
    "sleep 1",
    "echo \"" + name + " end $(date +%s%N)\" >> \"$LOG\"",
    name === "node" ? "echo '{\"rows\":[]}'" : "true",
    "exit " + exit,
    "",
  ].join("\n"), { mode: 0o755 });
  fake("npx", lhExit);
  fake("node", pageExit);
  const result = spawnSync("bash", [script], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, PATH: bin + ":" + process.env.PATH, LOG: log, GITHUB_EVENT_NAME: event, PAGE_BROWSER_OUTCOME: browser },
  });
  const lines = fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n") : [];
  const at = (label) => {
    const line = lines.find((l) => l.startsWith(label));
    return line ? Number(line.split(" ")[2]) : null;
  };
  const out = {
    status: result.status,
    lines,
    pageJson: fs.existsSync(path.join(dir, "page-loads.json")),
    lh: [at("npx start"), at("npx end")],
    page: [at("node start"), at("node end")],
  };
  fs.rmSync(dir, { recursive: true, force: true });
  return out;
}

test("pull requests run the built-page check beside Lighthouse and keep page-loads.json", () => {
  const r = run();
  assert.equal(r.status, 0);
  assert.equal(r.pageJson, true);
  assert.ok(r.page[0] < r.lh[1] && r.lh[0] < r.page[1], "checks did not overlap: " + r.lines.join("; "));
});

test("a failed built-page check still fails the step", () => {
  assert.equal(run({ pageExit: 1 }).status, 1);
});

test("a failed Lighthouse budget still fails the step", () => {
  assert.equal(run({ lhExit: 1 }).status, 1);
});

test("the daily schedule leaves the live page check to its own step", () => {
  const r = run({ event: "schedule" });
  assert.equal(r.status, 0);
  assert.equal(r.page[0], null);
  assert.equal(r.pageJson, false);
});

test("a failed Chromium install skips the built-page check but still runs Lighthouse", () => {
  const r = run({ browser: "failure" });
  assert.equal(r.status, 0);
  assert.equal(r.page[0], null);
  assert.ok(r.lh[0] !== null);
});
