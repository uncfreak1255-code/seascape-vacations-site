const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { atWidth, asLoaded } = require('../design/design-sync/property-booking-cards');
const { fileCard } = require('../design/design-sync/file-cards');

const root = path.resolve(__dirname, '../..');
const out = '.design-sync/booking-cards-test';
const result = spawnSync(process.execPath, ['scripts/design/design-sync/build.js', '--out', out], {
  cwd: root, encoding: 'utf8', env: process.env
});
const preview = (name) => fs.readFileSync(path.join(root, out, 'preview', name), 'utf8');

test('atWidth keeps the rules that apply at the page width and drops the rest', () => {
  const css = '/* a{b} */.a{x:1}@media(min-width:701px){.b{x:1}}@media (max-width:700px){.c{x:1}}'
    + '@media(min-width:701px) and (prefers-reduced-motion:no-preference){.d{x:1}}@media print{.e{x:1}}';
  assert.equal(atWidth(css, 1280),
    '.a{x:1}.b{x:1}@media (prefers-reduced-motion:no-preference){.d{x:1}}@media print{.e{x:1}}');
  assert.equal(atWidth(css, 393), '.a{x:1}.c{x:1}@media print{.e{x:1}}');
  assert.throws(() => atWidth('@media(min-width:40em){.a{x:1}}', 1280), /Unsupported width query/);
  assert.throws(() => atWidth('@media(min-width:701px){.a{x:1}', 1280), /Unbalanced/);
});

test('asLoaded refuses a panel that no longer has two date fields', () => {
  assert.throws(() => asLoaded('<form><label>Guests</label><select></select></form>'), /2 date fields; found 0/);
});

test('the booking panel card carries the live desktop panel, not the phone rules', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const html = preview('booking-panel.html');
  const live = fs.readFileSync(path.join(root, 'src/css/property-desktop.css'), 'utf8');
  const panel = live.match(/^\.g-booking\{position:sticky[^}]*\}/m)[0];
  assert.ok(html.includes(panel), 'the live desktop .g-booking rule must reach the card');
  assert.doesNotMatch(html, /\.g-booking\{display:none!important\}/, 'the phone rule hides the panel');
  assert.equal(html.match(/<button type="button" class="g-dates-hit"/g).length, 2);
  assert.match(html, /<p data-trip-summary>Flexible dates</);
});

test('the phone bar card carries the live property bar', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const html = preview('sticky-cta.html');
  const live = fs.readFileSync(path.join(root, 'src/css/property-sheets.css'), 'utf8');
  assert.ok(html.includes(live.match(/^\.g-mobile-booking \.g-button\{[^}]*\}/m)[0]));
  assert.match(html, /<div class="g-mobile-booking">/, 'the bar must not stay hidden');
});

test('the filed wordmark card loads both logos from the artifact', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const filed = fileCard(preview('logo.html'), '<!-- @dsCard group="Brand" -->');
  assert.match(filed, /src="\.\.\/\.\.\/assets\/logo-optimized\.png"/);
  assert.match(filed, /src="\.\.\/\.\.\/assets\/logo-white-optimized\.png"/);
  assert.doesNotMatch(filed, /seascape-vacations\.com\/logo/);
});
