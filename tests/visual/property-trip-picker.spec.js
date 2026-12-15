const { test, expect } = require('@playwright/test');

// The phone date and guest picker follows Airbnb's mobile website: one finished calendar, Change any time, Back closes it, and only Save keeps a change.
const HOME = '/properties/dockside-dreams/';
const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const plus = (stamp, n) => new Date(Date.parse(stamp + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const t = todayET();
const bookedCalendar = (...booked) => ({ ok: true, home: 'dockside-dreams', maxNights: 60, days: Array.from({ length: 120 }, (_, i) => ({ date: plus(t, i), open: !booked.includes(i), checkIn: true, checkOut: true, minimumStay: 2 })) });

const cta = page => page.locator('.g-mobile-booking [data-booking-action]');
const bar = page => page.locator('.g-mobile-booking .g-mobile-dates');
const dates = page => page.locator('#g-sheet-dates');
const guests = page => page.locator('#g-sheet-guests');
const trip = page => page.locator('#g-sheet-trip');
const day = (page, n) => dates(page).locator(`.g-cal-day[data-date="${plus(t, n)}"]`);
const openSheets = page => page.locator('dialog[open]');
// history.go() answers a moment later, so a Back pressed by the test waits for the page's own step first.
const backStep = page => page.evaluate(() => (history.state && history.state.gSheet) || 0);
const back = page => page.evaluate(() => history.back());
const tripInUrl = page => page.evaluate(() => { const q = new URLSearchParams(location.search); return [q.get('arrive'), q.get('depart'), q.get('guests')]; });

async function calendar(page, reply = route => route.fulfill({ json: bookedCalendar() })) {
  await page.route('**/.netlify/functions/booking-availability?home=*', reply);
}
async function stay(page, answer = { bookable: true }, before = async () => {}) {
  await page.route('**/.netlify/functions/booking-availability?arrive=*', async route => {
    await before();
    await route.fulfill({ json: { ok: true, homes: [{ slug: 'dockside-dreams', ...answer }] } });
  });
}
async function visit(page, query = '') {
  await page.goto('/properties/?visual-test=1');
  await page.goto(HOME + query);
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
}
const savedTrip = `?arrive=${plus(t, 10)}&depart=${plus(t, 14)}&guests=4`;

test.beforeEach(({}, testInfo) => { test.skip(!testInfo.project.name.includes('mobile'), 'phone only'); });

test('no day can be tapped until availability answers, and none changes afterwards', async ({ page }) => {
  let answer;
  const held = new Promise(resolve => { answer = resolve; });
  await calendar(page, async route => { await held; await route.fulfill({ json: bookedCalendar(20, 21) }); });
  await visit(page);
  await cta(page).click();
  await expect(dates(page)).toBeVisible();
  await expect(dates(page).getByRole('status')).toBeVisible();
  await expect(dates(page).locator('.g-cal-day:visible')).toHaveCount(0);
  // Every change to a visible day is recorded from here on.
  await page.evaluate(() => {
    window.dayChanges = 0;
    const seen = () => [...document.querySelectorAll('#g-sheet-dates .g-cal-day')].filter(d => d.getClientRects().length).map(d => +d.disabled).join('');
    let last = '';
    const tick = () => { const now = seen(); if (last && now !== last) window.dayChanges += 1; last = now; requestAnimationFrame(tick); };
    tick();
  });
  answer();
  await expect(day(page, 20)).toBeDisabled();
  await expect(day(page, 12)).toBeEnabled();
  await expect(dates(page).getByRole('status')).toBeHidden();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.dayChanges)).toBe(0);
});

