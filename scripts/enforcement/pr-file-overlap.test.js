"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const {
  COMMENT_MARKER,
  findOverlaps,
  formatComment,
  isEligible,
  isLockfile,
} = require("./pr-file-overlap");

const projectRoot = path.resolve(__dirname, "..", "..");

// Recorded from live GitHub file lists on 2026-12-24. Paths only.
const PR_1333_FILES = [
  ".github/workflows/playwright-visual.yml",
  "docs/process/checks-and-runners.md",
  "scripts/enforcement/visual-job-split.test.js",
  "scripts/enforcement/workflow-contract.test.js",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/blue-house.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/bradenton-pool-home.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/coastal-stay.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/dockside-dreams.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/relaxing-oasis.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/river-house.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/sarasota-luxe.png",
  "tests/visual/__screenshots__/desktop-chromium/visual.spec.js/the-oasis.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/blue-house.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/bradenton-pool-home.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/coastal-stay.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/dockside-dreams.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/relaxing-oasis.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/river-house.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/sarasota-luxe.png",
  "tests/visual/__screenshots__/mobile-chromium/visual.spec.js/the-oasis.png",
  "tests/visual/property-phone-booking.spec.js",
  "tests/visual/property-trip-picker.spec.js",
];

const PR_1340_FILES = [
  ".github/workflows/playwright-visual.yml",
  "AGENTS.md",
  "docs/process/checks-and-runners.md",
  "package.json",
  "scripts/enforcement/browser-scope.test.js",
  "scripts/enforcement/capture-visual-proof.js",
  "scripts/enforcement/capture-visual-proof.test.js",
  "scripts/enforcement/cross-repo-contract-locks.test.js",
  "scripts/enforcement/verify-ci.js",
  "scripts/enforcement/verify-ci.test.js",
  "scripts/enforcement/workflow-contract.test.js",
];

function pr(number, files, extras = {}) {
  return {
    number,
    title: extras.title || `PR ${number}`,
    html_url: extras.html_url || `https://github.com/example/repo/pull/${number}`,
    draft: extras.draft === true,
    state: extras.state || "open",
    user: { login: extras.login || "agent" },
    files,
  };
}

test("the recorded #1333 and #1340 file lists overlap on the three shared paths", () => {
  const hits = findOverlaps(pr(1333, PR_1333_FILES), [pr(1340, PR_1340_FILES)]);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].number, 1340);
  assert.deepEqual(hits[0].files, [
    ".github/workflows/playwright-visual.yml",
    "docs/process/checks-and-runners.md",
    "scripts/enforcement/workflow-contract.test.js",
  ]);
});

test("unrelated open PRs stay quiet", () => {
  const hits = findOverlaps(
    pr(1, ["src/index.njk"]),
    [pr(2, ["docs/process/checks-and-runners.md"])]
  );
  assert.deepEqual(hits, []);
});

test("lockfile-only overlap is ignored", () => {
  assert.equal(isLockfile("package-lock.json"), true);
  const hits = findOverlaps(
    pr(1, ["package-lock.json", "src/index.njk"]),
    [pr(2, ["package-lock.json", "src/properties/index.njk"])]
  );
  assert.deepEqual(hits, []);
});

test("a shared package.json still warns even when the lockfile also overlaps", () => {
  const hits = findOverlaps(
    pr(1, ["package.json", "package-lock.json"]),
    [pr(2, ["package.json", "package-lock.json"])]
  );
  assert.equal(hits.length, 1);
  assert.deepEqual(hits[0].files, ["package.json"]);
});

test("draft and Dependabot PRs are skipped as subjects and as overlap sources", () => {
  assert.equal(isEligible(pr(1, ["AGENTS.md"], { draft: true })), false);
  assert.equal(isEligible(pr(2, ["AGENTS.md"], { login: "dependabot[bot]" })), false);
  assert.deepEqual(
    findOverlaps(pr(1, ["AGENTS.md"], { draft: true }), [pr(2, ["AGENTS.md"])]),
    []
  );
  assert.deepEqual(
    findOverlaps(pr(1, ["AGENTS.md"]), [pr(2, ["AGENTS.md"], { login: "dependabot[bot]" })]),
    []
  );
});

test("rename source paths count as overlap", () => {
  const hits = findOverlaps(
    pr(1, [{ filename: "docs/new.md", previous_filename: "docs/old.md" }]),
    [pr(2, ["docs/old.md"])]
  );
  assert.deepEqual(hits[0].files, ["docs/old.md"]);
});

test("the sticky comment names the other PR and files and stays warning-only", () => {
  const body = formatComment(1333, [{
    number: 1340,
    title: "ci(visual): speed checkout",
    html_url: "https://github.com/example/repo/pull/1340",
    files: [".github/workflows/playwright-visual.yml"],
  }]);
  assert.match(body, new RegExp(COMMENT_MARKER));
  assert.match(body, /does not block merge/);
  assert.match(body, /#1340/);
  assert.match(body, /playwright-visual\.yml/);
});

test("the CLI reports the recorded collision and stays quiet with no overlap", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pr-file-overlap-"));
  const hitFixture = path.join(dir, "hit.json");
  const quietFixture = path.join(dir, "quiet.json");
  fs.writeFileSync(hitFixture, JSON.stringify({
    subject: pr(1333, PR_1333_FILES),
    others: [pr(1340, PR_1340_FILES)],
  }));
  fs.writeFileSync(quietFixture, JSON.stringify({
    subject: pr(1, ["src/index.njk"]),
    others: [pr(2, ["README.md"])],
  }));

  const hit = spawnSync(process.execPath, [
    path.join(__dirname, "pr-file-overlap.js"),
    "--fixture",
    hitFixture,
  ], { encoding: "utf8" });
  const quiet = spawnSync(process.execPath, [
    path.join(__dirname, "pr-file-overlap.js"),
    "--fixture",
    quietFixture,
  ], { encoding: "utf8" });
  fs.rmSync(dir, { recursive: true, force: true });

  assert.equal(hit.status, 0);
  assert.match(hit.stdout, /#1340/);
  assert.match(hit.stdout, /playwright-visual\.yml/);
  assert.match(hit.stdout, /::warning title=Open PR file overlap::/);
  assert.equal(quiet.status, 0);
  assert.match(quiet.stdout, /No overlapping open pull requests/);
  assert.doesNotMatch(quiet.stdout, /::warning/);
});

test("a live read with no token still exits 0", () => {
  const result = spawnSync(process.execPath, [
    path.join(__dirname, "pr-file-overlap.js"),
  ], {
    encoding: "utf8",
    env: { ...process.env, GITHUB_TOKEN: "", GH_TOKEN: "", GITHUB_REPOSITORY: "", PR_NUMBER: "1" },
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Overlap coverage is unknown/);
});

test("the overlap workflow is informational, hosted, and never a required-style failure", () => {
  const workflow = fs.readFileSync(
    path.join(projectRoot, ".github", "workflows", "pr-file-overlap.yml"),
    "utf8"
  );
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /runs-on:\s*ubuntu-latest/);
  assert.match(workflow, /continue-on-error:\s*true/);
  assert.match(workflow, /pull-requests:\s*write/);
  assert.match(workflow, /contents:\s*read/);
  assert.doesNotMatch(workflow, /pull_request_target:/);
  assert.doesNotMatch(workflow, /self-hosted|openai|anthropic|codex review/i);
  assert.match(workflow, /timeout-minutes:\s*[12]\b/);
});
