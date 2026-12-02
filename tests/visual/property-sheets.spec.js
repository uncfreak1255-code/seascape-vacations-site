const { test, expect } = require('@playwright/test');

// Phone sheets on a home's page: amenity list, dates calendar. Availability itself is guest.js's job and is skipped in visual-test mode.
test.beforeEach(async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'phone only');
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
});

test('the amenity sheet lists every amenity and closes with Escape', async ({ page }) => {
  const total = await page.locator('[data-amenity-list] .g-amenity').count();
  expect(total).toBeGreaterThan(6);
  await expect(page.locator('[data-amenity-list] .g-amenity:visible')).toHaveCount(6);
  await page.locator('.g-amenities-all').scrollIntoViewIfNeeded();
  await page.locator('.g-amenities-all').click();
  const sheet = page.locator('#g-sheet-info');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-amenity:visible')).toHaveCount(total);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('the dates calendar fills the booking fields and the bottom bar', async ({ page }) => {
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-dates');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-in date');
  await expect(sheet.locator('.g-sheet-save')).toBeEnabled();
  const days = sheet.locator('.g-cal-day:not([disabled])');
  await days.nth(10).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-out date');
  await expect(sheet.locator('.g-sheet-save')).toBeDisabled();
  await days.nth(14).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('4 nights');
  const picked = await sheet.locator('.g-cal-day[aria-pressed="true"]').evaluateAll(nodes => nodes.map(node => node.dataset.date));
  await sheet.locator('.g-sheet-save').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.g-arrive')).toHaveValue(picked[0]);
  await expect(page.locator('.g-depart')).toHaveValue(picked[1]);
  await expect(page.locator('.g-mobile-booking [data-mobile-trip]')).toContainText('–');
});