test('a chosen date survives an availability answer that comes in too late', async ({ page }) => {
  let answer;
  const held = new Promise(resolve => { answer = resolve; });
  await calendar(page, async route => { await held; await route.fulfill({ json: bookedCalendar(20, 21) }); });
  await page.clock.install();
  await visit(page);
  await cta(page).click();
  await expect(dates(page)).toBeVisible();
  await page.clock.runFor(9000);
  await day(page, 20).click();
  await expect(dates(page).locator('.g-sheet-title')).toHaveText('Select check-out date');
  const answered = page.waitForResponse(/booking-availability\?home=/);
  answer();
  await answered;
  await page.clock.runFor(500);
  await expect(day(page, 20)).toHaveAttribute('aria-pressed', 'true');
  await expect(day(page, 22)).toBeEnabled();
});

test('a saved trip that is no longer free stays selected and the calendar says why', async ({ page }) => {
  await calendar(page, route => route.fulfill({ json: bookedCalendar(10, 11) }));
  await stay(page, { bookable: false, reason: 'booked' });
  await visit(page, savedTrip);
  await expect(page.locator('.g-form-status')).toHaveText(/dates are booked/);
  await bar(page).click();
  await expect(trip(page).locator('.g-sheet-sub')).toHaveText(/dates are booked/);
  await trip(page).locator('[data-trip-change="dates"]').click();
  await expect(day(page, 10)).toHaveAttribute('aria-pressed', 'true');
  await expect(day(page, 14)).toHaveAttribute('aria-pressed', 'true');
  await expect(dates(page).locator('.g-sheet-sub')).toHaveText(/dates are booked/);
});

for (const state of ['open', 'pending', 'booked', 'restricted']) {
  test(`dates and guests can both be changed while the trip is ${state}`, async ({ page }) => {
    await calendar(page);
    const answers = { open: { bookable: true }, booked: { bookable: false, reason: 'booked' }, restricted: { bookable: false, reason: 'closed-arrival' } };
    let release = () => {};
    const held = state === 'pending' ? new Promise(resolve => { release = resolve; }) : null;
    await stay(page, answers[state] || answers.open, () => held);
    await visit(page, savedTrip);
    await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state', state);
    await bar(page).click();
    await expect(trip(page).locator('.g-trip-row')).toHaveCount(2);
    await trip(page).locator('[data-trip-change="guests"]').click();
    await expect(guests(page).locator('output')).toHaveText('4');
    await guests(page).locator('[data-guest-step="1"]').click();
    await guests(page).locator('.g-sheet-save').click();
    await expect(guests(page)).toBeHidden();
    await expect(page.locator('.g-guests')).toHaveValue('5');
    await expect(trip(page).locator('.g-trip-row').nth(1)).toContainText('5 guests');
    await trip(page).locator('[data-trip-change="dates"]').click();
    await day(page, 30).click();
    await day(page, 33).click();
    await dates(page).locator('.g-sheet-save').click();
    await expect(dates(page)).toBeHidden();
    await expect(page.locator('.g-arrive')).toHaveValue(plus(t, 30));
    await trip(page).locator('.g-sheet-close').click();
    await expect(openSheets(page)).toHaveCount(0);
    expect(await tripInUrl(page)).toEqual([plus(t, 30), plus(t, 33), '5']);
    release();
  });
}

test('the button answers while the dates are still being checked', async ({ page }) => {
  await calendar(page);
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await stay(page, { bookable: true }, () => held);
  await visit(page, savedTrip);
  await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state', 'pending');
  await cta(page).click();
  await expect(trip(page).locator('.g-sheet-sub')).toHaveText('Checking these dates.');
  release();
  await expect(trip(page).locator('.g-sheet-sub')).toHaveText(/dates are open/);
  await expect(trip(page).locator('.g-sheet-save')).toHaveText('Book these dates');
});

test('the trip sheet books through the same link as the bottom bar, once', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page, savedTrip);
  await expect(cta(page)).toHaveText('Book these dates');
  await cta(page).evaluate(node => {
    window.presses = [];
    node.addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation(); window.presses.push(node.href); }, true);
  });
  await bar(page).click();
  await trip(page).locator('.g-sheet-save').click();
  await expect(openSheets(page)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.presses.length)).toBe(1);
  const url = new URL((await page.evaluate(() => window.presses))[0]);
  expect([url.searchParams.get('start'), url.searchParams.get('end'), url.searchParams.get('numberOfGuests')]).toEqual([plus(t, 10), plus(t, 14), '4']);
});

