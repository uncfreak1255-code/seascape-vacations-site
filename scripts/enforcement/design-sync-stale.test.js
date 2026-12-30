const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { recordableRevision, cleanRevision, bundleSources, checkSync, mergedCommit, message } = require('../design/design-sync/stale-check');

const root = path.resolve(__dirname, '../..');
// A git hook sets GIT_DIR and friends, which would point the temp repo below at this one.
for (const name of Object.keys(process.env)) if (name.startsWith('GIT_')) delete process.env[name];

test('every watched source exists and covers the rules, sheets, linked docs and partials', () => {
  const sources = bundleSources();
  for (const rel of sources) assert.ok(fs.existsSync(path.join(root, rel)), `Watched source missing: ${rel}`);
  for (const rel of ['DESIGN.md', 'CONTENT.md', 'src/css/guest.css', 'src/css/trip-sheet-cards.css', 'docs/design/component-patterns.md', 'docs/design/explored-concepts.md', 'src/_includes/partials/guest-header.njk']) {
    assert.ok(sources.includes(rel), `Not watched: ${rel}`);
  }
});

test('every repo file the build opens is watched', () => {
  // Runs the real build with file reads recorded, so a new input cannot be left unwatched.
  const out = '.design-sync/stale-inputs-test';
  const log = path.join(root, out, '..', 'stale-inputs-test.log');
  const hook = path.join(root, 'scripts/enforcement/fixtures/record-file-reads.js');
  fs.mkdirSync(path.dirname(log), { recursive: true });
  fs.rmSync(log, { force: true });
  const built = spawnSync(process.execPath, ['--require', hook, 'scripts/design/design-sync/build.js', '--out', out], {
    cwd: root, encoding: 'utf8', env: { ...process.env, READS_LOG: log }
  });
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const opened = [...new Set(fs.readFileSync(log, 'utf8').split('\n').filter(Boolean))]
    .map((file) => path.relative(root, file))
    .filter((rel) => /^(src|docs|scripts|images)\/|^[A-Z]+\.md$/.test(rel) && !rel.includes('node_modules/') && !rel.endsWith('fixtures/record-file-reads.js'));
  assert.ok(opened.length > 50, `Only ${opened.length} reads recorded; the hook is broken`);
  const sources = bundleSources();
  const missed = opened.filter((rel) => !sources.some((source) => rel === source || rel.startsWith(`${source}/`)));
  assert.deepEqual(missed, []);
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
  git('init', '-q', '-b', 'main');
  write('DESIGN.md', 'one');
  write('other.md', 'one');
  git('add', '.');
  git('commit', '-qm', 'one');
  const record = { commit: git('rev-parse', 'HEAD'), date: '2026-01-01' };
  const check = (overrides = {}) => checkSync({ record: { ...record, ...overrides }, cwd, sources: ['DESIGN.md'] });

  // Only a commit on origin/main may be recorded as published.
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.equal(mergedCommit(record.commit.slice(0, 8), cwd), record.commit);
  const manifest = { commit: record.commit.slice(0, 8), cleanRevision: cleanRevision(cwd) };
  const recordable = (data = manifest) => recordableRevision(data, cwd);
  assert.equal(recordable(), record.commit);
  assert.equal(recordable({ ...manifest, cleanRevision: null }), null);
  git('switch', '-qc', 'feature');
  assert.equal(cleanRevision(cwd), null);
  assert.equal(recordable(), null);
  git('switch', '--detach', '-q', 'origin/main');
  assert.equal(recordable(), record.commit);
  git('switch', '-q', 'main');
  write('other.md', 'dirty');
  assert.equal(recordable(), null);
  write('other.md', 'one');
  write('extra.md', 'untracked');
  assert.equal(recordable(), null);
  fs.unlinkSync(path.join(cwd, 'extra.md'));
  assert.equal(recordable(), record.commit);
  write('DESIGN.md', 'dirty');
  assert.equal(recordable(), null);
  write('DESIGN.md', 'one');
  git('commit', '-q', '--allow-empty', '-m', 'unmerged');
  assert.equal(recordable(), null);
  assert.equal(mergedCommit('HEAD', cwd), null);

  write('other.md', 'two');
  assert.match(message(check()), /published copy is current/);
  write('DESIGN.md', 'two');
  assert.deepEqual(check().changed, ['DESIGN.md']);
  assert.match(message(check()), /WARNING: the published design system is out of date/);
  assert.match(message(check({ commit: 'f'.repeat(40) })), /could not check/);
});

test('the release gate prints the warning', () => {
  const gate = fs.readFileSync(path.join(root, 'scripts/enforcement/verify-release.js'), 'utf8');
  assert.match(gate, /run\("node", \["scripts\/design\/design-sync\/stale-check\.js"\]\)/);
});
