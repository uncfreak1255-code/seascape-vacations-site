"use strict";

const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  ALWAYS_SCANNED_PUBLIC_COPY_PATH_PATTERNS,
  PUBLIC_CONTENT_PATTERNS
} = require("./content-voice-paths");

const projectRoot = path.resolve(__dirname, "..", "..");

const OMITTED_PUBLIC_PAGES = [
  "src/about-us/index.njk",
  "src/guest-support/index.njk",
  "src/services/concierge-services/index.njk",
  "src/404.njk"
];

function matchesAny(relativePath, patterns) {
  return patterns.some((pattern) => pattern.test(relativePath));
}

test("content lint treats About, guest support, concierge and 404 as public copy", () => {
  for (const relativePath of OMITTED_PUBLIC_PAGES) {
    assert.equal(
      fs.existsSync(path.join(projectRoot, relativePath)),
      true,
      `${relativePath} must exist so the path gate cannot pass on a missing page`
    );
    assert.equal(
      matchesAny(relativePath, PUBLIC_CONTENT_PATTERNS),
      true,
      `${relativePath} must count as public content so a copy edit needs a brief and runs lintPublicContent`
    );
    assert.equal(
      matchesAny(relativePath, ALWAYS_SCANNED_PUBLIC_COPY_PATH_PATTERNS),
      true,
      `${relativePath} must stay in the always-on public copy scan`
    );
  }
});

test("About copy no longer uses the banned word cleaner", () => {
  const about = fs.readFileSync(path.join(projectRoot, "src/about-us/index.njk"), "utf8");
  assert.equal(about.length > 0, true, "About source must not be empty");
  assert.equal(
    /\bcleaner\b/i.test(about),
    false,
    "About still contains banned positioning shorthand \"cleaner\"; rewrite the sentence and keep About on the content-lint path list"
  );
});

test("empty public-path input fails the About coverage check", () => {
  assert.equal(matchesAny("src/about-us/index.njk", []), false);
  assert.equal(OMITTED_PUBLIC_PAGES.length > 0, true);
});
