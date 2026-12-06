const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  findDeploySensitivePaths,
  findForbiddenPublicRuntimePaths,
  parsePushRefs,
  isProtectedPush,
  findForbiddenSourcePaths,
  findMarkerMatches,
  findPlaceholderAnalyticsPaths,
  findTemplateLeakMarkers,
  findStandaloneShellMarkers
} = require("./lib");

test("parsePushRefs converts pre-push stdin lines into structured refs", () => {
  const refs = parsePushRefs(
    "refs/heads/codex/site-recovery abc123 refs/heads/main def456\n"
  );

  assert.deepEqual(refs, [
    {
      localRef: "refs/heads/codex/site-recovery",
      localSha: "abc123",
      remoteRef: "refs/heads/main",
      remoteSha: "def456"
    }
  ]);
});

test("isProtectedPush returns true when any push targets main", () => {
  assert.equal(
    isProtectedPush([
      {
        localRef: "refs/heads/codex/site-recovery",
        localSha: "abc123",
        remoteRef: "refs/heads/main",
        remoteSha: "def456"
      }
    ]),
    true
  );

  assert.equal(
    isProtectedPush([
      {
        localRef: "refs/heads/codex/site-recovery",
        localSha: "abc123",
        remoteRef: "refs/heads/codex/site-recovery",
        remoteSha: "0000000000000000000000000000000000000000"
      }
    ]),
    false
  );
});

test("findForbiddenSourcePaths flags legacy source-of-truth violations only", () => {
  const violations = findForbiddenSourcePaths([
    "DEPLOY THIS FOLDER TO NETLIFY/index.html",
    "index.html",
    "stays/example/index.html",
    "property-management/example/index.html",
    "src/index.njk",
    "src/stays/stays.njk",
    "docs/process/before-merge-checklist.md"
  ]);

  assert.deepEqual(violations, [
    "DEPLOY THIS FOLDER TO NETLIFY/index.html",
    "index.html",
    "stays/example/index.html",
    "property-management/example/index.html"
  ]);
});

test("findForbiddenSourcePaths flags generated _site output", () => {
  assert.deepEqual(
    findForbiddenSourcePaths(["_site/index.html", "src/_site-notes.njk", "docs/_site/readme.md"]),
    ["_site/index.html"]
  );
});

test("generated _site output is ignored by git and never tracked", () => {
  const tracked = spawnSync("git", ["ls-files", "--", "_site"], { encoding: "utf8" });
  assert.equal(tracked.status, 0);
  assert.equal(tracked.stdout.trim(), "", "_site/ is build output; edit src/ instead");
  const ignored = spawnSync("git", ["check-ignore", "-q", "_site/index.html"], { encoding: "utf8" });
  assert.equal(ignored.status, 0, ".gitignore must keep ignoring _site/");
});

test("findForbiddenSourcePaths empty input fails", () => {
  assert.throws(() => findForbiddenSourcePaths([]), /non-empty changed-files list/);
  assert.throws(() => findForbiddenSourcePaths(), /non-empty changed-files list/);
  assert.throws(() => findForbiddenSourcePaths(null), /non-empty changed-files list/);
});

test("leftover HTML magnets are not tracked beside src/", () => {
  const listed = spawnSync(
    "git",
    ["ls-files", "--", "index.html", "stays", "property-management"],
    { encoding: "utf8" }
  );
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(listed.stdout.trim(), "");
});

test("findDeploySensitivePaths catches source and build-critical files only", () => {
  const violations = findDeploySensitivePaths([
    "src/guides/bradenton-area-guide/index.html",
    "src/_redirects",
    "netlify.toml",
    "eleventy.config.js",
    "package.json",
    "package-lock.json",
    "scripts/enforcement/pre-push.js",
    "docs/process/before-merge-checklist.md",
    "rank-tracker-latest.md"
  ]);

  assert.deepEqual(violations, [
    "src/guides/bradenton-area-guide/index.html",
    "src/_redirects",
    "netlify.toml",
    "eleventy.config.js",
    "package.json",
    "package-lock.json",
    "scripts/enforcement/pre-push.js"
  ]);
});

test("findPlaceholderAnalyticsPaths finds GA placeholder ids in source files", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-analytics-"));
  const cleanFile = path.join(tempRoot, "clean.html");
  const brokenFile = path.join(tempRoot, "broken.html");

  fs.writeFileSync(cleanFile, "<script>gtag('config', 'G-3VDV66S3DK');</script>");
  fs.writeFileSync(brokenFile, "<script>gtag('config', 'G-XXXXXXXXXX');</script>");

  const matches = findPlaceholderAnalyticsPaths(tempRoot);

  assert.deepEqual(matches, [brokenFile]);
});

test("findForbiddenPublicRuntimePaths flags live PMS calls and remote placeholder imagery", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-runtime-"));
  const cleanFile = path.join(tempRoot, "clean.html");
  const pmsFile = path.join(tempRoot, "pms.html");
  const placeholderFile = path.join(tempRoot, "placeholder.html");

  fs.writeFileSync(cleanFile, '<img src="/images/bradenton-og.jpg">');
  fs.writeFileSync(pmsFile, '<script>fetch("/.netlify/functions/get-properties")</script>');
  fs.writeFileSync(placeholderFile, '<img src="https://images.unsplash.com/photo-123">');

  const matches = findForbiddenPublicRuntimePaths(tempRoot).sort();

  assert.deepEqual(matches, [placeholderFile, pmsFile].sort());
});

test("findStandaloneShellMarkers flags legacy SPA shell markers in standalone HTML", () => {
  const html = `
    <div id="page-home" class="page"></div>
    <button onclick="showPage('properties')">Properties</button>
  `;

  assert.deepEqual(findStandaloneShellMarkers(html), ['id="page-home"', "showPage("]);
});

test("findTemplateLeakMarkers flags raw template syntax in generated HTML", () => {
  const html = `
    <section>{{ properties | length }}</section>
    {% for property in properties %}
  `;

  assert.deepEqual(findTemplateLeakMarkers(html), ["{{", "{%"]);
});

test("findMarkerMatches returns only the disallowed markers present in content", () => {
  const html = `
    <span>✍️ By Seascape Vacations</span>
    <a href="/stays/img-academy-vacation-rentals-bradenton/">IMG rentals</a>
  `;

  assert.deepEqual(
    findMarkerMatches(html, ["✍️", "/stays/img-academy-vacation-rentals-bradenton/", "📞"]),
    ["✍️", "/stays/img-academy-vacation-rentals-bradenton/"]
  );
});
