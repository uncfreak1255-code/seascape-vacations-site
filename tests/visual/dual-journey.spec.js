const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');

test.beforeEach(async ({ page }) => {
  await registerStableNetwork(page);
});

test('saved stays survive a visit to the home without replacing a comparison', async ({ page }) => {
  await page.goto('/properties/?guests=1');
  const first = page.locator('[data-property="dockside-dreams"]');
  await first.locator('.home-heart').click();
  await expect(page.locator('[data-saved-toggle]')).toHaveAccessibleName('Saved (1)');
  await first.locator('[data-compare]').click();
  await page.locator('[data-saved-toggle]').click();
  await expect(page.locator('.catalog-card:visible')).toHaveCount(1);
  await expect(first.locator('[data-compare]')).toHaveAttribute('aria-pressed','true');
  await first.locator('.catalog-title-link').click();
  await expect(page).toHaveURL(/properties\/dockside-dreams\/.*guests=1/);
  await expect(page.locator('.home-heart')).toHaveAttribute('aria-pressed','true');
  await page.locator('.home-heart').click();
  await page.goto('/properties/#saved');
  await expect(page.locator('#catalog-empty-copy')).toContainText('No saved homes');
  await page.locator('[data-saved-toggle]').click();
  await expect(page.locator('.catalog-card:visible')).toHaveCount(8);
});

