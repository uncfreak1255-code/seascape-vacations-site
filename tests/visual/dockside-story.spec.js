const { test, expect } = require('@playwright/test');

test('Dockside prepares its visible story and plays the matching format', async ({ page }, testInfo) => {
  const media = [];
  page.on('request', request => {
    if (request.url().includes('/assets/media/dockside/')) media.push(request.url());
  });
  await page.goto('/properties/dockside-dreams/');
  await page.waitForLoadState('networkidle');
  const mobile = testInfo.project.name.includes('mobile');
  if (mobile) expect(media).toEqual([]);
  const film = page.locator('#stay-story-film');
  await film.scrollIntoViewIfNeeded();
  await expect(film).toHaveAttribute('poster', new RegExp(mobile ? '/portrait-poster.jpg$' : '/cinema-poster.jpg$'));
  await expect.poll(() => media.some(url => url.endsWith('.mp4'))).toBe(true);
  await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
  await expect.poll(() => film.evaluate(video => !video.paused && video.currentTime > 0)).toBe(true);
  await expect(film).toHaveAttribute('src', new RegExp(mobile ? 'portrait-mobile.mp4$' : 'cinema-web.mp4$'));
});

test('Dockside reviews preserve content and navigate both directions', async ({ page }, testInfo) => {
  await page.goto('/properties/dockside-dreams/#reviews');
  await expect(page.locator('#review-track figure')).toHaveCount(3);
  // A phone swipes the cards like a booking app; the arrows show on a larger screen.
  const next = page.locator('.review-controls button[aria-label="Next review"]');
  await expect(page.locator('.review-controls button[aria-label="Previous review"]')).toBeDisabled();
  if (testInfo.project.name.includes('mobile')) await page.locator('#review-track').press('ArrowRight');
  else await next.click();
  await expect(page.locator('.review-count')).toHaveText('02 / 03');
  await page.locator('#review-track').press('End');
  await expect(page.locator('.review-count')).toHaveText('03 / 03');
  await expect(next).toBeDisabled();
  await page.locator('#review-track').press('Home');
  await expect(page.locator('.review-count')).toHaveText('01 / 03');
});

test('other property pages do not load Dockside story assets', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/properties/the-oasis/');
  await page.waitForLoadState('networkidle');
  expect(requests.filter(url => /dockside-story|assets\/media\/dockside/.test(url))).toEqual([]);
});

test('story play click is tracked with the home and placement', async ({ page }) => {
  await page.goto('/properties/dockside-dreams/');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => {
    window.__events = [];
    window.seascapeTrackEvent = (name, payload) => window.__events.push([name, payload]);
  });
  await page.getByRole('button', { name: 'Play stay story', exact: true }).click();
  const hit = await page.evaluate(() => window.__events.find(entry => entry[0] === 'property_story_play_click'));
  expect(hit && hit[1]).toMatchObject({ page_slug: 'dockside-dreams', placement: 'stay_story' });
});

test('rating row matches the home cards: one decimal and the full review total', async ({ page }) => {
  await page.goto('/properties/dockside-dreams/');
  await expect(page.locator('.g-rating-row')).toHaveText(/5\.0\s*114 guest reviews/);
  await expect(page.locator('.g-rating-row')).toHaveAttribute('href', '#reviews');
});
