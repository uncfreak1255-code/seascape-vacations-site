const { test, expect } = require('@playwright/test');

test('Dockside handoff is ready with a pending quote and stale prices disappear on guest change', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  await page.setViewportSize({width:375,height:812});
  await page.route('**/booking-availability?*', r => r.fulfill({json:{
    ok:true, homes:[{slug:'dockside-dreams',bookable:true}]
  }}));
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/dockside-quote?*', async route => {
    if (new URL(route.request().url()).searchParams.get('guests') === '11') {
      await pending;
      return route.fulfill({json:{total:7393.01}});
    }
    return route.fulfill({status:503,body:'{}'});
  });
  const started = page.waitForRequest('**/dockside-quote?*');
  await page.goto('/properties/dockside-dreams/?arrive=2027-06-21&depart=2027-06-28&guests=11', { waitUntil:'domcontentloaded' });
  await started;
  const link = page.locator('[data-placement="property_mobile_booking"]');
  const bar = page.locator('.g-mobile-booking');
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', /checkout\/206016.*numberOfGuests=11/);
  const box = await link.boundingBox();
  release();
  await expect(bar).toContainText('$7,393.01 total');
  expect(await link.boundingBox()).toEqual(box);
  const failed = page.waitForResponse('**/dockside-quote?*');
  await page.locator('form[data-booking-url] .g-guests').selectOption('10',{force:true});
  await failed;
  await expect(bar).not.toContainText('$7,393.01');
  await expect(link).toHaveAttribute('href', /checkout\/206016.*numberOfGuests=10/);
});
