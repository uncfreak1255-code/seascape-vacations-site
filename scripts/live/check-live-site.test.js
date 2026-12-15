"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { buildManifest, buildCommit, MANIFEST_PATH } = require("./manifest");
const { checkLiveSite } = require("./check-live-site");
const { builtFingerprint, liveFingerprint, FINGERPRINT_RULES } = require("./page-fingerprint");

const BUILT = "a".repeat(40);
const NEWER = "b".repeat(40);
const FIELDS = `
  <input type="hidden" name="form-name" value="owner">
  <script defer src="/assets/js/owner-first-touch.js"></script>
  <label>Phone <input type="text" name="phone" required></label>
  `;
const BUILT_FORM = `<main><p>Café</p><form class="lead" name="owner" method="POST" action="/thanks/" data-netlify="true" data-netlify-recaptcha="true" netlify-honeypot="bot-field" data-track-form="owner">${FIELDS}<div data-netlify-recaptcha="true"></div><button type="submit">Get my review</button></form></main>`;
// How Netlify served the owner form on 2026-12-15.
const WIDGET = `<div><script src='https://www.google.com/recaptcha/api.js'></script>
<div class='g-recaptcha' data-sitekey='key'></div>
<noscript>
  <textarea name="g-recaptcha-response"></textarea>
</noscript>
</div>`;
const SERVED_FORM = `<main><p>Café</p><form action='/thanks/' class='lead' data-netlify-recaptcha='true' data-track-form='owner' method='POST' name='owner'>${FIELDS}${WIDGET}<button type="submit">Get my review</button></form></main>`;
const SEARCH_FORM = '<form class="trip"><label class="a">Dates</label></form>';

function build(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "live-manifest-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), body);
  }
  return buildManifest(root, BUILT);
}

const FILES = { "index.html": `<p>Home</p>${SEARCH_FORM}`, "owners/index.html": BUILT_FORM, "llms.txt": "Eight homes", "a.js": "go()", "photo.jpg": "x", "_redirects": "/a /b" };
const LIVE = { "/": `<p>Home</p>${SEARCH_FORM}`, "/owners/": SERVED_FORM, "/a.js": "go()", "/llms.txt": "Eight homes" };

function check(manifest, { live = {}, production = BUILT, changed = [] } = {}) {
  const pages = { [MANIFEST_PATH]: JSON.stringify(manifest), ...LIVE, ...live };
  return checkLiveSite("https://example.test", {
    request: async (_base, route) => (pages[route] == null ? { statusCode: 404, body: "" } : { statusCode: 200, body: pages[route] }),
    productionCommit: () => production,
    changedFiles: () => changed
  });
}

test("a site that serves its own build passes, including a form Netlify rewrote", async (t) => {
  const manifest = build(t, FILES);
  assert.deepEqual(Object.keys(manifest.pages), ["/", "/a.js", "/llms.txt", "/owners/"]);
  assert.deepEqual(await check(manifest), { checked: 4, commit: BUILT });
});

test("one changed character fails and names the page", async (t) => {
  const manifest = build(t, FILES);
  for (const [route, body] of [
    ["/", LIVE["/"].replace("Home", "Homes")],
    ["/", LIVE["/"].replace('class="a"', 'class="b"')],
    ["/a.js", "stop()"],
    ["/llms.txt", "Eight home"],
    ["/owners/", SERVED_FORM.replace("Café", "Cafe")],
    ["/owners/", SERVED_FORM.replace("Phone ", "Phones ")],
    ["/owners/", SERVED_FORM.replace('name="phone"', 'name="tel"')],
    ["/owners/", SERVED_FORM.replace("data-track-form='owner'", "data-track-form='guest'")],
    ["/owners/", SERVED_FORM.replace("owner-first-touch", "other")],
    ["/owners/", SERVED_FORM.replace(WIDGET, "<div></div>")],
    ["/owners/", SERVED_FORM.replace("data-sitekey='key'", "")],
    ["/owners/", BUILT_FORM],
    ["/owners/", SERVED_FORM.replace(WIDGET, '<div data-netlify-recaptcha="true"></div>')],
    ["/owners/", SERVED_FORM.replace("action='/thanks/'", "action='/other/'")]
  ]) {
    assert.notEqual(body, LIVE[route]);
    await assert.rejects(check(manifest, { live: { [route]: body } }), (error) => error.message.includes(`- ${route} is not the file that was built`));
  }
  await assert.rejects(check(manifest, { live: { "/owners/": null } }), /- \/owners\/ expected 200, got 404/);
  await assert.rejects(checkLiveSite("https://example.test", {
    request: async (_base, route) => {
      if (route === "/llms.txt") throw new Error("Timed out");
      return { statusCode: 200, body: route === MANIFEST_PATH ? JSON.stringify(manifest) : LIVE[route] };
    },
    productionCommit: () => BUILT
  }), /- \/llms\.txt could not be read: Timed out/);
});

