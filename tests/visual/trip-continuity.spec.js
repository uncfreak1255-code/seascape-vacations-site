const { test, expect } = require('@playwright/test');
const { closeTripSheet, openTripSheet, registerStableNetwork } = require('./test-helpers');
const trip = 'arrive=2026-12-05&depart=2026-12-12&guests=8';
const oasisPhoto = require('../../src/_data/properties-fallback.json')
  .find(property => property.slug === 'the-oasis').photography.photos[0];

async function visit(page, route) {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-09-07T16:00:00Z'));
  await page.goto(route + (route.includes('?') ? '&' : '?') + 'visual-test=1', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.SeascapeConversionTracking));
}
function expectTrip(href, booking = false) {
  const url = new URL(href, 'https://seascape-vacations.com');
  expect(url.searchParams.get(booking ? 'start' : 'arrive'), href).toBe('2026-12-05');
  expect(url.searchParams.get(booking ? 'end' : 'depart')).toBe('2026-12-12');
  expect(url.searchParams.get(booking ? 'numberOfGuests' : 'guests')).toBe('8');
}

test('returning home restores dates and a non-default group before searching again', async ({ page }) => {
  await visit(page, '/properties/?' + trip.replace('guests=8', 'guests=6'));
  // Use an existing homepage link, as a guest returning through site navigation does.
  const href = await page.locator('a[href]').evaluateAll(nodes => nodes.map(n => n.href).find(href => new URL(href).pathname === '/'));
  expect(href).toBeTruthy();
  await page.goto(href);
  await expect(page.locator('#home-trip-arrive')).toHaveValue('2026-12-05');
  await expect(page.locator('#home-trip-depart')).toHaveValue('2026-12-12');
  await expect(page.locator('#home-trip-guests')).toHaveValue('6');
  await openTripSheet(page);
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page).toHaveURL(/\/properties\//);
  const url = new URL(page.url());
  expect(url.searchParams.get('arrive')).toBe('2026-12-05');
  expect(url.searchParams.get('depart')).toBe('2026-12-12');
  expect(url.searchParams.get('guests')).toBe('6');
});

