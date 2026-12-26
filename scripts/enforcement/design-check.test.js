const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const yaml = require("js-yaml");

const { checkSource, loadDesign, run } = require("../design/design-check");

const root = path.resolve(__dirname, "..", "..");
const designMd = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");
const system = yaml.load(designMd.match(/^---\n([\s\S]*?)\n---/)[1]).system;
const design = loadDesign();

test("every system.colors hex passes and every system.legacy hex is named as legacy", () => {
  const current = Object.values(system.colors).join(" ");
  assert.deepEqual(checkSource(`a{color:${current}}`, design).filter((f) => f.check === "color"), []);

  const legacy = Object.values(system.legacy).filter((v) => /^#/.test(String(v)));
  assert.ok(legacy.length > 0, "DESIGN.md must still list legacy hexes for this test to mean anything");
  for (const hex of legacy) {
    const [finding] = checkSource(`<rect fill="${hex}"/>`, design);
    assert.ok(finding, `${hex} must be flagged`);
    assert.match(finding.message, /legacy/);
  }
});

test("an unknown hex is flagged with its line; link fragments are not colors", () => {
  const findings = checkSource('<a href="#abc">x</a>\n<p style="color:#123456">', design);
  assert.deepEqual(findings.map((f) => [f.check, f.line, f.value]), [["color", 2, "#123456"]]);
});

test("uppercase tracked eyebrows are flagged; uppercase without tracking is not", () => {
  const eyebrow = checkSource(".kicker{\n text-transform:uppercase;\n letter-spacing:.12em }", design);
  assert.deepEqual(eyebrow.map((f) => f.check), ["eyebrow"]);
  assert.deepEqual(checkSource(".tag{text-transform:uppercase;letter-spacing:0}", design), []);
  assert.deepEqual(checkSource(".tag{text-transform:uppercase}", design), []);
});

test("run exits 1 on a finding, 0 on a clean file and 2 with no files", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "design-check-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const clean = path.join(dir, "clean.html");
  const dirty = path.join(dir, "dirty.html");
  fs.writeFileSync(clean, `<p style="color:${system.colors[Object.keys(system.colors)[0]]}">ok</p>`);
  fs.writeFileSync(dirty, `<p style="color:${Object.values(system.legacy).find((v) => /^#/.test(String(v)))}">old</p>`);
  const log = () => {};
  assert.equal(run([clean], { log }), 0);
  assert.equal(run([dirty], { log }), 1);
  assert.equal(run([], { log }), 2);
});

test("system.sky hexes are flagged by default and allowed with --guide (docs/design/guides.md)", () => {
  const sky = Object.values(system.sky || {}).join(" ").match(/#[0-9a-fA-F]{6}/g) || [];
  assert.ok(sky.length > 0, "DESIGN.md must list system.sky hexes for this test to mean anything");
  const sample = `.sky{background:${sky[0]}}`;
  assert.equal(checkSource(sample, design).filter((f) => f.check === "color").length, 1);
  assert.deepEqual(checkSource(sample, loadDesign(undefined, { guide: true })), []);
  assert.deepEqual(checkSource(`a{color:${sky[0]}}`.replace(sky[0], "#123456"), loadDesign(undefined, { guide: true })).map((f) => f.check), ["color"]);
});
