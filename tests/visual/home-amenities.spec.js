const {test, expect} = require('@playwright/test');
const homes = require('../../src/_data/properties-fallback.json');
const {propertyAmenityItems} = require('../../scripts/property-amenity-items');

for (const home of homes) {
  test(home.slug + ' amenity search keeps the selected stay and handoff', async ({page}) => {
    await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
    await page.route('**/booking-availability?*', r => r.fulfill({json:{
      ok:true, homes:[{slug:home.slug,bookable:true}]
    }}));
    await page.route('**/dockside-quote?*', r => r.fulfill({json:{total:1234.56,beforeTax:1100}}));
    await page.goto('/properties/' + home.slug + '/?arrive=2027-06-21&depart=2027-06-28&guests=1');
    const link = page.locator('[data-property-checkout]');
    await expect(link).toHaveAttribute('href', /numberOfGuests=1(&|$)/);
    const href = await link.getAttribute('href');
    const count = propertyAmenityItems(home).length;
    const trigger = page.locator('.g-amenities-all');
    await expect(trigger).toHaveText('Show all ' + count + ' amenities');
    await expect(page.locator('.amenity-fallback summary')).toBeHidden();
    await trigger.click();
    const dialog = page.locator('#g-sheet-info');
    await expect(dialog.locator('li:visible')).toHaveCount(count);
    await expect(dialog.locator('li svg')).toHaveCount(count);
    const field = dialog.getByRole('searchbox');
    await field.fill('pool');
    await expect(dialog.locator('li:visible').filter({hasNotText:/pool/i})).toHaveCount(0);
    await field.fill('wi-fi');
    await expect(dialog.locator('li:visible')).toHaveCount(1);
    await field.fill('xyzzy');
    await expect(dialog.getByRole('status')).toContainText('No matches');
    await field.fill('');
    await expect(dialog.locator('li:visible')).toHaveCount(count);
    await page.setViewportSize({width:page.viewportSize().width > 700 ? 390 : 1280,height:850});
    await dialog.getByRole('button',{name:'Close'}).click();
    await expect(trigger).toBeFocused();
    await expect(link).toHaveAttribute('href',href);
    await expect(page.locator('.g-booking-fine')).toContainText('7 nights · 1 guest · $1,234.56');
  });
}

test.describe('without scripts', () => {
  test.use({javaScriptEnabled:false});
  test('amenities remain readable', async ({page}) => {
    await page.goto('/properties/dockside-dreams/');
    await page.locator('.amenity-fallback summary').click();
    await expect(page.locator('.amenity-fallback')).toContainText('No fishing from the dock.');
    await expect(page.locator('.amenity-fallback li').last()).toBeVisible();
  });
});
