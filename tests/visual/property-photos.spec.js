const { test, expect } = require('@playwright/test');

// Phone look C, the Airbnb app look (Sawyer's app videos, 2026-12-02 and 2026-12-03): highlight tiles and room photos, the tapped home card's photo grows into the home page photo
// (view transition names), and the bar, reviews and Things to know read like the app.
const phoneOnly = (testInfo) => test.skip(!testInfo.project.name.includes('mobile'), 'phone only');
const innerHeightOf = (page) => page.viewportSize().height;

test('phone highlights use four clay symbols without fallback rows', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const rows = page.locator('.g-highlights li');
  await expect(rows).toHaveCount(4);
  await expect(rows.locator('.g-highlight-clay:visible')).toHaveCount(4);
  await expect(rows.locator('.g-highlight-photo:visible')).toHaveCount(0);
  await expect(rows.locator('.ui-icon:visible')).toHaveCount(0);
  await page.goto('/properties/sarasota-luxe/?visual-test=1');
  await expect(page.locator('.g-highlights li .g-highlight-clay:visible')).toHaveCount(4);
  await expect(page.locator('.g-highlight-photo')).toHaveCount(0);
  await expect(page.locator('.g-highlights li .ui-icon:visible')).toHaveCount(0);
});

test('Where you\'ll be shows a static general-area map with OpenStreetMap credit', async ({ page }) => {
  await page.goto('/properties/coastal-stay/?visual-test=1');
  const where = page.locator('#where');
  await expect(where.getByRole('heading', { name: 'Where you’ll be' })).toBeVisible();
  await expect(where.locator('.g-where-area')).toHaveText('Village Green, west Bradenton');
  await expect(where.locator('.g-where-chip')).toHaveText('General area');
  await expect(where.locator('.g-where-attr')).toContainText('OpenStreetMap');
  await expect(where.locator('.g-where-map img')).toHaveAttribute('src', '/images/maps/coastal-stay.webp');
  await expect(where.locator('.g-where-drive')).toHaveCount(0);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('#where .g-where-area')).toHaveText('West Bradenton');
  await expect(page.locator('#where .g-where-drive')).toContainText('Palma Sola Causeway');
});

test('the phone room row names each photo and opens the photo viewer', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const cards = page.locator('.g-room-photos .g-room-photo');
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
  await expect(cards.first()).toHaveText('Living room');
  await cards.first().scrollIntoViewIfNeeded();
  await cards.first().click();
  await expect(page.locator('.g-photo-dialog[open]')).toHaveCount(1);
});

test('desktop keeps clay tiles and puts room photos in the gallery', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('mobile'), 'desktop only');
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('.g-highlight-photo:visible')).toHaveCount(0);
  await expect(page.locator('.g-room-photos')).toBeHidden();
  await page.locator('[data-sleep-gallery]').click();
  await page.getByRole('button', { name: 'Bedrooms', exact: true }).click();
  const bedrooms = page.locator('.g-photo-dialog img:visible');
  expect(await bedrooms.count()).toBeGreaterThanOrEqual(3);
  await page.keyboard.press('Escape');
  await expect(page.locator('.g-highlights li .g-highlight-clay:visible')).toHaveCount(4);
  await expect(page.locator('.g-highlights li .ui-icon:visible')).toHaveCount(0);
});

test('desktop photo gallery dialog is centered in the viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('mobile'), 'desktop only');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const openGallery = page.locator('[data-open-gallery]');
  await expect(openGallery).toBeVisible();
  await openGallery.click();
  const dialog = page.locator('.g-photo-dialog[open]');
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).toBeTruthy();
  const viewport = page.viewportSize();
  const centerDelta = Math.abs((box.x + box.width / 2) - viewport.width / 2);
  expect(centerDelta, `dialog center drifted ${centerDelta}px`).toBeLessThan(8);
  expect(box.x).toBeGreaterThan(24);
});

