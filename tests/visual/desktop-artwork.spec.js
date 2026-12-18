const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');
const resize = (page, width) => page.setViewportSize({ width, height: 900 });

for (const path of ['/', '/properties/']) {
  test('desktop artwork stays off phones on ' + path, async ({page}) => {
    await registerStableNetwork(page);
    await page.goto(path);
    for (const width of [375,390,430,700,701,768,1024,1280,1440,1920,390]) {
      await resize(page, width);
      const art = page.locator('.desktop-clay:visible');
      if (width <= 700) await expect(art).toHaveCount(0);
      else expect(await art.count()).toBeGreaterThan(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test('listing artwork follows the same phone boundary as the booking controls', async ({page}) => {
  await registerStableNetwork(page);
  await page.goto('/properties/dockside-dreams/');
  for (const width of [375,390,430,700,701,768,1024,1280,1440,1920,390]) {
    await resize(page, width);
    const size = width <= 700 ? '56px' : '40px';
    const art = page.locator('.g-highlight-clay').first();
    await expect(art).toHaveCSS('width', size);
    await expect(art).toHaveCSS('height', size);
    await expect(page.locator('.g-mobile-booking')).toBeVisible({visible: width <= 700});
  }
});