test('map only navigates matching homes and keeps the trip', async ({ page }) => {
  await page.goto('/properties/?guests=12');
  await page.locator('[data-map-toggle]').click();
  const map = page.locator('#area-map');
  await expect(map.locator('img')).toHaveJSProperty('complete',true);
  await expect.poll(()=>map.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  await map.getByLabel('Next home').click();
  await expect(map.locator('a')).toHaveAttribute('href',/the-oasis.*guests=12/);
  await page.locator('[data-filter="sarasota"]').click();
  await expect(map.locator('a')).toHaveAttribute('href',/sarasota-luxe.*guests=12/);
  await expect(map.getByLabel('Next home')).toBeDisabled();
  await page.locator('[data-filter="pickleball-court"]').click();
  await expect(map).toBeHidden();
  await expect(page.locator('.catalog-card:visible')).toHaveCount(0);
});

test('gallery room filters reset and show only bedroom photos', async ({ page }) => {
  await page.goto('/properties/dockside-dreams/');
  const open = page.locator('[data-open-gallery]');
  await open.click();
  const photos = page.locator('.g-photo-dialog [data-gallery-src]:visible');
  const total = await photos.count();
  await page.getByRole('button',{name:'Bedrooms',exact:true}).click();
  expect(await photos.count()).toBeGreaterThan(0);
  expect(await photos.count()).toBeLessThan(total);
  await page.locator('[data-close-gallery]').click();
  await open.click();
  await expect(photos).toHaveCount(total);
});

test('management navigation reaches existing sections without guest search', async ({page,isMobile})=>{
  await page.goto('/property-management/');
  for (const href of await page.locator('.owner-shortcuts a').evaluateAll(links=>links.map(link=>link.hash))) {
    await expect(page.locator(href)).toHaveCount(1);
  }
  if (isMobile) await page.locator('.g-menu-button').click();
  const nav = page.locator(isMobile ? '#guest-menu' : '.g-nav');
  await expect(nav).toContainText('Book a stay');
  await expect(nav).not.toContainText('Explore the coast');
  await page.locator(isMobile ? '#guest-menu' : '.owner-shortcuts').getByText('Management fees').click();
  await expect(page).toHaveURL(/#how-our-management-fee-works$/);
  await expect(page.locator('#guest-menu')).toBeHidden();
});

test('card strips support desktop arrows and phone swipes without navigating', async ({page,isMobile}) => {
  for (const path of ['/', '/properties/']) {
    await page.goto(path);
    const strip = page.locator('[data-ts-strip]').first();
    await strip.scrollIntoViewIfNeeded();
    if (isMobile) {
      await strip.evaluate(el => { el.scrollLeft = el.clientWidth; });
    } else {
      const card = page.locator('[data-home-slug],.catalog-card').first();
      await card.hover();
      await card.locator('[data-dir="1"]').click();
    }
    await expect.poll(()=>strip.evaluate(el=>Math.round(el.scrollLeft/el.clientWidth))).toBe(1);
    await expect.poll(()=>strip.locator('img').nth(1).evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    expect(new URL(page.url()).pathname).toBe(path);
  }
});

test('saved filter preserves available comparisons when another home is hidden', async ({page}) => {
  const homes = require('../../src/_data/properties-fallback.json');
  await page.clock.setFixedTime(new Date('2026-12-17T16:00:00Z'));
  await page.route('**/booking-availability?*',route=>route.fulfill({json:{
    ok:true,homes:homes.map(({slug})=>({slug,bookable:slug!=='river-house'}))
  }}));
  await page.goto('/properties/?arrive=2027-03-01&depart=2027-03-06&compare=dockside-dreams,the-oasis,river-house');
  await expect(page.locator('#catalog-count')).toContainText('7 homes');
  await page.locator('.home-heart').first().click();
  await page.locator('#saved').click();
  await expect(page.locator('#catalog-count')).toContainText('1 home is open');
  await page.locator('#open-comparison').click();
  await expect(page.locator('#catalog-comparison thead [data-compare-column]:visible')).toHaveCount(2);
  expect(new URL(page.url()).searchParams.get('compare')).toBe('dockside-dreams,the-oasis');
});

test('amenity results use property facts even when taglines omit the feature', async ({ page }) => {
  const homes = () => page.locator('.catalog-card:visible').evaluateAll(cards => cards.map(card => card.dataset.property).sort());
  await page.goto('/properties/');
  await page.getByRole('button', { name: 'Putting green', exact: true }).click();
  expect(await homes()).toEqual(['coastal-stay', 'relaxing-oasis', 'the-oasis']);
  await page.getByRole('button', { name: 'Pickleball', exact: true }).click();
  expect(await homes()).toEqual(['blue-house', 'coastal-stay']);
  for (const guests of [12, 16]) {
    await page.goto('/properties/?area=putting-green&guests=' + guests);
    await expect(page.locator('[data-filter="putting-green"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await homes()).toEqual(['the-oasis']);
  }
});

test('the owner page leads with one photo, then a labeled example, and discloses fees after the homes and work', async ({ page }) => {
  await page.goto('/property-management/');
  await expect(page.locator('.owner-intro img')).toHaveCount(1);
  await expect(page.locator('#example-review img')).toHaveCount(2);
  await expect(page.locator('.owner-intro img')).toBeVisible();
  await expect(page.locator('.owner-intro')).not.toContainText(/\$|\d+%/);
  await expect(page.locator('.owner-intro .g-button')).toBeInViewport();
  await expect(page.locator('#example-review .owner-sample-tag')).toHaveText('Made-up example. Photos from Sarasota Luxe.');
  await expect(page.locator('#example-review')).not.toContainText(/\$|\d+%/);
  const sections = page.locator('#example-review, #homes, #what-we-do, #how-our-management-fee-works, #review');
  expect(await sections.evaluateAll(nodes => nodes.map(node => node.id))).toEqual([
    'example-review', 'homes', 'what-we-do', 'how-our-management-fee-works', 'review'
  ]);
  await expect(page.locator('#homes a[href^="/properties/"]').first()).toBeVisible();
  await expect(page.locator('.owner-intro a')).toHaveCount(0);
  await expect(page.locator('.owner-intro').getByRole('textbox', { name: 'Request a revenue review' })).toBeVisible();
  await page.locator('#how-our-management-fee-works summary').click();
  await expect(page.locator('.g-owner-fee-table')).toBeVisible();
  await page.evaluate(() => { location.hash = 'why-seascape'; });
  await expect(page.locator('#why-seascape')).toBeVisible();
  await page.evaluate(() => { location.hash = 'guides'; });
  await expect(page.locator('#guides .owner-link').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('a guest can tap outside the menu and immediately reopen it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/properties/');
  const button = page.locator('.g-menu-button');
  await button.click();
  await expect(page.locator('#guest-menu')).toBeVisible();
  await page.locator('.g-header .g-wordmark').dispatchEvent('pointerdown', { pointerType: 'touch' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(page.locator('#guest-menu')).toHaveClass(/is-open/);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('direct saved link opens only the stored home on first load', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('seascape_saved_homes', JSON.stringify(['dockside-dreams'])));
  await page.goto('/properties/#saved');
  await expect(page.locator('.catalog-card:visible')).toHaveCount(1);
  await expect(page.locator('.catalog-card:visible')).toHaveAttribute('data-property', 'dockside-dreams');
});

test('owner evidence stays with the home and the fees section opens to the existing terms', async ({page}) => {
  const {airbnbRatingLabel} = require('../../scripts/enforcement/airbnb-rating');
  const homes = require('../../src/_data/properties-fallback.json');
  const home = homes.find(h => h.slug === 'dockside-dreams');
  const rating = airbnbRatingLabel(home.listingId);
  await page.goto('/property-management/');
  await expect(page.locator('.owner-intro img')).toHaveCount(1);
  const caption = page.locator('.owner-intro figcaption');
  await expect(caption).toContainText(home.name);
  await expect(caption).toContainText(rating && !rating.isNew ? rating.text : 'Managed by Seascape');
  if (rating && !rating.isNew) {
    const {readAt} = require('../../src/_data/airbnbRatings.json');
    const month = new Date(readAt).toLocaleDateString('en-US', {month:'long',year:'numeric',timeZone:'UTC'});
    await expect(caption).toContainText(month);
  }
  // The address box sits beside the copy on wide screens and below it on phones.
  const gap = await page.locator('.owner-intro').evaluate(hero => {
    const copy = hero.querySelector('.owner-copy').getBoundingClientRect();
    const box = hero.querySelector('.owner-address').getBoundingClientRect();
    return Math.max(box.left - copy.right, box.top - copy.bottom);
  });
  expect(gap).toBeGreaterThanOrEqual(16);
  await page.goto('/property-management/#how-our-management-fee-works');
  await expect(page.locator('#fee-title')).toBeInViewport();
  await page.locator('.g-owner-fee summary').click();
  await expect(page.locator('.g-owner-fee-table')).toBeVisible();
  await expect(page.locator('form[name="owner-revenue-teardown"]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