test('the phone page starts with the photo; its menu keeps the phone number and the owners link', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('.g-header .g-wordmark')).toBeHidden();
  expect((await page.locator('.g-gallery-frame').boundingBox()).y).toBeLessThan(1);
  await page.locator('.g-float-menu').click();
  const menu = page.locator('#guest-menu');
  await expect(menu).toBeVisible();
  await expect(menu.locator('a[href^="tel:"]')).toBeVisible();
  await expect(menu.locator('a[href="/property-management/"]')).toBeVisible();
  await expect(page.locator('.g-float-menu')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.g-float-menu').click();
  await expect(menu).toBeHidden();
  const bar = page.locator('[data-topbar]');
  await expect(bar).toBeHidden();
  await page.locator('#amenities').scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await bar.locator('[data-menu-open]').click();
  await expect(menu).toBeVisible();
  // A tap on plain page text below the menu closes it and opens nothing else.
  const below = (await menu.boundingBox()).y + (await menu.boundingBox()).height + 8;
  const rows = await page.locator('.g-amenity-list .g-amenity').evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map((r) => ({ x: r.left + 40, y: r.top + r.height / 2 })));
  const spot = rows.find((r) => r.y > below && r.y < innerHeightOf(page) - 120);
  expect(spot, 'an amenity row below the open menu').toBeTruthy();
  await page.mouse.click(spot.x, spot.y);
  await expect(menu).toBeHidden();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('the photo menu follows visible controls through resize', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/');
  await page.locator('.g-float-menu').click();
  const menu = page.locator('#guest-menu');
  await expect(menu).toBeVisible();
  await page.setViewportSize({width: 375, height: 700});
  await expect(menu).toBeVisible();
  await page.setViewportSize({width: 1440, height: 900});
  await expect(menu).toBeHidden();
  await page.setViewportSize({width: 390, height: 844});
  await expect(page.locator('.g-float-menu')).toHaveAttribute('aria-expanded', 'false');
});

test('a keyboard user lands inside the menu and comes back to its button', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await page.locator('.g-float-menu').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#guest-menu a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#guest-menu')).toBeHidden();
  await expect(page.locator('.g-float-menu')).toBeFocused();
});

test('desktop keeps the site header and no slim bar', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('mobile'), 'desktop only');
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('.g-header .g-wordmark')).toBeVisible();
  await expect(page.locator('[data-topbar]')).toBeHidden();
  await expect(page.locator('.g-float-menu')).toBeHidden();
});

test('desktop home cards stay still when pressed', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes('mobile'), 'desktop only');
  await page.goto('/?visual-test=1');
  const link = page.locator('.g-postcard a[href^="/properties/"]').first();
  await link.evaluate((node) => node.setAttribute('data-pressed', 'true'));
  expect(await link.evaluate((node) => getComputedStyle(node).transform)).toBe('none');
});

// Airbnb polish (Sawyer's app videos, 2026-12-03): the bar asks for dates over the rating, reviews open with the rating, Things to know reads as icon rows.
test('the phone bottom bar asks for dates over the home\'s rating, which also heads the reviews, labelled as Airbnb', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const bar = page.locator('.g-mobile-booking .g-mobile-dates');
  await expect(bar.locator('[data-mobile-trip]')).toHaveText('Add dates for prices');
  await expect(bar.locator('strong')).toHaveText(/^★ \d\.\d$/);
  // The rating is labelled as Airbnb (Sawyer, 2026-11-07): seen in the heading, and spoken in full.
  const heading = page.locator('#reviews h2');
  await expect(heading.locator('[aria-hidden="true"]')).toHaveText(new RegExp(`^${(await bar.locator('strong').textContent()).trim().replace('.', '\\.')} · \\d+ Airbnb reviews?$`));
  await expect(heading.locator('.g-sr-only')).toHaveText(/^Rated \d\.\d out of 5 from \d+ Airbnb reviews?$/);
});

