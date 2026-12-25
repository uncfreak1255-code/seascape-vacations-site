"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { requireBuiltFile } = require("./fail-closed");

const root = path.resolve(__dirname, "..", "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("empty shell CSS fails the desktop header and footer contracts", () => {
  assert.equal(/height:80px/.test(""), false);
  assert.equal(/border-top:1px solid var\(--g-line\)/.test(""), false);
  assert.equal(/keeps the full home grid visible without flip-through controls/.test(""), false);
  assert.equal(/See all homes', exact: true \}\)\.click\(/.test("await expect(root.getByRole('button', { name: 'See all homes', exact: true })).toBeHidden();"), false);
  assert.equal(/See all homes', exact: true \}\)\.click\(/.test("await root.getByRole('button', { name: 'See all homes', exact: true }).click();"), true);
});

test("shell-v4.css is the 80px white header and light footer", () => {
  const css = read("src/css/shell-v4.css");
  assert.match(css, /height:80px/);
  assert.match(css, /border-bottom:1px solid var\(--g-line\)/);
  assert.match(css, /border-radius:999px/);
  assert.match(css, /text-decoration-thickness:2px/);
  assert.match(css, /\.g-footer\{background:var\(--g-bg\);color:var\(--g-ink\);border-top:1px solid var\(--g-line\)/);
  assert.match(css, /grid-template-columns:1fr auto 1fr/);
  assert.doesNotMatch(css, /#d6eb85|#c9a962|#a4533e|#f6f3eb|#fffcf4|#f5eed6/i);
});

test("home-desktop.css keeps the grid visible and never autoplays", () => {
  const css = read("src/css/home-desktop.css");
  const js = read("src/assets/js/home-scenes.js");
  const deck = read("src/assets/js/home-deck.js");
  const visualDeck = read("tests/visual/home-focused-deck.spec.js");
  const transitions = read("tests/visual/property-transitions.spec.js");
  assert.match(css, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /margin:-44px auto 0/);
  assert.match(css, /height:76px/);
  assert.match(css, /border-radius:16px/);
  assert.match(css, /box-shadow:0 1px 2px rgba\(0,0,0,\.06\), 0 6px 20px rgba\(0,0,0,\.10\)/);
  assert.doesNotMatch(js, /setInterval|setTimeout/);
  assert.match(js, /duration:250/);
  assert.match(deck, /root\.classList\.add\('hd-ready', 'hd-open'\)/);
  assert.match(visualDeck, /keeps the full home grid visible without flip-through controls/);
  assert.doesNotMatch(visualDeck, /See all homes', exact: true \}\)\.click\(/);
  assert.doesNotMatch(transitions, /See all homes/);
});

test("empty scene-control CSS fails Airbnb arrow and dot contracts", () => {
  assert.equal(/g-scene-dots/.test(""), false);
  assert.equal(/width:32px;height:32px/.test(""), false);
  assert.equal(/opacity:0/.test(""), false);
});

test("homepage scene controls use Airbnb solid arrows and bottom dots", () => {
  const css = read("src/css/home-desktop.css");
  const arrival = read("src/css/arrival.css");
  const source = read("src/index.njk");
  assert.match(source, /g-scene-dots/);
  assert.match(source, /g-scene-count g-sr-only/);
  assert.match(source, /uiIcon\('chevron-left'\)/);
  assert.match(source, /uiIcon\('chevron-right'\)/);
  assert.match(css, /\.g-scene-controls button>span\{[^}]*width:32px;height:32px/);
  assert.match(css, /\.g-scene-controls button\{[^}]*width:44px;height:44px/);
  assert.match(css, /background:var\(--g-bg\)/);
  assert.match(css, /\.g-scene-dots/);
  assert.match(css, /@media\(hover:hover\) and \(pointer:fine\)\{[\s\S]*\.g-scene-controls button\{opacity:0/);
  assert.doesNotMatch(css, /border:1px solid #ffffff99/);
  assert.doesNotMatch(arrival, /\.g-scene-controls button/);
  assert.doesNotMatch(css, /#f6f3eb|#fffcf4|#f5eed6/i);
});

test("empty polish CSS fails cream, hover-gate and reduced-motion contracts", () => {
  assert.equal(/#fffcf4/.test(""), false);
  assert.equal(/@media\(hover:hover\) and \(pointer:fine\)/.test(""), false);
  assert.equal(/prefers-reduced-motion:reduce/.test("transition:transform 400ms"), false);
  assert.equal(/scale\(var\(--g-press-scale/.test(""), false);
  assert.equal(/g-menu-button\{color:var\(--g-ink\)/.test(""), false);
});

test("homepage polish is a white canvas with gated hover, press, and instant reduced motion", () => {
  const css = read("src/css/home-desktop.css");
  const arrival = read("src/css/arrival.css");
  const layout = read("src/_includes/layouts/guest.njk");
  assert.match(css, /clamp\(53px,6\.6vw,110px\)/);
  assert.match(css, /@media\(hover:hover\) and \(pointer:fine\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /scale\(var\(--g-press-scale,\.97\)\)/);
  assert.match(css, /ts-chip\[aria-pressed=true\]::before\{background:var\(--g-ink\)/);
  assert.match(css, /g-menu-button\{color:var\(--g-ink\)/);
  assert.doesNotMatch(css, /#d6eb85|#f6f3eb|#fffcf4|#f5eed6|--g-citron/i);
  assert.doesNotMatch(arrival, /#fffcf4|#f6f3eb|#f5eed6/i);
  assert.doesNotMatch(arrival, /translateY\(-24px\) rotate\(0deg\) scale\(1\.05\)/);
  assert.match(arrival, /\.g-postcard\{[^}]*background:var\(--g-bg\)/);
  assert.match(layout, /theme-color" content="#ffffff"/);
  assert.doesNotMatch(css, /transition:\s*all/);
});

test("homepage keeps Hostaway trip search, real photos, and owner links without fee numbers", () => {
  const source = read("src/index.njk");
  const form = read("src/_includes/partials/guest-trip-form.njk");
  assert.match(source, /guest-trip-form\.njk/);
  assert.match(form, /data-guest-trip-form/);
  assert.match(form, /action="\{% if property %\}\{\{ property\.bookingUrl \}\}\{% else %\}\/properties\/#catalog-heading\{% endif %\}"/);
  assert.match(source, /hero-clarity\.webp/);
  assert.match(source, /the-oasis\/31-800\.webp/);
  assert.match(source, /g-home-owner-photo/);
  assert.match(source, /property-management\/#owner-cta/);
  assert.match(source, /Request a revenue review/);
  assert.doesNotMatch(source, /\d+\s*%/);
  assert.doesNotMatch(source, /minimum fee|fee range|Patrick/i);
  assert.match(source, /id="home-heading"/);
  assert.match(source, /Your place\.<br><em>Your people\.<\/em>/);
  assert.match(source, /data-ts-filter/);
  assert.match(source, /href="\/guides\/anna-maria-island-area-guide\/"/);
  assert.match(source, /href="\/guides\/bradenton-vs-sarasota\/"/);
  assert.match(source, /href="\/guides\/anna-maria-island-vs-siesta-key\/"/);
});

test("built guest.css ships shell-v4 after motion.css", () => {
  const src = read("src/css/shell-v4.css");
  assert.match(src, /\.g-footer\{background:var\(--g-bg\)/);
  const built = requireBuiltFile(
    path.join(root, "_site", "css", "guest.css"),
    "home-desktop-shell.test.js"
  );
  const css = fs.readFileSync(built, "utf8");
  const shell = css.indexOf(".g-footer{background:var(--g-bg)");
  const motion = css.indexOf("--g-overlay-in:250ms");
  assert.ok(shell >= 0, "built guest.css must include shell-v4; run npm run build");
  assert.ok(motion >= 0, "built guest.css must include motion.css tokens");
  assert.ok(shell > motion, "shell-v4 must follow motion.css in the concatenated guest stylesheet");
});
