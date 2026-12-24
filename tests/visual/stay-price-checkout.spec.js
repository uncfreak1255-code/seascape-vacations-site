const { test, expect } = require('@playwright/test');
const homes = require('../../src/_data/properties-fallback.json');

const arrive = '2027-06-21';
const depart = '2027-06-28';
const guests = '4';

for (const home of homes) {
  test(`${home.slug}: visible price continues to its matching checkout`, async ({ page }, testInfo) => {
    let releaseQuote;
    const quoteReady = new Promise(resolve => { releaseQuote = resolve; });
    await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
    await page.route('**/booking-availability?*', route => route.fulfill({ json: {
      ok: true,
      home: home.slug,
      homes: [{ slug: home.slug, bookable: true }],
    } }));
    await page.route('**/api/dockside-quote?*', async route => {
      await quoteReady;
      await route.fulfill({ json: { total: 1234.56, beforeTax: 1100 } });
    });
    await page.route('https://book.seascape-vacations.com/checkout/**', route => route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><title>Mock checkout</title><main>Mock direct checkout</main>',
    }));

    await page.goto(`/properties/${home.slug}/?arrive=${arrive}&depart=${depart}&guests=${guests}`,
      { waitUntil: 'domcontentloaded' });
    const mobile = testInfo.project.name.includes('mobile');
    if (!mobile) await page.locator('#booking').scrollIntoViewIfNeeded();
    await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state', 'open');
    await expect.poll(() => page.evaluate(() => Boolean(window.SeascapeConversionTracking))).toBe(true);
    await page.evaluate(() => {
      window.seascapeTrackEvent = (name, params) => window.__stayPriceEvents.push({ name, params });
      window.__stayPriceEvents = [];
    });
    releaseQuote();

    await expect(page.locator('#booking')).toContainText('$1,100.00 before taxes');
    await expect.poll(() => page.evaluate(() => window.__stayPriceEvents.filter(row => row.name === 'stay_price_view')))
      .toEqual([{ name: 'stay_price_view', params: {
        transport_type: 'beacon', page_slug: home.slug, price_surface: mobile ? 'mobile_bar' : 'property',
      } }]);

    const checkoutLink = mobile
      ? page.locator('.g-mobile-booking a[data-booking-action]')
      : page.locator('.g-property-actions a[data-booking-action]');
    await expect(checkoutLink).toHaveAttribute('href', new RegExp(`checkout/${home.listingId}\\?`));
    const beforeClick = new URL(await checkoutLink.getAttribute('href'));
    expect(beforeClick.searchParams.get('start')).toBe(arrive);
    expect(beforeClick.searchParams.get('end')).toBe(depart);
    expect(beforeClick.searchParams.get('numberOfGuests')).toBe(guests);
    expect(beforeClick.searchParams.get('listing_id')).toBe(String(home.listingId));
    expect(beforeClick.searchParams.get('property_slug')).toBe(home.slug);
    expect(beforeClick.searchParams.get('sv_handoff_id')).toMatch(/^svh_[a-z0-9-]+$/i);
    expect(beforeClick.searchParams.get('sv_session_id')).toMatch(/^svs_[a-z0-9-]+$/i);

    await checkoutLink.click();
    await expect(page).toHaveURL(/book\.seascape-vacations\.com\/checkout\//);
    const checkout = new URL(page.url());
    expect(checkout.pathname).toBe(`/checkout/${home.listingId}`);
    expect(checkout.searchParams.get('start')).toBe(arrive);
    expect(checkout.searchParams.get('end')).toBe(depart);
    expect(checkout.searchParams.get('numberOfGuests')).toBe(guests);
    expect(checkout.searchParams.get('listing_id')).toBe(String(home.listingId));
    expect(checkout.searchParams.get('property_slug')).toBe(home.slug);
    expect(checkout.searchParams.get('sv_handoff_id')).toBe(beforeClick.searchParams.get('sv_handoff_id'));
    expect(checkout.searchParams.get('sv_session_id')).toBe(beforeClick.searchParams.get('sv_session_id'));
  });
}

test('background, hidden, and stale price repaints do not create false views', async ({ page }) => {
  await page.goto('/properties/dockside-dreams/');
  await expect.poll(() => page.evaluate(() => Boolean(window.SeascapeConversionTracking))).toBe(true);
  await page.evaluate(() => {
    window.__stayPriceEvents = [];
    window.seascapeTrackEvent = (name, params) => window.__stayPriceEvents.push({ name, params });
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    const price = document.createElement('span');
    price.dataset.stayPriced = '1234.56';
    price.style.cssText = 'position:fixed;top:0;left:0;z-index:999999;background:white';
    price.textContent = '$1,234.56 total';
    document.body.append(price);
    window.__candidatePrice = price;
    window.SeascapeConversionTracking.trackStayPriceView('dockside-dreams', 'calendar', 'stale-trip', price);
    price.removeAttribute('data-stay-priced');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(() => window.__stayPriceEvents)).toEqual([]);

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    const price = window.__candidatePrice;
    price.dataset.stayPriced = '1234.56';
    window.SeascapeConversionTracking.trackStayPriceView('dockside-dreams', 'calendar', 'current-trip', price);
  });
  expect(await page.evaluate(() => window.__stayPriceEvents)).toEqual([]);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(() => window.__stayPriceEvents)).toEqual([{ name: 'stay_price_view', params: {
    transport_type: 'beacon', page_slug: 'dockside-dreams', price_surface: 'calendar',
  } }]);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    for (const stay of ['unseen-trip', 'current-trip']) {
      window.SeascapeConversionTracking.trackStayPriceView('dockside-dreams', 'calendar', stay, window.__candidatePrice);
    }
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await page.evaluate(() => window.__stayPriceEvents)).toHaveLength(1);
});