test('Back closes each open picker, keeps the page, and the next Back leaves', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page, savedTrip);
  await bar(page).click();
  await expect(trip(page)).toBeVisible();
  await trip(page).locator('[data-trip-change="dates"]').click();
  await day(page, 30).click();
  await back(page);
  await expect(dates(page)).toBeHidden();
  await expect(trip(page)).toBeVisible();
  await trip(page).locator('[data-trip-change="guests"]').click();
  await expect(guests(page)).toBeVisible();
  await back(page);
  await expect(guests(page)).toBeHidden();
  await back(page);
  await expect(openSheets(page)).toHaveCount(0);
  await expect(page).toHaveURL(/dockside-dreams/);
  expect(await tripInUrl(page)).toEqual([plus(t, 10), plus(t, 14), '4']);
  await back(page);
  await expect(page).toHaveURL(/\/properties\/\?/);
});

test('closing with the X, or saving, leaves no extra Back press behind', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page);
  await cta(page).click();
  await dates(page).locator('.g-sheet-close').click();
  await expect(openSheets(page)).toHaveCount(0);
  // Closing and opening again in the same instant must not lose the new sheet.
  await page.evaluate(() => {
    const open = document.querySelector('.g-mobile-dates');
    open.click(); document.querySelector('#g-sheet-dates .g-sheet-close').click(); open.click();
  });
  await expect(dates(page)).toBeVisible();
  await day(page, 10).click();
  await day(page, 14).click();
  await dates(page).locator('.g-sheet-save').click();
  await expect(openSheets(page)).toHaveCount(0);
  await expect.poll(() => backStep(page)).toBe(0);
  expect(await tripInUrl(page)).toEqual([plus(t, 10), plus(t, 14), null]);
  await back(page);
  await expect(page).toHaveURL(/\/properties\/\?/);
});

test('a trip saved inside the trip sheet is still there after Back and a reload', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page, savedTrip);
  await bar(page).click();
  await trip(page).locator('[data-trip-change="guests"]').click();
  await guests(page).locator('[data-guest-step="1"]').click();
  await guests(page).locator('.g-sheet-save').click();
  await expect.poll(() => backStep(page)).toBe(1);
  await back(page);
  await expect(openSheets(page)).toHaveCount(0);
  await expect.poll(() => tripInUrl(page)).toEqual([plus(t, 10), plus(t, 14), '5']);
  await page.reload();
  await expect(page.locator('.g-guests')).toHaveValue('5');
});

test('reloading with a picker open does not trap the guest', async ({ page }) => {
  await calendar(page);
  await visit(page);
  await cta(page).click();
  await expect(dates(page)).toBeVisible();
  await page.reload();
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
  await expect.poll(() => backStep(page)).toBe(0);
  await back(page);
  await expect(page).toHaveURL(/\/properties\/\?/);
});

const leave = {
  'the X': sheet => sheet.locator('.g-sheet-close').click(),
  Escape: sheet => sheet.page().keyboard.press('Escape'),
  'a tap outside': sheet => sheet.page().mouse.click(150, 8),
  Back: sheet => back(sheet.page()),
};
for (const [name, close] of Object.entries(leave)) {
  test(`closing with ${name} keeps the previous trip`, async ({ page }) => {
    await calendar(page);
    await stay(page);
    await visit(page, savedTrip);
    const label = await page.locator('[data-mobile-trip]').textContent();
    await bar(page).click();
    await trip(page).locator('[data-trip-change="dates"]').click();
    await day(page, 30).click();
    await day(page, 33).click();
    await close(dates(page));
    await expect(dates(page)).toBeHidden();
    await trip(page).locator('[data-trip-change="guests"]').click();
    await guests(page).locator('[data-guest-step="1"]').click();
    await close(guests(page));
    await expect(guests(page)).toBeHidden();
    await expect(page.locator('.g-arrive')).toHaveValue(plus(t, 10));
    await expect(page.locator('.g-depart')).toHaveValue(plus(t, 14));
    await expect(page.locator('.g-guests')).toHaveValue('4');
    await expect(page.locator('[data-mobile-trip]')).toHaveText(label);
    // Opening again starts from the saved trip, not the abandoned one.
    await trip(page).locator('[data-trip-change="dates"]').click();
    await expect(day(page, 10)).toHaveAttribute('aria-pressed', 'true');
    await expect(day(page, 30)).toHaveAttribute('aria-pressed', 'false');
  });
}

