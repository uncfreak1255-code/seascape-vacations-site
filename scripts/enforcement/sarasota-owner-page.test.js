// The Sarasota owner page says "we", never a personal name (Sawyer, December 26, 2026).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = (file) => fs.readFileSync(path.resolve(__dirname, "../..", file), "utf8");
const NAMES = /\b(Sawyer|Patrick)\b/;

function pagesFor(slug, node, found = []) {
  if (Array.isArray(node)) node.forEach((item) => pagesFor(slug, item, found));
  else if (node && typeof node === "object") {
    if (node.landerPartial === slug) found.push(node);
    else Object.values(node).forEach((item) => pagesFor(slug, item, found));
  }
  return found;
}

test("the Sarasota owner page names no one, in its layout or its page data", () => {
  assert.doesNotMatch(read("src/_includes/partials/owner-sarasota-review.njk"), NAMES);
  const pages = pagesFor("owner-sarasota-review", JSON.parse(read("src/_data/seoPages.json")));
  assert.equal(pages.length, 1);
  assert.doesNotMatch(JSON.stringify(pages[0]), NAMES);
});
