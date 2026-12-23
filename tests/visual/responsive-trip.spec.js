const { test, expect } = require('@playwright/test');
const { registerStableNetwork, openTripSheet } = require('./test-helpers');
const homes = require('../../src/_data/properties-fallback.json');
const presentation = require('../../src/_data/propertyPresentation');
const resize = (page, width) => page.setViewportSize({ width, height: 900 });
const trip = '?arrive=2027-01-29&depart=2027-02-25&guests=';

test.beforeEach(async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-12-17T16:00:00Z'));
  await page.route('**/booking-availability?*', r => r.fulfill({ json: {
    ok: true, days: [], homes: homes.map(({slug}) => ({slug, bookable:true}))
  }}));
  await page.route('**/dockside-quote?*', r => r.fulfill({ json: {total: 1450, beforeTax: 1300} }));
});

for (const {slug, listingId} of homes) {
  test(slug + ' preserves the quoted stay across the phone boundary', async ({ page, isMobile }) => {
    const guests = isMobile ? '4' : '1';
    await page.goto('/properties/' + slug + '/' + trip + guests);
    const form = page.locator('form[data-booking-url]');
    await expect(form).toHaveAttribute('data-availability-state', 'open');
    for (const width of (isMobile ? [375,701,700,1024,390] : [1440,700,768,430,1280])) {
      await resize(page, width);
      const phone = width <= 700;
      // The booking-first phone bar leads with the total including taxes.
      const price = phone && presentation[slug].phoneBookingFirst ? '$1,450' : '$1,300';
      await expect(page.locator(phone ? '.g-mobile-dates strong' : '#booking h2')).toContainText(price);
      const link = page.locator(phone ? '[data-placement="property_mobile_booking"]' : '[data-property-checkout]');
      await expect(phone ? link : form.locator('button[data-booking-action]')).toBeVisible();
      const href = new URL(await link.getAttribute('href'));
      expect(href.pathname).toBe('/checkout/' + listingId);
      expect(['start','end','numberOfGuests'].map(k => href.searchParams.get(k))).toEqual(['2027-01-29','2027-02-25',guests]);
    }
  });
}

for (const path of ['/', '/properties/', '/properties/dockside-dreams/']) {
  test('resize with an open keyboard calendar on ' + path, async ({page}) => {
    await resize(page, 1280);
    await page.goto(path + trip + '1');
    await page.locator('.search-date,.g-dates-hit').nth(1).click();
    const day = page.locator('[data-date="2027-02-24"]');
    await expect(day).toBeVisible();
    await day.focus();
    await expect(day).toBeFocused();
    for (const width of [700, 701, 390, 1440]) {
      await resize(page, width);
      await expect(page.locator('.g-sheet-save')).toHaveText(width <= 700 ? 'Save' : 'Apply dates');
      await expect(day).toBeFocused();
      await expect(day).toBeInViewport();
    }
    await day.press('Enter');
    await page.click('.g-sheet-save');
    if (path === '/properties/') await page.click('#catalog-trip-form [type=submit]');
    await expect(page).toHaveURL(/arrive=2027-01-29&depart=2027-02-24&guests=1/);
  });
}

for (const path of ['/', '/properties/']) {
  test('phone trip edits survive both breakpoint crossings on ' + path, async ({page}) => {
    await resize(page, 390);
    await page.goto(path);
    await openTripSheet(page);
    const prefix = path === '/' ? '#home-trip-' : '#trip-';
    await page.fill(prefix + 'arrive', '2027-01-29');
    await page.fill(prefix + 'depart', '2027-02-25');
    await page.selectOption(prefix + 'guests', '1');
    await resize(page, 701);
    await expect(page.locator('dialog[data-trip-sheet]')).toBeHidden();
    await expect(page.locator(prefix + 'guests')).toBeVisible();
    await expect(page.locator(prefix + 'guests')).toHaveValue('1');
    await page.selectOption(prefix + 'guests', '4');
    await resize(page, 700);
    await expect(page.locator('.ts-pill').first()).toBeVisible();
    await openTripSheet(page);
    await expect(page.locator(prefix + 'arrive')).toHaveValue('2027-01-29');
    await expect(page.locator(prefix + 'depart')).toHaveValue('2027-02-25');
    await expect(page.locator(prefix + 'guests')).toHaveValue('4');
    await page.click('dialog[data-trip-sheet] button[type=submit]');
    await expect(page).toHaveURL(/arrive=2027-01-29&depart=2027-02-25&guests=4/);
  });
}
