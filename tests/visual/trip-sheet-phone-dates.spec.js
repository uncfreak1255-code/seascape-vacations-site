const { test, expect } = require('@playwright/test');
const { openTripSheet, registerStableNetwork } = require('./test-helpers');

async function dateFit(page, selector) {
  return page.locator(selector).evaluate((input) => {
    const cs = getComputedStyle(input);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const textW = ctx.measureText('mm/dd/yyyy').width;
    const icon = input.getBoundingClientRect();
    // Native date fields keep a calendar control on the right. 28px covers that
    // control plus a little inset so a clipped last "y" fails this check.
    const chrome = 28;
    const inner = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return {
      fontSize: cs.fontSize,
      textW,
      inner,
      chrome,
      width: icon.width,
      fits: inner >= textW + chrome,
    };
  });
}

for (const route of [
  { path: '/?visual-test=1', arrive: '#home-trip-arrive', depart: '#home-trip-depart' },
  { path: '/properties/?visual-test=1', arrive: '#trip-arrive', depart: '#trip-depart' },
]) {
  test(`trip sheet date placeholders stay fully visible at 320px on ${route.path}`, async ({ page }) => {
    await registerStableNetwork(page);
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(route.path);
    await openTripSheet(page);
    await expect(page.locator('dialog[data-trip-sheet]')).toBeVisible();

    const arrive = await dateFit(page, route.arrive);
    const depart = await dateFit(page, route.depart);
    expect(arrive.fontSize, 'phone date fields stay 16px so iOS does not zoom').toBe('16px');
    expect(arrive.fits, `arrival mm/dd/yyyy ${arrive.textW}px + calendar ${arrive.chrome}px needs more than ${arrive.inner}px`).toBe(true);
    expect(depart.fits, `departure mm/dd/yyyy ${depart.textW}px + calendar ${depart.chrome}px needs more than ${depart.inner}px`).toBe(true);
  });
}

test('trip sheet keeps arrival and departure side by side at 375px', async ({ page }) => {
  await registerStableNetwork(page);
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto('/?visual-test=1');
  await openTripSheet(page);
  const arrive = await page.locator('#home-trip-arrive').boundingBox();
  const depart = await page.locator('#home-trip-depart').boundingBox();
  expect(arrive).toBeTruthy();
  expect(depart).toBeTruthy();
  expect(Math.abs(arrive.y - depart.y)).toBeLessThan(2);
  expect(depart.x).toBeGreaterThan(arrive.x + arrive.width - 1);
});
