const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..", "..");
const { vacationer } = require(path.join(root, "src/_data/seoPages.json"));
const { STAY_WAVE1_REDIRECT_TARGETS } = require("../recovery/stay-wave1-live");
const { consolidations } = require(path.join(root, "docs/status/page-ledger-consolidations.json"));

const redirects = new Map(
  fs.readFileSync(path.join(root, "_site/_redirects"), "utf8").split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(([from, to, status]) => from?.startsWith("/") && to && status)
    .map(([from, to, status]) => [from, { to, status }])
);

test("Stay Wave 1 forwards each approved route in one hop to a page that still builds", () => {
  const wave = consolidations.find((entry) => entry.wave === "Stay Wave 1");
  assert.ok(wave);
  assert.equal(wave.routes.length, 12);
  assert.deepEqual(STAY_WAVE1_REDIRECT_TARGETS.map((entry) => entry.path), wave.routes);

  for (const { path: route, location } of STAY_WAVE1_REDIRECT_TARGETS) {
    const page = vacationer.find((entry) => `/stays/${entry.slug}/` === route);
    assert.equal(page.rehomeTo, location, route);
    for (const variant of [route, route.slice(0, -1)]) {
      assert.deepEqual(redirects.get(variant), { to: location, status: "301" }, variant);
    }
    assert.equal(redirects.has(location), false, `${location} must not forward again`);
    assert.ok(fs.existsSync(path.join(root, "_site", location, "index.html")), `${location} must build`);
    assert.equal(fs.existsSync(path.join(root, "_site", route, "index.html")), false, `${route} must not build`);
  }
});
