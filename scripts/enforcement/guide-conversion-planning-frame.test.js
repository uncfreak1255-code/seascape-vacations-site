"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..", "..");

test("AMI vacation cost planning frame removes unsupported range bars and keeps its booking kit uncollided", () => {
  const read = (...parts) => fs.readFileSync(path.join(projectRoot, "src", ...parts), "utf8");
  const source = read("guides", "anna-maria-island-vacation-cost.html");
  const layout = read("_includes", "layouts", "guide-planning.njk");
  const css = read("css", "planning-guide.css");

  assert.doesNotMatch(source, /<i class="pg-bar-tail"/);
  assert.match(source, /Price your dates/);
  assert.doesNotMatch(source, /<i class="pg-tail"/);
  assert.match(css, /\.pg-bar i\.pg-bar-tail/);
  assert.doesNotMatch(css, /\.pg-bar i\.pg-tail/);

  const contentIndex = layout.indexOf("{{ content | safe }}");
  const kitIndex = layout.indexOf("{{ guideConversionKit(guideKit, guideLook) }}");
  const tailIndex = layout.indexOf('<div class="pg-tail">');
  const relatedIndex = layout.indexOf('<div class="related-guides">');

  assert.notEqual(contentIndex, -1);
  assert.equal(kitIndex > contentIndex, true, "kit after steps");
  assert.equal(kitIndex > tailIndex && tailIndex !== -1, true, "kit inside .pg-tail");
  assert.equal(kitIndex < relatedIndex, true, "kit before Keep Reading");
});
