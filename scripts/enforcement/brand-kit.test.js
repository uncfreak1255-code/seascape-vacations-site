"use strict";

// The brand kit in brand/ is generated from DESIGN.md and is what agents use for
// owner statements, email and documents. These tests keep it on the v4 palette,
// readable (WCAG AA) and in step with DESIGN.md.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { buildBrandTokens, expectedOutputs, drift } = require("../design/brand-tokens");
const { checkSource, loadDesign } = require("../design/design-check");

const root = path.resolve(__dirname, "..", "..");
const brand = path.join(root, "brand");
const designSource = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p) : [p];
  });
}

test("brand/ generated files match DESIGN.md", () => {
  assert.deepEqual(drift(expectedOutputs(designSource)), [],
    "run: node scripts/design/brand-tokens.js --write");
});

test("drift detection fails when a DESIGN.md color changes", () => {
  const changed = designSource.replace(/(\n\s+ink: )"#1B1B1B"/, '$1"#222222"');
  assert.notEqual(changed, designSource, "fixture edit did not apply");
  assert.ok(drift(expectedOutputs(changed)).includes("tokens.json"));
});

test("a leftover file in a generated folder counts as drift", () => {
  const tmp = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "brand-"));
  const outputs = expectedOutputs(designSource);
  for (const [rel, data] of Object.entries(outputs)) {
    fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
    fs.writeFileSync(path.join(tmp, rel), data);
  }
  assert.deepEqual(drift(outputs, tmp), []);
  fs.writeFileSync(path.join(tmp, "fonts", "old.woff2"), "x");
  assert.deepEqual(drift(outputs, tmp), ["fonts/old.woff2 (not generated; remove it)"]);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("links in a document do not recolor the button or the wordmark", () => {
  const css = fs.readFileSync(path.join(brand, "css", "document.css"), "utf8");
  assert.doesNotMatch(css, /\.sb-doc a\s*\{/, "a bare .sb-doc a rule outranks .sb-button");
  assert.match(css, /\.sb-doc \.sb-lede\s*\{/, ".sb-lede must outrank .sb-doc p");
});

test("a missing DESIGN.md color fails loudly with its name", () => {
  const broken = designSource.replace(/\n\s+surface: "#[0-9A-Fa-f]{6}"/, "");
  assert.throws(() => buildBrandTokens(broken), /system\.colors\.surface/);
});

test("every brand color is a DESIGN.md system.colors value", () => {
  const design = loadDesign();
  for (const [role, { value }] of Object.entries(buildBrandTokens(designSource).color)) {
    assert.ok(design.allowed.has(value.toLowerCase()), `${role} ${value} not in system.colors`);
  }
});

test("text color pairs meet WCAG AA (4.5:1)", () => {
  const c = Object.fromEntries(Object.entries(buildBrandTokens(designSource).color).map(([k, v]) => [k, v.value]));
  const pairs = [
    ["ink", "page"], ["ink", "panel"], ["muted", "page"], ["muted", "panel"],
    ["link", "page"], ["caution", "page"], ["on-ink", "ink"],
  ];
  for (const [fg, bg] of pairs) {
    const ratio = contrast(c[fg], c[bg]);
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
  }
});

test("every brand/ text file passes design:check (v4 colors, no tracked eyebrows)", () => {
  const design = loadDesign();
  const files = listFiles(brand).filter((f) => /\.(html|css|md|json)$/.test(f));
  assert.ok(files.length >= 5, `expected brand files, found ${files.length}`);
  for (const file of files) {
    const findings = checkSource(fs.readFileSync(file, "utf8"), design);
    assert.deepEqual(findings, [], `${path.relative(root, file)}: ${JSON.stringify(findings)}`);
  }
});

test("examples and the email base load only brand styles and use no web-page script", () => {
  for (const file of listFiles(brand).filter((f) => f.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(html, /<script/i, `${file} has a script`);
    assert.doesNotMatch(html, /fonts\.googleapis/i, `${file} loads Google Fonts`);
  }
});
