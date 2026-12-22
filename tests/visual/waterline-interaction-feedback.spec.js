const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');

test('pointer presses respond without changing the booking destination or reduced-motion layout', async ({ page }) => {
  await registerStableNetwork(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  // The phone homepage hides the header button; the owner button is the visible linked button there.
  const header = page.locator('.g-header-actions .g-button');
  const button = (await header.isVisible()) ? header : page.locator('.g-home-owners .g-button');
  await button.scrollIntoViewIfNeeded();
  const destination = await button.getAttribute('href');
  const bounds = await button.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect.poll(() => button.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBeLessThan(1);
  await page.mouse.move(1, 1);
  await page.mouse.up();
  await expect(button).toHaveAttribute('href', destination);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  expect(await button.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBe(1);
  await page.mouse.move(1, 1);
  await page.mouse.up();
});

test('keyboard card focus stays visible without lifting or enlarging the card', async ({ page, isMobile }) => {
  await registerStableNetwork(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.mouse.move(1, 1);
  const cards = page.locator('[data-home-deck] .g-postcard');
  await expect(cards).toHaveCount(8);
  await page.locator('[data-ts-filter]').last().focus();
  for (const card of await cards.all()) {
    const photoLink = card.locator('a').first();
    const explore = card.locator('[data-deck-explore]');
    await expect(photoLink).toHaveAttribute('href', /^\/properties\/.+/);
    await expect(explore).toHaveAttribute('href', await photoLink.getAttribute('href'));
    const resting = await card.evaluate(node => getComputedStyle(node).transform);
    const controls = [photoLink, card.locator('[data-ts-strip]')];
    if (isMobile) controls.push(explore);
    controls.push(card.locator('.home-heart'));
    if (!isMobile) controls.push(...await card.locator('.photo-step').all());
    for (const control of controls) {
      await page.keyboard.press('Tab');
      await expect(control).toBeFocused();
      await expect(control).toBeVisible();
      await expect(control).not.toHaveCSS('outline-style', 'none');
      await expect.poll(() => control.evaluate(node => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThanOrEqual(2);
      await expect(card).toHaveCSS('transform', resting);
      expect(await card.evaluate(node => node.getAnimations().length)).toBe(0);
    }
  }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Compare our homes' })).toBeFocused();
});


test('touch presses show feedback before release', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-chromium', 'Touch viewport');
  await registerStableNetwork(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  // The phone homepage hides the header button; the owner button is the visible linked button there.
  const header = page.locator('.g-header-actions .g-button');
  const button = (await header.isVisible()) ? header : page.locator('.g-home-owners .g-button');
  await button.scrollIntoViewIfNeeded();
  const bounds = await button.boundingBox();
  const input = await context.newCDPSession(page);
  await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }] });
  await expect.poll(() => button.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBeLessThan(1);
  await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 1, y: 1 }] });
  await expect.poll(() => button.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBe(1);
  await input.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect.poll(() => button.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).a)).toBe(1);
});