test('the guest count stops at one and at the home\'s limit', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page, savedTrip.replace('guests=4', 'guests=12'));
  await bar(page).click();
  await trip(page).locator('[data-trip-change="guests"]').click();
  await expect(guests(page).locator('output')).toHaveText('12');
  await expect(guests(page).locator('[data-guest-step="1"]')).toBeDisabled();
  for (let n = 0; n < 11; n += 1) await guests(page).locator('[data-guest-step="-1"]').click();
  await expect(guests(page).locator('output')).toHaveText('1');
  await expect(guests(page).locator('[data-guest-step="-1"]')).toBeDisabled();
});

test('Save waits for a change to keep, and can clear a saved trip', async ({ page }) => {
  await calendar(page);
  await stay(page);
  await visit(page);
  await cta(page).click();
  await expect(dates(page).locator('.g-sheet-save')).toBeDisabled();
  await day(page, 10).click();
  await day(page, 14).click();
  await dates(page).locator('.g-sheet-save').click();
  await expect(openSheets(page)).toHaveCount(0);
  await bar(page).click();
  await trip(page).locator('[data-trip-change="dates"]').click();
  await dates(page).locator('.g-sheet-clear').click();
  await dates(page).locator('.g-sheet-save').click();
  await expect(page.locator('.g-arrive')).toHaveValue('');
  await expect(page.locator('[data-mobile-trip]')).toHaveText('Add dates for prices');
});

test('every weekday fits on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await calendar(page);
  await visit(page);
  await cta(page).click();
  await expect(day(page, 10)).toBeVisible();
  const body = await dates(page).locator('.g-sheet-body').evaluate(b => [b.scrollWidth, b.clientWidth]);
  expect(body[0]).toBe(body[1]);
});

test('a group that has to ask first is taken to the question section', async ({ page }) => {
  await calendar(page);
  await page.route('**/.netlify/functions/booking-availability?arrive=*', route => route.fulfill({ json: { ok: true, homes: [{ slug: 'sarasota-luxe', bookable: true }] } }));
  await page.goto(`/properties/sarasota-luxe/?arrive=${plus(t, 10)}&depart=${plus(t, 14)}&guests=10`);
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
  await expect(cta(page)).toHaveAttribute('href', '#ask-about-home');
  await page.evaluate(() => window.scrollTo(0, 1200));
  await bar(page).click();
  await trip(page).locator('.g-sheet-save').click();
  await expect(openSheets(page)).toHaveCount(0);
  await expect(page.locator('#ask-about-home')).toBeInViewport();
});

test('Forward after closing the calendar keeps a trip changed since', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await calendar(page);
  await stay(page);
  await visit(page, savedTrip);
  await page.locator('.g-dates-hit').first().click();
  await expect(day(page, 10)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect.poll(() => backStep(page)).toBe(0);
  await page.locator('.g-guests').selectOption('6');
  await expect.poll(() => tripInUrl(page)).toEqual([plus(t, 10), plus(t, 14), '6']);
  await page.evaluate(() => history.forward());
  await page.waitForTimeout(500);
  expect(await tripInUrl(page)).toEqual([plus(t, 10), plus(t, 14), '6']);
  expect(await backStep(page)).toBe(0);
});
