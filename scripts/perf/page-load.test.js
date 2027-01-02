const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { publishedRoutes, checkedOrigin, htmlRoutes, blockedRequest, passes } = require("./page-load");

test("enumerates built HTML including error pages and nested indexes", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "page-load-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "stays"));
  for (const file of ["index.html", "404.html", "stays/index.html", "stays/file.html", "asset.css"]) {
    fs.writeFileSync(path.join(root, file), "");
  }
  assert.deepEqual(htmlRoutes(root), ["/", "/404.html", "/stays/", "/stays/file.html"]);
});

test("restricts origins and blocks guest and analytics traffic", () => {
  assert.equal(checkedOrigin("http://127.0.0.1:4173"), "http://127.0.0.1:4173");
  assert.equal(checkedOrigin("https://seascape-vacations.com"), "https://seascape-vacations.com");
  for (const origin of ["https://airbnb.com", "https://seascape-vacations.com/path", "http://example.com"]) {
    assert.throws(() => checkedOrigin(origin));
  }
  assert.equal(blockedRequest("https://www.airbnb.co.uk/rooms/123"), true);
  assert.equal(blockedRequest("https://www.google-analytics.com/g/collect"), true);
  assert.equal(blockedRequest("https://seascape-vacations.com/assets/site.js"), false);
});

test("requires both timings below one second and the expected response", () => {
  const row = { route: "/", status: 200, loadMs: 999, lcpMs: 900 };
  assert.equal(passes(row), true);
  for (const change of [{ loadMs: 1000 }, { lcpMs: 1000 }, { lcpMs: null }, { status: 500 }, { error: "timeout" }]) {
    assert.equal(passes({ ...row, ...change }), false);
  }
  assert.equal(passes({ ...row, route: "/404.html", status: 200 }), true);
});

test("published pages follow the live manifest and exclude assets and off-site URLs", () => {
  const pages = { "/": "a", "/404.html": "b", "/guide/": "c", "/main.js": "d" };
  assert.deepEqual(publishedRoutes({ pages }), ["/", "/404.html", "/guide/"]);
  assert.throws(() => publishedRoutes({ pages: {} }), /Incomplete/);
  for (const key of ["//example.com/", "/../", "https://example.com/"]) {
    assert.throws(() => publishedRoutes({ pages: { ...pages, [key]: "e" } }), /Invalid/);
  }
});
