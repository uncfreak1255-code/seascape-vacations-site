const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');

test('Eleventy copies only files selected by a brace filter', async (t) => {
  const eleventyRequire = createRequire(require.resolve('@11ty/eleventy'));
  const copy = eleventyRequire('@11ty/recursive-copy');
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'eleventy-copy-'));
  t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const source = path.join(temp, 'source');
  const output = path.join(temp, 'output');
  await fs.mkdir(source);
  for (const name of ['a.txt', 'b.txt', 'c.txt']) {
    await fs.writeFile(path.join(source, name), name);
  }

  await copy(source, output, { filter: '{a,b}.txt' });
  assert.deepEqual((await fs.readdir(output)).sort(), ['a.txt', 'b.txt']);
});