test('phone review cards are open, split by a thin line, with no quote marks', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const cards = page.locator('#review-track figure');
  await expect(cards.nth(1)).toBeAttached();
  expect(await cards.first().evaluate((node) => getComputedStyle(node).borderTopWidth)).toBe('0px');
  expect(await cards.nth(1).evaluate((node) => getComputedStyle(node).borderLeftWidth)).toBe('1px');
  expect(await cards.first().locator('blockquote').textContent()).not.toMatch(/[“”]/);
  await expect(cards.first().locator('.g-more .ui-icon')).toHaveCount(0);
});

test('Things to know shows check-in, availability, and house-rules rows', async ({ page }, testInfo) => {
  const phone = testInfo.project.name.includes('mobile');
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  const checkIn = page.locator('#before-booking .g-know-row').filter({ hasText: 'Check-in from' });
  await expect(checkIn).toContainText('4 pm');
  await expect(checkIn).toContainText('10 am');
  await expect(checkIn.locator('.ui-icon')).toBeVisible();
  const availability = page.locator('#before-booking [data-dates-open]');
  await expect(availability).toContainText('Availability');
  if (phone) {
    await availability.click();
    await expect(page.locator('.g-sheet-dates[open], dialog.g-sheet[open]')).toHaveCount(1);
    await page.keyboard.press('Escape');
  }
  const rules = page.locator('#before-booking details').filter({ hasText: 'House rules' });
  await expect(rules.locator('.g-faq-chevron')).toBeVisible();
  await rules.locator('summary').click();
  await expect(rules).toHaveAttribute('open', '');
  await expect(rules).toContainText('The dock is for access, not fishing.');
});

test('the phone photo gallery hides the sticky booking bar', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await page.locator('[data-open-gallery]').click();
  await expect(page.locator('.g-photo-dialog[open]')).toHaveCount(1);
  await expect(page.locator('.g-mobile-booking')).toBeHidden();
  await page.locator('[data-close-gallery]').click();
  await expect(page.locator('.g-mobile-booking')).toBeVisible();
});

test.describe('with motion allowed', () => {
test.use({ reducedMotion: 'no-preference' });

test('a tapped phone home card gives its photo the name the home page photo carries', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/?visual-test=1');
  const link = page.locator('.g-postcard a[href^="/properties/"]').first();
  const slug = (await link.getAttribute('href')).split('/')[2];
  await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()));
  await link.scrollIntoViewIfNeeded();
  await link.click();
  const photo = link.locator('img[data-property-photo]');
  await expect(photo).toHaveAttribute('data-transition-home', slug);
  const cardName = await photo.evaluate((img) => getComputedStyle(img).viewTransitionName);
  await page.goto(`/properties/${slug}/?visual-test=1`);
  const pageName = await page.locator('.g-gallery-photo img[data-transition-home]').evaluate((img) => getComputedStyle(img).viewTransitionName);
  expect(cardName).toMatch(/^home-/);
  expect(pageName).toBe(cardName);
});

test('a pressed phone home card gives slightly', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  await page.goto('/?visual-test=1');
  const link = page.locator('.g-postcard a[href^="/properties/"]').first();
  await link.evaluate((node) => node.setAttribute('data-pressed', 'true'));
  await expect.poll(() => link.evaluate((node) => getComputedStyle(node).transform)).toMatch(/^matrix\(0\.97/);
});

test('every home page photo has its own transition name', async ({ page }, testInfo) => {
  phoneOnly(testInfo);
  const names = new Set();
  for (const slug of ['dockside-dreams', 'the-oasis', 'sarasota-luxe', 'river-house', 'bradenton-pool-home', 'blue-house', 'coastal-stay', 'relaxing-oasis']) {
    await page.goto(`/properties/${slug}/?visual-test=1`);
    const name = await page.locator('.g-gallery-photo img[data-transition-home]').evaluate((img) => getComputedStyle(img).viewTransitionName);
    expect(name, slug).toMatch(/^home-/);
    names.add(name);
  }
  expect(names.size).toBe(8);
});
});
