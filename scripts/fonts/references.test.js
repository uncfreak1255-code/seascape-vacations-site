"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { fontReferences } = require("./references");

const root = path.resolve(__dirname, "..", "..");
const legacyGuides = [
  "src/guides/bradenton-vs-sarasota-for-families/index.html",
  "src/guides/bradenton-vs-sarasota-restaurants/index.html",
  "src/guides/bradenton-vs-sarasota-retirement/index.html"
];

test("legacy guide Google Fonts hrefs stay valid so the local Playfair map still applies", () => {
  for (const rel of legacyGuides) {
    const file = path.join(root, rel);
    const raw = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(raw, /family="Plus Jakarta Sans"/, `${rel}: broken href quotes`);
    assert.match(
      raw,
      /https:\/\/fonts\.googleapis\.com\/css2\?family=Inter:wght@400;500;600;700&family=Playfair\+Display:wght@600;700&display=swap/,
      `${rel}: expected Inter+Playfair URL key for local transform`
    );
    const out = fontReferences(raw, "/_site/out.html");
    assert.match(out, /\/css\/fonts\/ccbff380d132\.css/, `${rel}: transform must inject local Playfair stylesheet`);
    assert.doesNotMatch(out, /fonts\.googleapis\.com\/css2/, `${rel}: google css2 href should be rewritten`);
  }
});
