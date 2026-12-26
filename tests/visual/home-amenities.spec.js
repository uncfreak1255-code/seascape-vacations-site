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
    await expect(page.locator('.g-highlights li')).toHaveCount(4);
    await expect(page.locator('[data-amenity-list] > li')).toHaveCount(8);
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
    await expect(page.locator('.g-booking-fine')).toContainText('7 nights · 1 guest · Cleaning and required fees included.');
    await expect(page.locator('#booking h2')).toContainText('$1,234.56 Total with taxes');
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

test('keyboard date stays visible across the booking sidebar breakpoint', async ({page}) => {
    const resize = (page, width) => page.setViewportSize({width, height:900});
    const trip = '?arrive=2027-01-29&depart=2027-02-25&guests=';
    await page.clock.setFixedTime(new Date('2026-12-17T16:00:00Z'));
    await page.route('**/booking-availability?*', r => r.fulfill({json:{ok:true,days:[],homes:[]}}));
    await page.route('**/dockside-quote?*', r => r.fulfill({json:{total:1450,beforeTax:1300}}));
    await resize(page, 1280);
    await page.goto('/properties/dockside-dreams/' + trip + '1');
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
    await expect(page).toHaveURL(/arrive=2027-01-29&depart=2027-02-24&guests=1/);
  });

for (const reducedMotion of ['reduce', 'no-preference']) {
  test('amenity dialog returns to the same place with ' + reducedMotion, async ({page}) => {
    await page.emulateMedia({reducedMotion});
    await page.goto('/properties/dockside-dreams/');
    const trigger = page.locator('.g-amenities-all');
    await trigger.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}));
    await trigger.focus();
    const scroll = await page.evaluate(() => {
      window.sheetMotion = [];
      document.addEventListener('transitionrun', event => {
        if (event.target.id === 'g-sheet-info' && !event.pseudoElement)
          window.sheetMotion.push(event.propertyName);
      });
      return window.scrollY;
    });
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', {name:'What this place offers'});
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', {name:'Close'})).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('searchbox')).toBeFocused();
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const opening = await page.evaluate(() => window.sheetMotion.splice(0));
    if (reducedMotion === 'reduce') expect(opening).not.toContain('transform');
    else {
      expect(opening).toContain('transform');
      expect(opening.includes('opacity')).toBe(page.viewportSize().width > 700);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#g-sheet-info')).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(scroll, 0);
    const closing = await page.evaluate(() => window.sheetMotion);
    expect(closing.includes('transform')).toBe(reducedMotion === 'no-preference');
  });
}

test('four named highlights fit each home across the sidebar breakpoint', async ({page}, testInfo) => {
  test.skip(testInfo.project.name.includes('mobile'), 'one resize sweep across both layouts');
  test.setTimeout(90000);
  for (const home of homes) {
    await page.goto('/properties/' + home.slug + '/');
    const grid = page.getByRole('list', {name:'Home highlights'});
    const rows = grid.getByRole('listitem');
    await expect(rows).toHaveText(require('../../scripts/property-amenity-items').propertyHighlights(home).map(r=>r.title));
    await grid.evaluate(async el => {
      await document.fonts.ready;
      await Promise.all([...el.querySelectorAll('img')].map(img => img.decode()));
    });
    await expect(grid.locator('img[alt=""]')).toHaveCount(4);
    for (const width of [375,390,430,700,701,768,1024,1050,1280,1440,1920]) {
      await page.setViewportSize({width,height:860});
      const layout = await grid.evaluate(el => ({
        columns: new Set([...el.children].map(li => li.offsetLeft)).size,
        clipped: [el, ...el.children].some(node => node.scrollWidth > node.clientWidth + 1) ||
          el.getBoundingClientRect().right > innerWidth + 1
      }));
      expect(layout, home.slug + ' ' + width).toEqual({columns:width >= 1050 ? 4 : 2,clipped:false});
    }
  }
});
