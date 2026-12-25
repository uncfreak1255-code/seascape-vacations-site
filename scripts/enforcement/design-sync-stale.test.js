const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { bundleSources, checkSync, message } = require('../design/design-sync/stale-check');

const root = path.resolve(__dirname, '../..');

test('every watched source exists and covers the rules, sheets, linked docs and partials', () => {
  const sources = bundleSources();
  for (const rel of sources) assert.ok(fs.existsSync(path.join(root, rel)), `Watched source missing: ${rel}`);
  for (const rel of ['DESIGN.md', 'src/css/guest.css', 'src/css/trip-sheet-cards.css', 'docs/design/component-patterns.md', 'docs/design/explored-concepts.md', 'src/_includes/partials/guest-header.njk']) {
    assert.ok(sources.includes(rel), `Not watched: ${rel}`);
  }
});

test('a changed source is reported, an unrelated one is not, and a missing commit is not called current', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'design-sync-stale-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const write = (name, text) => fs.writeFileSync(path.join(cwd, name), text);
  git('init', '-q');
  write('DESIGN.md', 'one');
  write('other.md', 'one');
  git('add', '.');
  git('commit', '-qm', 'one');
  const record = { commit: git('rev-parse', 'HEAD'), date: '2026-01-01' };
  const check = (overrides = {}) => checkSync({ record: { ...record, ...overrides }, cwd, sources: ['DESIGN.md'] });

  write('other.md', 'two');
  assert.match(message(check()), /published copy is current/);
  write('DESIGN.md', 'two');
  assert.deepEqual(check().changed, ['DESIGN.md']);
  assert.match(message(check()), /WARNING: the published design system is out of date/);
  assert.match(message(check({ commit: 'f'.repeat(40) })), /could not check/);
});
