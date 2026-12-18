const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');
const homes = require('../../src/_data/properties-fallback.json');
test.beforeEach(async ({page, isMobile}) => {
  test.skip(isMobile);
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-12-17T16:00:00Z'));
  await page.route('**/booking-availability?*', route => route.fulfill({json:{
    ok:true, days:[], homes:homes.map(({slug})=>({slug, bookable:false, reason:'booked'}))
  }}));
});

test('a previous long stay does not become a new solo search', async ({page}) => {
  await page.goto('/properties/?arrive=2027-01-29&depart=2027-02-25#catalog-heading');
  await expect(page.locator('#change-empty-dates')).toBeVisible();
  await page.locator('#change-empty-dates').click();
  await expect(page.locator('.g-cal-month:visible')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await page.goto('/');
  await expect(page.locator('.trip-resume')).toContainText('Jan 29');
  await page.selectOption('#home-trip-guests','1');
  await page.click('#home-trip button[type=submit]');
  await expect(page).toHaveURL(/properties\/?\?guests=1#catalog-heading$/);
  await expect(page.locator('#trip-arrive')).toHaveValue('');
  await expect(page.locator('#trip-guests')).toHaveValue('1');
  await expect(page.locator('#trip-guests')).toBeInViewport();
});

for(const path of ['/', '/properties/', '/properties/dockside-dreams/']) {
  test('edit departure and retain arrival on '+path, async ({page})=>{
    const property = path.includes('dockside-dreams');
    if (property) {
      await page.route('**/booking-availability?*', route => route.fulfill({json:{
        ok:true, days:[], homes:[{slug:'dockside-dreams', bookable:true}]
      }}));
    }
    await page.goto(path+'?arrive=2027-01-29&depart=2027-02-25&guests=1');
    const buttons=page.locator('.search-date,.g-dates-hit');
    await buttons.nth(1).click();
    await expect(page.locator('.g-cal-month:visible')).toHaveCount(2);
    await page.click('[data-date="2027-02-24"]');
    await page.click('.g-sheet-save');
    if(path==='/properties/') await page.click('#catalog-trip-form [type=submit]');
    await expect(page).toHaveURL(/arrive=2027-01-29&depart=2027-02-24&guests=1/);
    if (property) {
      await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state','open');
      const url = new URL(await page.locator('[data-property-checkout]').getAttribute('href'));
      expect(url.pathname).toBe('/checkout/206016');
      expect(url.searchParams.get('start')).toBe('2027-01-29');
      expect(url.searchParams.get('end')).toBe('2027-02-24');
      expect(url.searchParams.get('numberOfGuests')).toBe('1');
      await expect(page.locator('#booking [data-trip-summary]')).toContainText(/1 guest$/);
    }
    await buttons.first().click();
    await page.getByRole('button',{name:'Next month'}).click();
    await expect(page.locator('.g-cal-month:visible h3').first()).toHaveText('February 2027');
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/depart=2027-02-24/);
  });
}

test('flexible search clears both date buttons without losing the guest', async ({page})=>{
  await page.goto('/properties/?arrive=2027-01-29&depart=2027-02-25&guests=1#catalog-heading');
  await page.click('#flex-empty-dates');
  await expect(page.locator('.search-date').first()).toHaveAccessibleName('Arrival: Add date');
  await expect(page.locator('.search-date').last()).toHaveAccessibleName('Departure: Add date');
  await expect(page.locator('#trip-guests')).toHaveValue('1');
  await expect(page.locator('.catalog-card:visible')).toHaveCount(homes.length);
  await expect(page).toHaveURL(/properties\/?\?guests=1/);
});
