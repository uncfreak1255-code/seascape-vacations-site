const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const out = '.design-sync/style-dependency-test';
const exported = (name) => fs.readFileSync(path.join(root, out, 'waterline', name), 'utf8');
const source = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const result = spawnSync(process.execPath, ['scripts/design/design-sync/build.js', '--out', out], {
  cwd: root, encoding: 'utf8', env: process.env
});

test('standalone design export carries the canonical style dependencies', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  let expected = source('CONTENT.md');
  for (const [rel, name] of expected.matchAll(/docs\/(?:style|process|agents\/rules)\/([a-z-]+\.md)/g)) {
    assert.equal(exported(name), source(rel));
    expected = expected.replaceAll(rel, name);
  }
  assert.equal(exported('CONTENT.md'), expected);
  assert.match(exported('CONTENT.md'), /`content-quality-gate\.md`/);
  for (const name of ['writing-style-guide.md', 'voice.md', 'banned-patterns.md', 'approved-examples.md', 'would-they-repeat-it.md']) {
    assert.ok(fs.existsSync(path.join(root, out, 'waterline', name)), `Export dependency missing: ${name}`);
    assert.equal(exported(name), source(`docs/style/${name}`));
  }
});

test('every stylesheet in stylesheets.js is exported verbatim (guest.css minus @font-face, trip-sheet.css plus its cards file)', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  for (const name of require('../design/design-sync/stylesheets')) {
    let expected = source(`src/css/${name}.css`);
    if (name === 'guest') {
      // Same strip build.js applies; fonts.css carries the faces.
      expected = `/* Verbatim src/css/guest.css minus @font-face (see fonts.css). */\n${expected.replace(/@font-face\s*\{[^}]*\}\n?/g, '')}`;
      assert.ok(!/@font-face\s*\{/.test(expected), 'guest.css export must not carry an @font-face rule');
    }
    // Same join eleventy.config.js applies to the built _site/css/trip-sheet.css.
    if (name === 'trip-sheet') expected = `${expected}\n${source('src/css/trip-sheet-cards.css')}`;
    assert.equal(exported(`${name}.css`), expected, `waterline/${name}.css drifted from src/css/${name}.css`);
  }
});

test('every docs/design doc DESIGN.md links, including the phone rules, ships verbatim', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const linked = [...new Set([...source('DESIGN.md').matchAll(/docs\/design\/([a-z0-9-]+\.md)/g)].map((m) => m[1]))];
  for (const name of ['cards-and-phone-surfaces.md', 'legacy-gold-ctas.md', 'direction-changes.md']) assert.ok(linked.includes(name), `DESIGN.md no longer links ${name}`);
  for (const name of linked) {
    assert.equal(exported(name), source(`docs/design/${name}`), `waterline/${name} drifted from docs/design/${name}`);
  }
  assert.equal(exported('design-rules.md'), source('docs/agents/rules/design.md'), 'waterline/design-rules.md drifted from docs/agents/rules/design.md');
});

test('a design doc that an exported design doc links beside itself ships too, such as the photo lightbox', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(source('docs/design/component-patterns.md'), /\]\(photo-lightbox\.md\)/, 'the catalog no longer links photo-lightbox.md');
  assert.equal(exported('photo-lightbox.md'), source('docs/design/photo-lightbox.md'));
  const shipped = fs.readdirSync(path.join(root, out, 'waterline')).filter((name) => name.endsWith('.md') && fs.existsSync(path.join(root, 'docs/design', name)));
  assert.ok(shipped.length > 10);
  for (const name of shipped) {
    for (const [, sibling] of exported(name).matchAll(/\]\(([a-z0-9-]+\.md)(?:#[^)]*)?\)/g)) {
      assert.ok(shipped.includes(sibling), `waterline/${name} links ${sibling}, which the export lacks`);
    }
  }
  // A dead link stops the export with the doc that holds it, not a bare ENOENT.
  const copyReferenceDocuments = require('../design/design-sync/copy-reference-documents');
  assert.throws(
    () => copyReferenceDocuments(() => {}, 'docs/design/cards-and-phone-surfaces.md docs/design/no-such-doc.md'),
    /^Error: DESIGN\.md links docs\/design\/no-such-doc\.md, which does not exist$/
  );
});

