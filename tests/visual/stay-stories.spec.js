const { test, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');
const stories = require('../../src/_data/stayStories.json');

async function checkFilm(page, slug, story, mobile, testInfo) {
  const requests = [];
  page.on('request', r => { if (r.url().includes('/assets/media/')) requests.push(r.url()); });
  await page.goto(`/properties/${slug}/`);
  await page.waitForLoadState('networkidle');
  if (mobile) expect(requests).toEqual([]);
  await expect(page.locator('#stay-story-title')).toHaveText(story.heading);
  const film = page.locator('#stay-story-film');
  await film.scrollIntoViewIfNeeded();
  await expect(film).toHaveAttribute('poster', `/assets/media/${story.mediaDir}/${mobile ? 'portrait' : 'cinema'}-poster.jpg`);
  await expect.poll(() => requests.some(url => url.endsWith('.mp4'))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath(`${slug}.png`) });
  await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
  await expect.poll(() => film.evaluate(v => !v.paused && v.currentTime > 0)).toBe(true);
  await expect(film).toHaveAttribute('src', `/assets/media/${story.mediaDir}/stay-story-${mobile ? 'portrait-mobile' : 'cinema-web'}.mp4`);
  expect(requests.every(url => url.includes(`/assets/media/${story.mediaDir}/`))).toBe(true);
  // Keep every film at normal speed until Chromium reports its native end.
  await expect(film).toHaveJSProperty('playbackRate', 1);
  await expect(page.getByRole('button', { name: 'Replay stay story', exact: true })).toBeVisible({ timeout: 20000 });
  await expect(film).toHaveJSProperty('ended', true);
  await page.getByRole('button', { name: 'Replay stay story', exact: true }).click();
  await expect.poll(() => film.evaluate(v => !v.paused && v.currentTime > 0 && v.currentTime < 5)).toBe(true);
}

// A 15-second film spends most of its test playing. Overlap up to four films
// per worker, with separate cookies, storage and intercepted requests per home.
const homes = Object.entries(stories);
const batchSize = 4;
for (let offset = 0; offset < homes.length; offset += batchSize) {
  const group = homes.slice(offset, offset + batchSize);
  const names = group.map(([slug]) => slug).join(', ');
  test(`normal playback and replay: ${names}`, async ({ browser, baseURL, isMobile }, testInfo) => {
    const results = await Promise.allSettled(group.map(([slug, story]) =>
      test.step(slug, async () => {
        // browser.newContext inherits the project's device and viewport options.
        const context = await browser.newContext({ baseURL });
        try {
          await checkFilm(await context.newPage(), slug, story, isMobile, testInfo);
        } finally {
          await context.close();
        }
      })
    ));
    const failures = results.flatMap((result, index) =>
      result.status === 'rejected' ? [new Error(`${group[index][0]}: ${result.reason}`)] : []
    );
    if (failures.length) throw new AggregateError(failures, failures.map(e => e.message).join('\n'));
  });
}

test('a stalled film offers a retry that can play', async ({ page }, testInfo) => {
  test.setTimeout(35_000);
  const mobile = testInfo.project.name.includes('mobile');
  const filmUrl = `**/assets/media/river-house/stay-story-${mobile ? 'portrait-mobile' : 'cinema-web'}.mp4`;
  let releaseStalledRequest;
  let firstRequest = true;
  await page.route(filmUrl, async route => {
    if (!firstRequest) return route.continue();
    firstRequest = false;
    await new Promise(resolve => { releaseStalledRequest = resolve; });
    await route.abort().catch(() => {});
  });

  await page.goto('/properties/river-house/');
  await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Retry stay story', exact: true })).toBeVisible({ timeout: 16_000 });
  await expect(page.locator('.story-player-status')).toContainText('Tap to retry');

  releaseStalledRequest();
  await page.getByRole('button', { name: 'Retry stay story', exact: true }).click();
  await expect.poll(() => page.locator('#stay-story-film').evaluate(v => !v.paused && v.currentTime > 0)).toBe(true);
});

test('a film that stops buffering after it starts offers a retry', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'Exercises the reported phone format');
  test.setTimeout(35_000);
  const videoBytes = fs.readFileSync(path.resolve(__dirname, '../../src/assets/media/river-house/stay-story-portrait-mobile.mp4'));
  let firstRequest = true;
  let releaseStalledRequest;
  await page.route('**/assets/media/river-house/stay-story-portrait-mobile.mp4', async route => {
    if (firstRequest) {
      firstRequest = false;
      const end = 300_000;
      return route.fulfill({
        status: 206,
        contentType: 'video/mp4',
        headers: { 'accept-ranges': 'bytes', 'content-range': `bytes 0-${end - 1}/${videoBytes.length}` },
        body: videoBytes.subarray(0, end),
      });
    }
    await new Promise(resolve => { releaseStalledRequest = resolve; });
    await route.abort().catch(() => {});
  });

  try {
    await page.goto('/properties/river-house/?sv_developer=1');
    await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
    await expect.poll(() => page.locator('#stay-story-film').evaluate(v => v.currentTime)).toBeGreaterThan(0.4);
    await expect(page.getByRole('button', { name: 'Retry stay story', exact: true })).toBeVisible({ timeout: 18_000 });
  } finally {
    if (releaseStalledRequest) releaseStalledRequest();
  }
});

test('a slow film keeps loading while its buffer grows', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name.includes('mobile');
  const filmUrl = `**/assets/media/river-house/stay-story-${mobile ? 'portrait-mobile' : 'cinema-web'}.mp4`;
  let releaseStalledRequest;
  await page.clock.install();
  await page.route(filmUrl, async route => {
    await new Promise(resolve => { releaseStalledRequest = resolve; });
    await route.abort().catch(() => {});
  });

  try {
    await page.goto('/properties/river-house/?sv_developer=1');
    const requested = page.waitForRequest(filmUrl);
    await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
    await requested;
    await page.clock.fastForward(11_000);
    await page.locator('#stay-story-film').evaluate(v => {
      Object.defineProperty(v, 'buffered', { configurable: true, get: () => ({ length: 1, end: () => 1 }) });
      v.dispatchEvent(new Event('progress'));
    });
    await page.clock.fastForward(2_000);
    await expect(page.getByRole('button', { name: 'Loading stay story', exact: true })).toBeVisible();
    await page.clock.fastForward(10_100);
    await expect(page.getByRole('button', { name: 'Retry stay story', exact: true })).toBeVisible();
  } finally {
    if (releaseStalledRequest) releaseStalledRequest();
  }
});
