const test = require("node:test");
const assert = require("node:assert/strict");
const { findSearchDecisionFiles } = require("./search-brief-gate");

test("redirect fragments appended at build are search decisions like src/_redirects", () => {
  assert.deepEqual(
    findSearchDecisionFiles([
      "scripts/redirects/retired-guides",
      "scripts/redirects/nested/file",
      "scripts/enforcement/example.js"
    ]),
    ["scripts/redirects/retired-guides"]
  );
});
