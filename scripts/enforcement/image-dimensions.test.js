const test = require('node:test');
const assert = require('node:assert/strict');
const { imageDimensions } = require('../images/dimensions');

test('lazy local photos reserve their actual ratio without touching script examples', async () => {
  const tag = '<img loading="lazy" src="/images/homes/coastal-stay/08.webp" alt="Game room">';
  const input = `<head></head>${tag}<script>const example='${tag}';</script><!-- ${tag} -->`;
  const result = await imageDimensions(input, 'page.html');
  assert.ok(result.includes('<img loading="lazy" src="/images/homes/coastal-stay/08.webp" alt="Game room" width="1400" height="933">'));
  assert.ok(result.includes(`<script>const example='${tag}';</script>`));
  assert.ok(result.includes(`<!-- ${tag} -->`));
  assert.equal(await imageDimensions(result, 'page.html'), result);
});

test('declared crops and remote photos are preserved', async () => {
  const input = '<img src="/images/homes/coastal-stay/08.webp" width="400" height="400"><img src="https://example.com/photo.jpg">';
  assert.equal(await imageDimensions(input, 'page.html'), input);
  assert.equal(await imageDimensions(input, 'feed.json'), input);
});
