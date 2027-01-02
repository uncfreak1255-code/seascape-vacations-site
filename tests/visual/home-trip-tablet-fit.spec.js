const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');

async function fieldFit(page, selector, sample, chrome) {
  return page.locator(selector).evaluate((field, { sample, chrome }) => {
    const cs = getComputedStyle(field);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const textW = ctx.measureText(sample).width;
    const inner = field.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return { fontSize: cs.fontSize, textW, inner, chrome, fits: inner >= textW + chrome };
  }, { sample, chrome });
}

for (const width of [701, 768, 800]) {
  test(`homepage trip fields keep dates and group size fully visible at ${width}px`, async ({ page }) => {
    await registerStableNetwork(page);
    await page.setViewportSize({ width, height: 1024 });
    await page.goto('/?visual-test=1');
    await expect(page.locator('#home-trip-guests')).toBeVisible();

    const arrive = await fieldFit(page, '#home-trip-arrive', 'mm/dd/yyyy', 24);
    const depart = await fieldFit(page, '#home-trip-depart', 'mm/dd/yyyy', 24);
    const guests = await fieldFit(page, '#home-trip-guests', 'Choose group size', 22);
    expect(arrive.fits, `arrival mm/dd/yyyy ${arrive.textW}px + calendar ${arrive.chrome}px needs more than ${arrive.inner}px`).toBe(true);
    expect(depart.fits, `departure mm/dd/yyyy ${depart.textW}px + calendar ${depart.chrome}px needs more than ${depart.inner}px`).toBe(true);
    expect(guests.fits, `guest label ${guests.textW}px + arrow ${guests.chrome}px needs more than ${guests.inner}px`).toBe(true);
  });
}

test('homepage trip select stays 15px at 1440px', async ({ page }) => {
  await registerStableNetwork(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?visual-test=1');
  await expect(page.locator('#home-trip-guests')).toHaveCSS('font-size', '15px');
});
