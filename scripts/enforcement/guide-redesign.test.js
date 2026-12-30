"use strict";

// A guide whose design changes moves to the current design whole
// (docs/design/guides.md -> The whole page moves). Reads _site, so build first.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { readBuilt, builtPage, designAdded, oldLook } = require("../design/guide-redesign");
const { changedFiles, resolveBaseRef } = require("../design/design-lint");

const root = path.resolve(__dirname, "..", "..");
const site = path.join(root, "_site");
const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const readSheet = (href) => {
  const css = readBuilt(site, href);
  assert.notEqual(css, null, "Missing built sheet " + href);
  return css;
};
function guideSources(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(html|njk)$/.test(entry.name))
    .map((entry) => path.posix.join("src/guides", path.relative(dir, entry.parentPath), entry.name));
}

const page = (front, body) => `---\nlayout: layouts/guide-planning.njk\n${front}\n---\n${body}`;
const plain = page('pageTitle: "A"', '<section class="pg-step"><p>Old words. <a href="/a/">Link</a></p></section>');

test("a wording, link or title fix is not a redesign", () => {
  const after = page('pageTitle: "B"', '<section class="pg-step"><p>New words. <a href="/b/">Other</a></p><p>More.</p></section>');
  assert.deepEqual(designAdded(plain, after), []);
});

test("adding a map, a class, a style or a sheet is a redesign", () => {
  assert.deepEqual(designAdded(plain, plain.replace("\n---\n<", "\nguidePhotoDay: beaches\n---\n<")), ["switch guidePhotoDay beaches"]);
  assert.deepEqual(designAdded(plain, plain.replace('class="pg-step"', 'class="pg-step hero"')), ["class hero"]);
  assert.deepEqual(designAdded(plain, plain.replace("<p>", '<p style="color: red">')), ["style color:red"]);
  assert.deepEqual(designAdded(plain, `${plain}<style>.a { color: red }</style>`), ["rule .a{color:red}"]);
  assert.deepEqual(designAdded(plain, `${plain}<link rel="stylesheet" href="/css/new.css?v=1">`), ["sheet /css/new.css"]);
});

test("taking design away is not a redesign", () => {
  assert.deepEqual(designAdded(`${plain}<style>.a{color:red}</style>`, plain), []);
});

test("old colors and fonts are found in the page, its styles and its sheets", () => {
  const sheets = { "/css/old.css": "a{color:#A4533E;font-family:Poppins}", "/css/new.css": "/* was #A4533E, Poppins */a{color:#1B1B1B}" };
  const read = (href) => sheets[href];
  assert.deepEqual(oldLook('<link rel="stylesheet" href="/css/old.css?v=2">', read), ["/css/old.css: #a4533e, Poppins"]);
  assert.deepEqual(oldLook('<link rel="stylesheet" href="/css/new.css"><p>Poppins #A4533E</p>', read), []);
  assert.deepEqual(oldLook('<p style="color:#173D42">x</p><style>h2{font-family:"Playfair Display"}</style>', read), ["the page itself: #173d42, Playfair"]);
});

test("nested guides resolve their own built page unless a permalink overrides it", (t) => {
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "guide-source-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, "guides", "nested"), { recursive: true });
  fs.writeFileSync(path.join(dir, "guides", "nested", "index.html"), '<p style="color:#a4533e">Old</p>');
  const [rel] = guideSources(path.join(dir, "guides"));
  assert.equal(rel, "src/guides/nested/index.html");
  assert.deepEqual(oldLook(builtPage(rel, "", dir)), ["the page itself: #a4533e"]);
  assert.equal(builtPage(rel, "permalink: /elsewhere/", dir), null);
});

test("built guide and sheet paths stay inside the output directory", () => {
  assert.throws(() => builtPage("a.njk", "permalink: /../outside/", root), /Outside built site/);
  assert.throws(() => readBuilt(root, "/css/../../outside.css"), /Outside built site/);
});

test("every guide redesigned on this branch, or already on the current look, ships none of the old look", () => {
  const baseRef = resolveBaseRef([]);
  const base = git(["merge-base", "HEAD", baseRef]).trim();
  const touched = changedFiles(baseRef);
  const problems = [];
  for (const rel of guideSources(path.join(root, "src", "guides"))) {
    const source = fs.readFileSync(path.join(root, rel), "utf8");
    let added = [];
    if (touched.has(rel)) {
      let before = "";
      try { before = git(["show", `${base}:${rel}`]); } catch { /* a new guide: all of its design is new */ }
      added = designAdded(before, source);
    }
    if (!added.length && !/^guideLook:\s*v4\s*$/m.test(source)) continue;
    const html = builtPage(rel, source, site);
    assert.ok(html, `${rel} has no built page; run npm run build`);
    const left = oldLook(html, readSheet);
    if (left.length) problems.push(`${rel}${added.length ? ` (this branch added: ${added.slice(0, 3).join("; ")})` : ""}\n    ${left.join("\n    ")}`);
  }
  assert.deepEqual(problems, [], `A guide whose design changes moves to the current design whole: docs/design/guides.md -> The whole page moves.\n${problems.join("\n")}`);
});
