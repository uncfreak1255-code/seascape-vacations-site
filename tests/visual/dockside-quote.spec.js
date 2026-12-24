const { test, expect } = require('@playwright/test');

for (const width of [320, 375]) {
test(`Dockside handoff stays put at ${width}px and stale prices disappear on guest change`, async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  await page.setViewportSize({width,height:812});
  await page.route('**/booking-availability?*', r => r.fulfill({json:{
    ok:true, homes:[{slug:'dockside-dreams',bookable:true}]
  }}));
  await page.addInitScript(() => {
    const original = window.fetch;
    window.quoteStarts = [];
    window.fetch = (url, options) => {
      if (String(url).includes('/api/dockside-quote?')) window.quoteStarts.push(new URL(url, location.href).searchParams.get('guests'));
      return original(url, options);
    };
  });
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/dockside-quote?*', async route => {
    if (new URL(route.request().url()).searchParams.get('guests') === '11') {
      await pending;
      return route.fulfill({json:{total:7393.01,beforeTax:6542.49}});
    }
    return route.fulfill({status:503,body:'{}'});
  });
  const started = page.waitForRequest('**/dockside-quote?*');
  await page.goto('/properties/dockside-dreams/?arrive=2027-06-21&depart=2027-06-28&guests=11', { waitUntil:'domcontentloaded' });
  await started;
  const link = page.locator('[data-placement="property_mobile_booking"]');
  const bar = page.locator('.g-mobile-booking');
  await expect(link).toBeVisible();
  await expect(link).toHaveText('Book direct');
  await expect(link).toHaveAttribute('href', /checkout\/206016.*numberOfGuests=11/);
  const box = await link.boundingBox();
  release();
  await expect(bar).toContainText('$6,542.49 before taxes');
  await expect(bar).toContainText('$7,393.01 Total with taxes');
  expect(await link.boundingBox()).toEqual(box);
  await page.locator('.g-mobile-dates').click();
  await expect(page.locator('#g-sheet-trip .g-sheet-sub')).toContainText('Book with Seascape’s local team.');
  await expect(page.locator('#g-sheet-trip .g-sheet-save')).toHaveText('Book direct');
  await expect(page.locator('#g-sheet-trip .g-trip-total')).toContainText('7 nights · 11 guests · $7,393.01');
  await page.locator('#g-sheet-trip .g-sheet-close').click();
  const failed = page.waitForResponse('**/dockside-quote?*');
  await page.locator('form[data-booking-url] .g-guests').selectOption('10',{force:true});
  await failed;
  await expect(page.locator('#g-sheet-trip .g-trip-total')).toHaveText('');
  expect(await page.evaluate(() => window.quoteStarts)).toEqual(['11', '10']);
  await expect(bar).not.toContainText('$6,542.49');
  await expect(link).toHaveAttribute('href', /checkout\/206016.*numberOfGuests=10/);
});
}

test('The Oasis sends its own listing and full selected party', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  await page.setViewportSize({width:1280,height:900});
  await page.route('**/booking-availability?*', r => r.fulfill({json:{
    ok:true, homes:[{slug:'the-oasis',bookable:true}]
  }}));
  let requestUrl, showPrice;
  const pending = new Promise(resolve => { showPrice = resolve; });
  await page.route('**/dockside-quote?*', async route => {
    requestUrl = new URL(route.request().url());
    await pending;
    await route.fulfill({json:{total:9812.34}});
  });
  await page.goto('/properties/the-oasis/?arrive=2027-06-21&depart=2027-06-28&guests=16', {waitUntil:'domcontentloaded'});
  await expect.poll(() => requestUrl?.searchParams.get('home')).toBe('the-oasis');
  expect(requestUrl.searchParams.get('guests')).toBe('16');
  const heading = page.locator('#booking h2');
  const before = await heading.boundingBox();
  showPrice();
  await expect(page.locator('#booking')).toContainText('$9,812.34 total');
  expect(await heading.boundingBox()).toEqual(before);
  await expect(page.locator('[data-property-checkout]')).toHaveAttribute('href', /checkout\/189511.*numberOfGuests=16/);
});

test('assisted group and unavailable stays make no quote request', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  let quoteRequests = 0;
  await page.route('**/booking-availability?*', route => {
    const open = page.url().includes('/sarasota-luxe/');
    return route.fulfill({json:{ok:true,homes:[
      {slug:'sarasota-luxe',bookable:Boolean(open),reason:open?null:'booked'},
      {slug:'dockside-dreams',bookable:false,reason:'booked'}
    ]}});
  });
  await page.route('**/dockside-quote?*', async route => {
    quoteRequests++;
    await route.fulfill({json:{total:1000}});
  });
  await page.goto('/properties/sarasota-luxe/?arrive=2027-06-21&depart=2027-06-28&guests=12', {waitUntil:'domcontentloaded'});
  await expect(page.locator('#ask-about-home')).toContainText('Online checkout stops at 8');
  expect(quoteRequests).toBe(0);
  await page.goto('/properties/dockside-dreams/?arrive=2027-06-21&depart=2027-06-28&guests=8', {waitUntil:'domcontentloaded'});
  await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state', 'booked');
  expect(quoteRequests).toBe(0);
});