// Check the production boundary and exported references, not a count of creative options.
test('creative exploration keeps production motion safeguards in both design entry points', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const design = source('DESIGN.md');
  const law = design.split('\n').find((line) => line.includes('(docs/design/pattern-motion.md)'));
  assert.ok(law, 'DESIGN.md no longer links docs/design/pattern-motion.md');
  for (const sentence of [
    'requires Sawyer’s selection and a catalog record',
    'No loader, scroll hijacking, autoplay, custom cursor, or required animation library.',
    'The static reduced-motion and no-JavaScript paths remain complete.'
  ]) assert.ok(law.includes(sentence), `DESIGN.md's motion bullet no longer says: ${sentence}`);
  assert.ok(design.includes('No animation may delay booking or be required to reveal essential information.'), 'DESIGN.md lost the booking limit');
  const rule = source('docs/design/pattern-motion.md');
  assert.match(rule, /Sawyer selected the pattern/);
  assert.match(rule, /`reference` or `explored` pattern[^.]*stay in a labeled exploration\./);
  assert.match(rule, /\]\(component-patterns\.md\)/);
  assert.match(rule, /duration and curve/);
  assert.match(rule, /reduced-motion and no-JavaScript/);
  assert.equal(exported('pattern-motion.md'), rule);
  assert.equal(exported('idea-first.md'), source('docs/design/idea-first.md'));
  assert.equal(exported('guides.md'), source('docs/design/guides.md'));
  for (const name of ['README.md', 'SKILL.md']) {
    const entry = fs.readFileSync(path.join(root, out, name), 'utf8');
    for (const doc of ['pattern-motion', 'idea-first', 'guides']) {
      assert.ok(entry.includes(`waterline/${doc}.md`), `${name} must point to ${doc}`);
    }
  }
});

test('the phone surfaces card carries the live phone CSS', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const card = fs.readFileSync(path.join(root, out, 'preview', 'phone-surfaces.html'), 'utf8');
  assert.match(card, /viewport="393x\d+"/);
  assert.ok(card.includes(source('src/css/trip-sheet-cards.css').trim()), 'phone card must inline trip-sheet-cards.css');
  assert.ok(card.includes('--r-field:12px'), 'phone card must inline the trip-sheet.css phone block');
});

test('preview cards define --g-sans and ship the Plus Jakarta face', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const previewDir = path.join(root, out, 'preview');
  const cards = fs.readdirSync(previewDir).filter((name) => name.endsWith('.html'));
  assert.ok(cards.length > 0, 'preview cards required');
  for (const name of cards) {
    const html = fs.readFileSync(path.join(previewDir, name), 'utf8');
    assert.match(html, /--g-sans:"Plus Jakarta Sans"/, `${name} must define --g-sans`);
    assert.match(html, /--g-accent:#1b1b1b/i, `${name} must carry the live palette, or primary buttons render white on white`);
    assert.match(html, /font-family:'Plus Jakarta Sans'/, `${name} must include the Plus Jakarta @font-face`);
    assert.match(html, /pjs-latin-153fc85b7029\.woff2/, `${name} must point at the guest UI woff2`);
  }
  const synced = (...parts) => fs.readFileSync(path.join(root, out, ...parts), 'utf8');
  assert.match(synced('waterline', 'fonts.css'), /--g-accent:#1b1b1b/i);
  assert.match(synced('preview', 'nav.html'), /\.g-homepage \.g-header\{height:80px/, 'header card must inline shell-v4.css');
  assert.match(synced('waterline', 'tokens.css'), /--wl-sky-sunset:[^;]+; \/\* @kind color/);
});

test('_sync-push.json holds DesignSync-ready arguments matching the manifest', () => {
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const read = (name) => JSON.parse(fs.readFileSync(path.join(root, out, name), 'utf8'));
  const manifest = read('_sync-manifest.json');
  const push = read('_sync-push.json');
  assert.equal(push.localDir, path.join(root, out));
  assert.deepEqual(push.finalizePlan, { writes: manifest.writes, deletes: manifest.deletes });
  assert.deepEqual(push.writeFiles.files.map((f) => f.path), manifest.writes);
  for (const f of push.writeFiles.files) {
    assert.ok(!path.isAbsolute(f.localPath), `localPath must be relative to localDir: ${f.localPath}`);
    assert.ok(fs.existsSync(path.join(push.localDir, f.localPath)), `localPath missing: ${f.localPath}`);
  }
  assert.ok(push.writeFiles.files.length <= 256 && push.finalizePlan.deletes.length <= 256);
  assert.match(result.stdout, /list_projects[\s\S]*finalize_plan[\s\S]*write_files/);
});
