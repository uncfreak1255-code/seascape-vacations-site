const { test, expect } = require('@playwright/test');
const properties = require('../../src/_data/properties-fallback.json');
const { guestFirstName } = require('../../scripts/guest-name');
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const eligible = properties.filter(p => p.guestFacts?.reviews.length >= 2 && p.guestFacts.sourceUrl && p.guestFacts.verifiedAt);

for (const property of eligible) {
  test(`${property.slug} sourced reviews retain their content and support carousel navigation`, async ({ page }, testInfo) => {
    await page.goto(`/properties/${property.slug}/#reviews`);
    const track = page.locator('#review-track');
    await expect(track).toBeVisible();
    const reviews = property.guestFacts.reviews;
    await expect(track.locator('figure')).toHaveCount(reviews.length);
    for (const review of reviews) {
      await expect(track).toContainText(review.text);
      const [, year, month] = /^(\d{4})-(\d{2})-\d{2}$/.exec(review.date) || [];
      const humanDate = year ? `${monthNames[Number(month) - 1]} ${year}` : review.date;
      const card = track.locator('figure', { hasText: review.text });
      await expect(card.locator('.g-review-name')).toHaveText(guestFirstName(review.author));
      await expect(card.locator('.g-review-meta')).toContainText(humanDate);
      await expect(card.locator('.g-review-stars')).toHaveAttribute('aria-label', `${review.rating} out of 5 stars`);
      await expect(track).not.toContainText(review.author.split(/\s+/).slice(1).join(' ') || '\u0000');
      if (year) await expect(track).not.toContainText(review.date);
    }
    // A phone swipes the cards like a booking app; the arrows show on a larger screen.
    const phone = testInfo.project.name.includes('mobile');
    const next = page.locator('.review-controls button[aria-label="Next review"]');
    const prev = page.locator('.review-controls button[aria-label="Previous review"]');
    if (phone) {
      await expect(page.locator('.review-controls')).toBeHidden();
      await track.press('ArrowRight');
    } else await next.click();
    await expect(page.locator('.review-count')).toHaveText(`02 / ${String(reviews.length).padStart(2, '0')}`);
    await track.press('End');
    await expect(next).toBeDisabled();
    await track.press('Home');
    await expect(prev).toBeDisabled();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (phone) {
      const box = await track.boundingBox();
      const cdp = await page.context().newCDPSession(page);
      const y = Math.max(100, box.y + Math.min(150, box.height / 2));
      const start = box.x + box.width * 0.85;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: start, y }] });
      for (let step = 1; step <= 8; step++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start - box.width * 0.7 * step / 8, y }] });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(page.locator('.review-count')).not.toHaveText(`01 / ${String(reviews.length).padStart(2, '0')}`);
      await cdp.detach();
    }
    await expect(page.locator('#stay-story')).toHaveCount(1);
  });
}

test('homes without sourced reviews do not load a carousel or Dockside media', async ({ page }) => {
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  for (const p of properties.filter(p => !p.guestFacts?.reviews.length)) {
    await page.goto(`/properties/${p.slug}/`);
    await expect(page.locator('#review-track')).toHaveCount(0);
    await expect(page.locator('#stay-story')).toHaveCount(1);
  }
  expect(requests.filter(url => /property-reviews\.(js|css)|dockside-story|assets\/media\/dockside/.test(url))).toEqual([]);
});