test('existing homepage search carries the trip through catalog and property checkout', async ({ page }) => {
  await visit(page, '/');
  await openTripSheet(page);
  await page.getByLabel('Arrival', { exact: true }).fill('2026-12-05');
  await page.getByLabel('Departure', { exact: true }).fill('2026-12-12');
  await page.getByLabel('Guests', { exact: true }).selectOption('8');
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page).toHaveURL(/\/properties\//);
  expectTrip(page.url());
  const detail = page.locator('a[aria-label="View Dockside Dreams details"]').first();
  // URL navigation can finish before the catalog script decorates its links.
  await expect(async () => {
    expectTrip(await detail.getAttribute('href'));
  }).toPass({ timeout: 10_000 });
  await detail.click();
  await expect(page).toHaveURL(/\/properties\/dockside-dreams\//);
  const checkout = page.locator('a[data-track-event="property_booking_page_click"]:visible').first();
  await expect(checkout).toHaveAttribute('href', /numberOfGuests=8/);
  expectTrip(await checkout.getAttribute('href'), true);
  await page.goBack();
  expectTrip(page.url());
});

test('guide to stay to property retains the trip and GA4 outbound lineage agrees with checkout', async ({ page }) => {
  await visit(page, '/guides/bradenton-vs-sarasota/?' + trip);
  const stay = page.locator('a[data-track-event="guide_stay_click"]').first();
  expectTrip(await stay.getAttribute('href'));
  await stay.click();
  await expect(page).toHaveURL(/\/stays\//);
  expectTrip(page.url());
  const detail = page.locator('a[data-track-event="stay_view_property_click"]').first();
  expectTrip(await detail.getAttribute('href'));
  await detail.click();
  await expect(page).toHaveURL(/\/properties\/[^/]+\//);
  expectTrip(page.url());
  // The booking links are rewritten when the dates check answers, so read them after it has.
  await expect(page.locator('form [data-booking-action]')).toHaveText('Book direct');
  const checkout = page.locator('a[data-track-event="property_booking_page_click"]:visible').first();
  const href = await checkout.getAttribute('href');
  expectTrip(href, true);
  const outbound = new URL(href);
  // Observe the real outbound click/GA4 path without submitting anything to Hostaway.
  await page.evaluate(() => {
    window.__tripContinuityEvents = [];
    window.seascapeTrackEvent = (name, payload) => window.__tripContinuityEvents.push({ name, payload });
  });
  await checkout.evaluate(node => node.addEventListener('click', event => event.preventDefault()));
  await checkout.click();
  const event = await page.evaluate(() => window.__tripContinuityEvents.find(item => item.name === 'property_booking_page_click'));
  expect(event.payload.booking_handoff_id).toBe(outbound.searchParams.get('sv_handoff_id'));
  expect(event.payload.booking_session_id).toBe(outbound.searchParams.get('sv_session_id'));
});

test('catalog direct links retain requested dates and capacity filtering', async ({ page }) => {
  await visit(page, '/properties/?' + trip);
  const links = page.locator('.catalog-card:visible a[data-track-event="catalog_book_direct_click"]:visible');
  await expect(links.first()).toBeVisible();
  for (const href of await links.evaluateAll(nodes => nodes.map(n => n.href))) expectTrip(href, true);
  await page.goto('/properties/?' + trip.replace('guests=8', 'guests=17') + '&visual-test=1');
  await expect(page.locator('.catalog-card:visible')).toHaveCount(0);
  await expect(page.locator('#catalog-empty')).toBeVisible();
});

test('the Bradenton large-group button carries 16 guests and selected dates to The Oasis checkout', async ({ page }) => {
  await visit(page, '/stays/large-group-vacation-rentals-bradenton/');
  await expect(page.locator('.hero img')).toHaveAttribute('src', oasisPhoto.src);
  await page.route('https://book.seascape-vacations.com/checkout/**', route =>
    route.fulfill({ status: 200, contentType: 'text/plain', body: 'Checkout test destination' })
  );

  await page.getByRole('link', { name: 'Check dates for 16 at The Oasis', exact: true }).click();
  await expect(page).toHaveURL(/\/properties\/the-oasis\//);
  const booking = page.locator('#booking');
  await expect(booking.locator('.g-guests')).toHaveValue('16');
  await booking.locator('.g-arrive').fill('2026-12-05', { force: true });
  await booking.locator('.g-depart').fill('2026-12-12', { force: true });
  // Phone hides the booking card; the sticky bar owns the checkout press there.
  const phone = page.viewportSize().width <= 700;
  if (phone) {
    const stickyCta = page.locator('.g-mobile-booking [data-booking-action]');
    await expect(stickyCta).toHaveAttribute('href', /\/checkout\/189511/);
    await stickyCta.click();
  } else {
    await booking.getByRole('button', { name: 'Book direct', exact: true }).click();
  }
  await expect(page).toHaveURL(/https:\/\/book\.seascape-vacations\.com\/checkout\/189511\?/);
  const checkout = new URL(page.url());
  expect(checkout.searchParams.get('start')).toBe('2026-12-05');
  expect(checkout.searchParams.get('end')).toBe('2026-12-12');
  expect(checkout.searchParams.get('numberOfGuests')).toBe('16');
});

test('invalid date and guest queries do not reach the booking page', async ({ page }) => {
  await visit(page, '/properties/?arrive=2026-12-12&depart=2026-12-05&guests=8oops');
  const dateLinks = page.locator('.catalog-card .catalog-check-dates[data-track-event="catalog_book_direct_click"]');
  await expect(dateLinks).toHaveCount(8);
  const urls = await dateLinks.evaluateAll(nodes => nodes.map(n => n.href));
  for (const href of urls) {
    const url = new URL(href);
    expect(url.searchParams.has('numberOfGuests')).toBe(false);
    expect(url.searchParams.get('start')).not.toBe('2026-12-12');
    expect(url.searchParams.get('end')).not.toBe('2026-12-05');
  }
});

async function open(page, route) {
  await page.goto(route + (route.includes('?') ? '&' : '?') + 'visual-test=1', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.SeascapeConversionTracking));
}

test('a remembered trip follows the guest to pages opened without one', async ({ page }) => {
  await visit(page, '/properties/dockside-dreams/?' + trip);
  await open(page, '/');
  await expect(page.locator('#home-trip-arrive')).toHaveValue('');
  await openTripSheet(page);
  await page.locator('.trip-resume').click();
  expectTrip(page.url());
  await expect(page.locator('#home-trip-arrive')).toHaveValue('2026-12-05');
  await expect(page.locator('#home-trip-depart')).toHaveValue('2026-12-12');
  await expect(page.locator('#home-trip-guests')).toHaveValue('8');

  await open(page, '/properties/');
  await expect(page.locator('#trip-arrive')).toHaveValue('2026-12-05');
  await expect(page.locator('#trip-guests')).toHaveValue('8');
  const links = await page.locator('.catalog-card:visible a[data-track-event="catalog_book_direct_click"]:visible').evaluateAll(nodes => nodes.map(n => n.href));
  expect(links.length).toBeGreaterThan(0);
  for (const href of links) {
    expectTrip(href, true);
    // The catalog script now runs after tracking, so it must keep the handoff fields itself.
    const url = new URL(href);
    expect(url.searchParams.get('listing_id'), href).toBeTruthy();
    expect(url.searchParams.get('sv_session_id'), href).toBeTruthy();
    expect(url.searchParams.get('sv_handoff_id'), href).toBeTruthy();
  }

  await open(page, '/guides/bradenton-vs-sarasota/');
  const homes = await page.locator('a[data-trip-link]').evaluateAll(nodes => nodes.map(n => n.href).find(href => new URL(href).pathname === '/properties/'));
  expectTrip(homes);
  expectTrip(await page.locator('a[data-track-event="guide_stay_click"]').first().getAttribute('href'));

  await open(page, '/property-management/');
  expect(new URL(page.url()).searchParams.has('arrive')).toBe(false);
});

test('flexible dates on the catalog are forgotten on the next page', async ({ page }) => {
  await visit(page, '/properties/?' + trip);
  await openTripSheet(page);
  await page.locator('#clear-dates').click();
  await open(page, '/');
  await expect(page.locator('#home-trip-arrive')).toHaveValue('');
  await expect(page.locator('#home-trip-depart')).toHaveValue('');
  await expect(page.locator('#home-trip-guests')).toHaveValue('8');
});

test('a shared shortlist or a rejected trip link is not given the remembered dates', async ({ page }) => {
  await visit(page, '/properties/?' + trip);
  await open(page, '/properties/?compare=dockside-dreams,the-oasis');
  expect(new URL(page.url()).searchParams.has('arrive')).toBe(false);
  await expect(page.locator('#trip-arrive')).toHaveValue('');
  await open(page, '/properties/?arrive=2026-12-12&depart=2026-12-05');
  await expect(page.locator('#trip-arrive')).toHaveValue('');
  // Neither visit replaced the trip this guest chose earlier.
  await open(page, '/');
  await openTripSheet(page);
  await page.locator('.trip-resume').click();
  await expect(page.locator('#home-trip-arrive')).toHaveValue('2026-12-05');
});

test('no catalog link keeps dates the guest changed or cleared', async ({ page }) => {
  await visit(page, '/properties/?' + trip);
  await openTripSheet(page);
  await page.locator('#trip-depart').fill('2026-12-10');
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  const withOldDeparture = await page.locator('a[href]').evaluateAll(nodes => nodes.map(n => n.href).filter(href => href.includes('2026-12-12')));
  expect(withOldDeparture).toEqual([]);

  await openTripSheet(page);
  await page.locator('#clear-dates').click();
  await closeTripSheet(page);
  const withDates = await page.locator('a[href]').evaluateAll(nodes => nodes.filter(n => n.origin === location.origin && new URL(n.href).searchParams.has('arrive')).map(n => n.href));
  expect(withDates).toEqual([]);
  // The breadcrumb is a real way back to the homepage; it must not bring the cleared dates with it.
  // Phones hide the breadcrumb, so follow the same link by its address there.
  const crumb = page.locator('.catalog-breadcrumb a');
  if (await crumb.isVisible()) await crumb.click();
  else await page.goto(await crumb.getAttribute('href'));
  await expect(page.locator('#home-trip-arrive')).toHaveValue('');
  await expect(page.locator('#home-trip-guests')).toHaveValue('8');
});

test('a comparison returns with its own trip and can be forgotten', async ({ page }) => {
  await visit(page, '/properties/?' + trip);
  for (const slug of ['dockside-dreams', 'the-oasis']) await page.locator('[data-compare="' + slug + '"]').click();
  await open(page, '/properties/');
  expectTrip(page.url());
  await expect(page.locator('#shortlist-count')).toHaveText('2 homes selected', {timeout:2000});
  await open(page, '/properties/?compare=river-house');
  await expect(page.locator('[data-compare="river-house"]')).toHaveAttribute('aria-pressed','true');
  await open(page, '/properties/');
  await page.locator('#clear-comparison').click();
  await open(page, '/properties/');
  await expect(page.locator('#catalog-shortlist')).toBeHidden();
});
