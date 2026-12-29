const test = require("node:test");
const assert = require("node:assert/strict");
const { missingTests, assertFeatureTests } = require("./feature-discovery");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const source = "src/assets/js/room-filters.js";
const feature = { file: source, before: null, after: "groups.className = 'room-tabs';" };
const spec = "tests/visual/gallery.spec.js";

test("catalog additions need evidence per new route, independent of copy and ordering", () => {
  const home = { slug: "blue-house" };
  const added = { slug: "new-home" };
  const changes = [
    { file: "src/_data/properties-fallback.json", before: JSON.stringify([home]),
      after: JSON.stringify([added, { ...home, title: "New title" }]) },
    { file: "src/_data/seoPages.json", before: null,
      after: JSON.stringify({ owner: [{ slug: "manage" }], vacationer: [{ slug: "stay" }] }) }
  ];
  assert.deepEqual(missingTests(changes), ["/properties/new-home/", "/property-management/manage/", "/stays/stay/"]);
  const route = "/properties/new-home/";
  const pageTest = proof.after.replace(source, route).replace(/await expect.*/, 'await expect(page).toHaveURL("/properties/new-home/");');
  assert.deepEqual(missingTests([...changes, { ...proof, after: pageTest }]), ["/property-management/manage/", "/stays/stay/"]);
});
const proof = { file: spec, before: null, after: `test("src/assets/js/room-filters.js filters photos", async ({ page }) => {
  await expect(page.locator(".room-tabs")).toBeVisible();
});` };

test("release compares tracked edits and committed ranges including their actual right endpoint", t => {
  // A pre-push hook exports the real worktree's Git paths. Both the fixture
  // setup and the release reader must discover the temporary repo from cwd.
  const inherited = Object.entries(process.env).filter(([key]) => key.startsWith("GIT_"));
  t.after(() => Object.assign(process.env, Object.fromEntries(inherited)));
  for (const [key] of inherited) delete process.env[key];
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "feature-discovery-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "core.hooksPath=/dev/null", "-c",
    "user.name=Fixture", "-c", "user.email=test@example.test", "-c", "commit.gpgSign=false", ...args],
    { cwd, stdio: "pipe", env: { PATH: process.env.PATH } });
  function write(file, text) {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.writeFileSync(path.join(cwd, file), text);
    git("add", file);
  }
  git("init", "-q");
  git("commit", "--allow-empty", "-m", "base");
  write(source, feature.after);
  assert.throws(() => assertFeatureTests("HEAD", cwd), /room-filters/);
  git("commit", "-m", "untested");
  write(spec, proof.after);
  assertFeatureTests("HEAD^", cwd);
  assert.throws(() => assertFeatureTests("HEAD^...HEAD", cwd), /room-filters/);
  git("commit", "-m", "tested");
  assertFeatureTests("HEAD~2..HEAD", cwd);
  assertFeatureTests("HEAD~2...HEAD", cwd);
});

test("a new script needs related test evidence even if other tests changed", () => {
  assert.deepEqual(missingTests([feature]), [source]);
  for (const after of [
    proof.after.replace(source, "catalog"),
    proof.after.replace("test(", "test.skip("),
    proof.after.replace("async (", "{ skip: 'offline' }, async ("),
    proof.after.replace("await expect", "// await expect"),
    proof.after.replace(/await expect.*/, "assert.ok(true);"),
    proof.after.replace(/await expect.*/, "assert.equal(process.exitCode, undefined);"),
    proof.after.replace(".room-tabs", ".unrelated"),
    proof.after.replace(/await expect.*/, "assert.equal(1, 1);"),
    proof.after.replace(/await expect.*/, "expect('fixed').toBe('fixed');"),
    proof.after.replace(/await expect.*/, "expect(page);"),
    proof.after.replace("await expect", "/* await expect") + " */",
  ]) assert.deepEqual(missingTests([feature, { ...proof, after }]), [source]);
  assert.deepEqual(missingTests([feature, proof]), []);
  const broken = { ...feature, after: "throw new Error()" };
  assert.deepEqual(missingTests([broken, proof]), [source]);
  const direct = proof.after.replace(/await expect.*/, 'assert.equal(require("../../src/assets/js/room-filters.js").count(), 3);');
  assert.deepEqual(missingTests([feature, { file: "scripts/enforcement/gallery.test.js", before: null, after: direct }]), []);
  assert.deepEqual(missingTests([feature, { ...proof, before: proof.after }]), [source]);
  assert.deepEqual(missingTests([feature, { ...proof, before: proof.after.replace(source, "old") }]), [source]);
});

test("new routes, public functions and interactions surface independently of the browser list", () => {
  const page = "src/gift-cards/index.njk";
  const api = "netlify/functions/gift-card.mjs";
  const home = "src/index.njk";
  const changes = [
    { file: page, before: null, after: "<h1>Gift cards</h1>" },
    { file: api, before: null, after: "export default handler" },
    { file: home, before: "<button>Buy</button>", after: "<button>Buy</button><form></form>" },
    { file: source, before: "init()", after: "init(); document.querySelector('.room-tabs').addEventListener('click', save)" },
  ];
  assert.deepEqual(missingTests(changes), [page, api, home, source]);
  assert.deepEqual(missingTests([...changes, proof]), [page, api, home]);
  assert.deepEqual(missingTests([{ file: home, before: "", after: "<a onclick='save()'>Save</a>" }]), [home]);
  assert.deepEqual(missingTests([
    { file: home, before: "<button>Buy</button>", after: "<button>Order</button>" },
    { file: "netlify/functions/_util.js", before: null, after: "function f(){}" },
  ]), []);
});
