const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');
const homes = require('../../src/_data/properties-fallback.json');
const trip = '?arrive=2027-08-21&depart=2027-08-28&guests=4';

test.beforeEach(async ({page}) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-12-13T16:00:00Z'));
  await page.addInitScript(() => {
    window.results = [];
    Object.defineProperty(window, 'seascapeTrackEvent', {
      value: (name, data) => {
        if (location.hash === '#offline') throw Error('Analytics unavailable');
        window.results.push({name, data});
      }
    });
  });
});

async function events(page, name) {
  return page.evaluate(key => window.results.filter(row => row.name === key).map(row => row.data), name);
}

test('a search with no available homes reports the outcome without trip details', async ({page}) => {
  await page.route('**/booking-availability?*', route => route.fulfill({json:{
    ok:true, homes:homes.map(({slug}) => ({slug, bookable:false, reason:'booked'}))
  }}));
  await page.goto('/properties/' + trip);
  await expect(page.locator('#catalog-empty')).toBeVisible();
  expect(await events(page, 'catalog_no_fit')).toEqual([
    {transport_type:'beacon', page_slug:'properties', placement:'catalog_journey', reason:'dates'}
  ]);
  await page.goto('/properties/?guests=17');
  await expect(page.locator('#catalog-empty')).toBeVisible();
  expect((await events(page, 'catalog_no_fit')).map(row => row.reason)).toEqual(['capacity']);
});

for (const status of ['success','unavailable']) {
  test('the catalog and property each report one ' + status + ' quote without prices or dates', async ({page}, testInfo) => {
    await page.route('**/booking-availability?*', route => route.fulfill({json:{
      ok:true, homes:homes.map(({slug}) => ({slug, bookable:slug==='river-house'}))
    }}));
    await page.route('**/api/dockside-quote?*', route => route.fulfill(
      status==='success' ? {json:{total:2464.59}} : {status:503, json:{}}
    ));
    for (const surface of ['catalog','property']) {
      await page.goto('/properties/' + (surface==='catalog' ? '' : 'river-house/') + trip);
      if (surface==='catalog') await page.locator('#catalog-grid [data-catalog-total="river-house"]').scrollIntoViewIfNeeded();
      await expect.poll(() => events(page, surface+'_quote_result'), {timeout:2500}).toEqual([
        {transport_type:'beacon', page_slug:'river-house', quote_status:status}
      ]);
      if (status==='success') {
        if (surface==='property' && !testInfo.project.name.includes('mobile')) await page.locator('#booking').scrollIntoViewIfNeeded();
        await expect.poll(() => events(page, 'stay_price_view'), {timeout:2500}).toEqual([
          {transport_type:'beacon', page_slug:'river-house', price_surface:surface==='catalog'?'catalog':testInfo.project.name.includes('mobile')?'mobile_bar':'property'}
        ]);
      } else {
        expect(await events(page, 'stay_price_view')).toEqual([]);
      }
    }
  });
}

test('a remembered trip reports a restore once in the tab, even on another page', async ({page}) => {
  await page.goto('/properties/' + trip);
  await page.goto('/');
  expect(await events(page,'guest_trip_restored')).toEqual([]);
  await page.goto('/reviews/');
  expect(await events(page,'guest_trip_restored')).toEqual([{transport_type:'beacon',has_dates:true,has_guests:true}]);
  await page.goto('/properties/');
  expect(await events(page,'guest_trip_restored')).toEqual([]);
});

test('a failed return event does not interrupt booking or suppress the next restore', async ({page}) => {
  await page.goto('/properties/' + trip);
  await page.goto('/reviews/#offline');
  expect(await page.evaluate(() => !!window.SeascapeConversionTracking)).toBe(true);
  await page.goto('/properties/');
  expect(await events(page, 'guest_trip_restored')).toHaveLength(1);
});

test('a quoted card waits until the comparison dialog no longer covers it', async ({page}) => {
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/booking-availability?*', route => route.fulfill({json:{
    ok:true, homes:homes.map(({slug}) => ({slug, bookable:slug==='river-house'}))
  }}));
  await page.route('**/api/dockside-quote?*', async route => {
    await ready;
    await route.fulfill({json:{total:1500}});
  });
  await page.goto('/properties/' + trip);
  const price = page.locator('#catalog-grid [data-catalog-total="river-house"]');
  await price.scrollIntoViewIfNeeded();
  await expect(price).toContainText('Checking price');
  await page.locator('#catalog-comparison').evaluate(dialog => dialog.showModal());
  release();
  await expect(price).toContainText('$1,500');
  expect(await events(page, 'stay_price_view')).toEqual([]);
  await page.locator('#catalog-comparison').evaluate(dialog => dialog.close());
  await expect.poll(() => events(page, 'stay_price_view')).toEqual([
    {transport_type:'beacon',page_slug:'river-house',price_surface:'catalog'}
  ]);
});
