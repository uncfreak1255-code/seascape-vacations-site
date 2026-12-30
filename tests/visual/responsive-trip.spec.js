const { test, expect } = require('@playwright/test');
const { registerStableNetwork, openTripSheet } = require('./test-helpers');
const homes = require('../../src/_data/properties-fallback.json');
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
      // Both prices show together, at one size, on either side of the boundary.
      const price = page.locator(phone ? '.g-mobile-dates strong' : '#booking h2');
      await expect(price).toContainText('$1,300.00 before taxes');
      await expect(price).toContainText('$1,450.00 Total with taxes');
      const link = page.locator(phone ? '[data-placement="property_mobile_booking"]' : '[data-property-checkout]');
      await expect(phone ? link : form.locator('button[data-booking-action]')).toBeVisible();
      const href = new URL(await link.getAttribute('href'));
      expect(href.pathname).toBe('/checkout/' + listingId);
      expect(['start','end','numberOfGuests'].map(k => href.searchParams.get(k))).toEqual(['2027-01-29','2027-02-25',guests]);
    }
  });

  test(slug + ' corrects a saved stay over the arrival limit without losing the group', async ({page, isMobile}) => {
    const { handleBookingAvailability, resetBookingAvailabilityCache } = require('../../netlify/functions/booking-availability');
    const { addDays } = require('../../scripts/booking/stay-availability');
    const [arrive, homeLimit, closedCheckout] = {
      // The first rejected checkout falls on the first of the next month.
      'dockside-dreams': ['2027-01-24', 7],
      'blue-house': ['2026-12-30', 365],
      // The last day within the limit is also closed to departures.
      'coastal-stay': ['2027-01-25', 7, '2027-02-01'],
      'sarasota-luxe': ['2027-03-22', 24],
      'relaxing-oasis': ['2027-04-01', 27],
      'bradenton-pool-home': ['2027-05-18', 27]
    }[slug] || ['2027-01-06', 7];
    const limit = Math.min(homeLimit, 60);
    const depart = addDays(arrive, closedCheckout ? limit - 1 : limit), over = addDays(arrive, limit + 1);
    const rows = Array.from({ length: 200 }, (_, i) => {
      const date = addDays('2026-12-17', i);
      const maximumStay = date === arrive ? homeLimit : i === 3 ? 30 : 3;
      return { date, isAvailable: 1, minimumStay: 2, maximumStay, closedOnDeparture: Number(date === closedCheckout) };
    });
    resetBookingAvailabilityCache();
    await page.route('**/booking-availability?*', async route => {
      const queryStringParameters = Object.fromEntries(new URL(route.request().url()).searchParams);
      const reply = await handleBookingAvailability({ queryStringParameters }, {
        fetchCalendar: async () => rows, now: new Date('2026-12-17T16:00:00Z')
      });
      await route.fulfill({ status: reply.statusCode, contentType: 'application/json', body: reply.body });
    });
    const quotes = [];
    page.on('request', req => {
      const url = new URL(req.url());
      if (url.pathname === '/api/dockside-quote') quotes.push(url.searchParams.get('depart'));
    });
    await page.goto(`/properties/${slug}/?arrive=${arrive}&depart=${over}&guests=4`);
    const form = page.locator('form[data-booking-url]');
    await expect(form).toHaveAttribute('data-availability-state', 'restricted');
    await expect(form.locator('.g-form-status')).toContainText(String(limit));
    await expect(page.locator('a[href*="/checkout/"]')).toHaveCount(0);
    await expect(page.locator('[data-property-booking-link][href*="start="]')).toHaveCount(0);
    await (isMobile ? page.locator('.g-mobile-booking [data-booking-action]') : form.locator('button[data-booking-action]')).click();
    const sheet = page.locator('#g-sheet-dates');
    await expect(sheet.locator(`[data-date="${over}"]`)).toBeDisabled();
    if (closedCheckout) await expect(sheet.locator(`[data-date="${closedCheckout}"]`)).toBeDisabled();
    await expect(sheet.locator('.g-sheet-save')).toBeDisabled();
    await expect(sheet.locator(`[data-date="${depart}"]`)).toBeVisible();
    if (isMobile) {
      const suggestions = sheet.locator('.g-next-stays button');
      if (limit === 60) await expect(suggestions).toHaveCount(0);
      else {
        await expect(suggestions).toHaveCount(1);
        await expect(suggestions).toHaveAttribute('data-from', '2026-12-20');
      }
    }
    await sheet.locator(`[data-date="${depart}"]`).click();
    await sheet.locator('.g-sheet-save').click();
    await expect(form).toHaveAttribute('data-availability-state', 'open');
    const url = new URL(await page.locator('[data-property-checkout]').getAttribute('href'));
    expect(url.pathname).toBe('/checkout/' + listingId);
    expect(['start','end','numberOfGuests'].map(k => url.searchParams.get(k))).toEqual([arrive,depart,'4']);
    await expect(page.locator('[data-property-booking-link]').first()).toHaveAttribute('href', new RegExp('end=' + depart));
    await expect.poll(() => quotes).toContain(depart);
    expect(quotes).not.toContain(over);
  });
}