test("a whole site left on an older build fails and names both commits", async (t) => {
  const manifest = build(t, FILES);
  await assert.rejects(
    check(manifest, { production: NEWER, changed: ["docs/status/current-state.md", "src/index.njk"] }),
    (error) => error.message.includes(BUILT) && error.message.includes(NEWER) && error.message.includes("src/index.njk")
  );
  await assert.doesNotReject(check(manifest, { production: NEWER, changed: ["docs/status/current-state.md"] }), "a docs-only publish that Netlify skips");
  await assert.rejects(check(manifest, { production: "" }), /could not read the production branch commit/);
});

test("a missing, unreadable or empty manifest fails", async () => {
  await assert.rejects(check(null, { live: { [MANIFEST_PATH]: null } }), /expected 200, got 404/);
  await assert.rejects(check(null, { live: { [MANIFEST_PATH]: "<html>" } }), /not valid JSON/);
  await assert.rejects(check({ commit: null, pages: { "/": "x" } }), /does not name the commit/);
  await assert.rejects(check({ commit: BUILT, rules: FINGERPRINT_RULES, pages: {} }), /lists no homepage/);
  await assert.rejects(check(null), /does not name the commit/);
  await assert.rejects(check({ commit: BUILT, rules: "older", pages: { "/": "x" } }), /fingerprinted with other rules/);
});

test("the manifest records Netlify's commit and covers every built page", () => {
  assert.equal(buildCommit({ COMMIT_REF: NEWER }), NEWER);
  const root = path.resolve(__dirname, "../../_site");
  const written = JSON.parse(fs.readFileSync(path.join(root, MANIFEST_PATH), "utf8"));
  assert.deepEqual(written.pages, buildManifest(root, written.commit).pages);
  for (const route of ["/", "/properties/", "/property-management/", "/llms.txt", "/ai/summary.json", "/sitemap.xml", "/assets/js/owner-first-touch.js"]) {
    assert.ok(written.pages[route], `${route} is not covered`);
  }
});

test("the smoke fetch keeps a character that is split across two chunks", async (t) => {
  const https = require("node:https");
  const { request } = require("../recovery/live-smoke-rendered-checks");
  const bytes = Buffer.from("Café");
  const server = http.createServer((_req, res) => {
    res.write(bytes.subarray(0, 4));
    setTimeout(() => res.end(bytes.subarray(4)), 50);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  t.mock.method(https, "get", (url, options, done) => http.get(url, options, done));
  const { body } = await request(`http://127.0.0.1:${server.address().port}`, "/");
  assert.equal(liveFingerprint(body), builtFingerprint("Café"));
});

// Netlify removes the spam-trap attribute from the page it serves, so the live
// comparison cannot see it. These parts are checked on the build instead.
test("every built form Netlify collects keeps its spam trap, reCAPTCHA box and submit button", () => {
  const root = path.resolve(__dirname, "../../_site");
  const { pages } = JSON.parse(fs.readFileSync(path.join(root, MANIFEST_PATH), "utf8"));
  let forms = 0;
  for (const route of Object.keys(pages).filter((entry) => entry.endsWith("/"))) {
    const html = fs.readFileSync(path.join(root, route, "index.html"), "utf8");
    for (const form of html.match(/<form\b[^>]*\bdata-netlify=[\s\S]*?<\/form>/gi) || []) {
      forms += 1;
      assert.match(form, /^<form\b[^>]*\bnetlify-honeypot="bot-field"/, route);
      assert.match(form, /<input\b[^>]*\bname="bot-field"/, route);
      assert.ok(form.includes('<div data-netlify-recaptcha="true"></div>'), route);
      assert.match(form, /<button\b[^>]*\btype="submit"/, route);
    }
  }
  assert.ok(forms > 0);
});