test('catalog explains both the date limit and why a large group needs multiple homes', async ({ page }) => {
  await page.goto('/properties/?arrive=2027-08-01&depart=2027-10-01&guests=17');
  await expect(page.locator('#catalog-empty')).toBeVisible();
  await expect(page.locator('#catalog-empty-copy')).toContainText('largest home sleeps 16');
  await expect(page.locator('#catalog-count')).toContainText('up to 60 nights');
  await expect(page.locator('#trip-status')).toContainText('earlier check-out');
  await expect(page.locator('.catalog-card:visible')).toHaveCount(0);
});

test('catalog keeps an over-limit trip editable and sends only the corrected dates', async ({ page, context }) => {
  const arrive = '2027-08-01', over = '2027-10-01', last = '2027-09-30';
  const requests = [];
  page.on('request', r => {
    const url = new URL(r.url());
    if (/\/(booking-availability|dockside-quote)$/.test(url.pathname)) requests.push(url.searchParams.get('depart'));
  });
  await page.route('**/booking-availability?*', route => {
    if (new URL(route.request().url()).searchParams.get('depart') === over) {
      return route.fulfill({ status: 400, json: { ok: false, error: 'range-too-long' } });
    }
    return route.fallback();
  });
  await context.route('https://book.seascape-vacations.com/**', route => route.fulfill({ body: 'Booking link check only' }));
  await page.goto('/properties/?arrive=' + arrive + '&depart=' + over + '&guests=4&compare=blue-house,coastal-stay');
  const count = page.locator('#catalog-count');
  await expect(count).toContainText('up to 60 nights');
  await expect(page.locator('#trip-status')).toContainText('earlier check-out');
  await expect(page.locator('#trip-depart')).toHaveValue(over);
  await expect(page.locator('.catalog-card:visible')).toHaveCount(homes.length);
  await expect(page.locator('a[href*="/checkout/"]')).toHaveCount(0);
  await expect(page.locator('a[href*="book.seascape-vacations.com"][href*="end=' + over + '"]')).toHaveCount(0);
  await page.locator('#open-comparison').click();
  await expect(page.locator('#comparison-trip')).toContainText('60 nights');
  const link = page.locator('#catalog-comparison a[data-booking-base]:visible').first();
  const opened = context.waitForEvent('page');
  await link.click();
  const listing = await opened;
  await listing.waitForLoadState();
  const url = new URL(listing.url());
  expect(url.pathname).toContain('/listings/');
  expect(url.searchParams.has('start') || url.searchParams.has('end')).toBe(false);
  expect(url.searchParams.get('numberOfGuests')).toBe('4');
  await listing.close();
  await page.locator('#close-comparison').click();
  await openTripSheet(page);
  await page.locator('#trip-depart').fill(last);
  await page.locator('#catalog-trip-form [type=submit]').click();
  await expect(count).toContainText('open for these dates');
  const restored = new URL(await page.locator('[data-property="blue-house"] .catalog-check-dates').getAttribute('href'));
  expect(restored.pathname).toContain('/checkout/');
  expect(['start', 'end', 'numberOfGuests'].map(k => restored.searchParams.get(k))).toEqual([arrive, last, '4']);
  expect(requests).toContain(last);
  expect(requests).not.toContain(over);
});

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
