const { test, expect } = require('@playwright/test');

// Phone sheets on a home's page: amenity list, dates calendar. Availability itself is guest.js's job and is skipped in visual-test mode.
test.beforeEach(async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'phone only');
  await page.goto('/properties/dockside-dreams/?visual-test=1');
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
});

test('the amenity sheet lists every amenity and closes with Escape', async ({ page }) => {
  const total = await page.locator('[data-amenity-sheet] .g-amenity').count();
  expect(total).toBeGreaterThan(6);
  await expect(page.locator('[data-amenity-list] .g-amenity:visible')).toHaveCount(8);
  await page.locator('.g-amenities-all').scrollIntoViewIfNeeded();
  await page.locator('.g-amenities-all').click();
  const sheet = page.locator('#g-sheet-info');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('What this place offers');
  await expect(sheet.locator('.g-amenity-group').first()).toBeVisible();
  await expect(sheet.locator('.g-amenity:visible')).toHaveCount(total);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('the dates calendar fills the booking fields and the bottom bar', async ({ page }) => {
  // Empty date boxes read "Add date" instead of a blank box or mm/dd/yyyy.
  await expect(page.locator('.g-booking .g-dates-hit')).toHaveText(['Add date', 'Add date']);
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-dates');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-in date');
  await expect(sheet.locator('.g-sheet-save')).toBeDisabled();
  const days = sheet.locator('.g-cal-day:not([disabled])');
  await days.nth(10).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-out date');
  await expect(sheet.locator('.g-sheet-save')).toBeDisabled();
  await days.nth(14).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('4 nights');
  await expect(sheet.locator('.g-sheet-trip strong')).toHaveText('4 nights');
  await expect(sheet.locator('.g-sheet-head .g-sheet-clear')).toBeEnabled();
  const picked = await sheet.locator('.g-cal-day[aria-pressed="true"]').evaluateAll(nodes => nodes.map(node => node.dataset.date));
  await sheet.locator('.g-sheet-save').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.g-arrive')).toHaveValue(picked[0]);
  await expect(page.locator('.g-depart')).toHaveValue(picked[1]);
  await expect(page.locator('.g-mobile-booking [data-mobile-trip]')).toContainText('–');
  await expect(page.locator('.g-booking .g-dates-hit').first()).toHaveText(/^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}$/);
  await expect(page.locator('.g-booking .g-dates-hit').first()).toHaveClass(/is-set/);
});

test('the calendar has one tab stop, arrow keys move between days, and a tap beside the title keeps it open', async ({ page }) => {
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-dates');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-cal-day[tabindex="0"]')).toHaveCount(1);
  const first = sheet.locator('.g-cal-day[tabindex="0"]');
  await expect(first).toBeVisible();
  const firstDate = await first.getAttribute('data-date');
  await first.focus();
  await page.keyboard.press('ArrowRight');
  const moved = await page.evaluate(() => document.activeElement.dataset.date);
  expect(moved > firstDate).toBe(true);
  await page.keyboard.press('ArrowDown');
  const down = await page.evaluate(() => document.activeElement.dataset.date);
  expect((Date.parse(down) - Date.parse(moved)) / 864e5).toBe(7);
  const box = await sheet.locator('.g-sheet-title').boundingBox();
  await page.mouse.click(6, box.y + box.height / 2);
  await expect(sheet).toBeVisible();
});

// Nights come from the home's Hostaway calendar. The stay check after Save and the booking page still decide.
const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const plus = (stamp, n) => new Date(Date.parse(stamp + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

test('the calendar greys out booked nights, no-check-in days and stays under the minimum', async ({ page }) => {
  const t = todayET();
  const days = Array.from({ length: 120 }, (_, i) => ({ date: plus(t, i), open: true, checkIn: true, checkOut: true, minimumStay: 2 }));
  days[10].minimumStay = 4;
  days[12].checkIn = false;
  days[20].open = false;
  days[21].open = false;
  await page.route('**/.netlify/functions/booking-availability?home=*', route => route.fulfill({ json: { ok: true, home: 'dockside-dreams', maxNights: 60, days } }));
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-dates');
  const day = n => sheet.locator(`.g-cal-day[data-date="${plus(t, n)}"]`);
  await expect(day(20)).toBeDisabled();
  await expect(day(20)).toHaveAttribute('aria-label', /, booked$/);
  await expect(day(21)).toBeDisabled();
  await expect(day(12)).toBeDisabled();
  await expect(day(12)).toHaveClass(/is-short/);
  await expect(day(12)).toHaveAttribute('aria-label', /, no check-in$/);
  await expect(day(19)).toBeEnabled();
  // Tapping the chosen arrival again clears it, so a wrong first tap is easy to undo.
  await day(19).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-out date');
  await day(19).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('Select check-in date');
  await day(10).click();
  await expect(sheet.locator('.g-sheet-sub')).toContainText('4-night minimum.');
  await expect(day(10)).toHaveAttribute('data-tag', '4-night minimum');
  for (const n of [11, 12, 13]) await expect(day(n)).toBeDisabled();
  await expect(day(11)).toHaveAttribute('aria-label', /, under the minimum stay$/);
  await expect(day(14)).toBeEnabled();
  // Check-out may fall on the first booked day; nothing after it can.
  await expect(day(20)).toBeEnabled();
  await expect(day(20)).toHaveAttribute('aria-label', /, check-out only$/);
  await expect(day(21)).toBeDisabled();
  await expect(day(30)).toBeDisabled();
  await day(20).click();
  await expect(sheet.locator('.g-sheet-title')).toHaveText('10 nights');
  await expect(day(10)).not.toHaveAttribute('data-tag', /./);
});

test('without the home calendar every future night stays open, up to 60 nights', async ({ page }) => {
  const t = todayET();
  await page.route('**/.netlify/functions/booking-availability?home=*', route => route.fulfill({ status: 503, json: { ok: false, error: 'calendar-unavailable' } }));
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-dates');
  const day = n => sheet.locator(`.g-cal-day[data-date="${plus(t, n)}"]`);
  await day(5).click();
  await expect(day(65)).toBeEnabled();
  await expect(day(66)).toBeDisabled();
  await expect(day(66)).toHaveClass(/is-short/);
});

test('dates without a guest count open the guests sheet from the sticky bar', async ({ page }) => {
  const t = todayET();
  await page.goto(`/properties/dockside-dreams/?arrive=${plus(t, 10)}&depart=${plus(t, 14)}&visual-test=1`);
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
  await expect(page.locator('.g-arrive')).toHaveValue(plus(t, 10));
  await expect(page.locator('.g-depart')).toHaveValue(plus(t, 14));
  await expect(page.locator('.g-guests')).toHaveValue('');
  await expect(page.locator('.g-mobile-booking [data-booking-action]')).toHaveAttribute('href', '#booking');
  await page.locator('.g-mobile-booking [data-booking-action]').click();
  const sheet = page.locator('#g-sheet-guests');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.g-sheet-title')).toHaveText(/who/i);
  for (let n = 1; n < 4; n += 1) await sheet.locator('[data-guest-step="1"]').click();
  await sheet.locator('.g-sheet-save').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.g-guests')).toHaveValue('4');
});

// The booking card that explains a refused stay is hidden on phones, so the sheet has to say it.
const refused = [
  { name: 'a stay under the minimum', from: 10, to: 14, guests: 2, sheet: '#g-sheet-dates', says: /needs 10 nights/ },
  { name: 'a link with its dates reversed', from: 14, to: 10, guests: 2, sheet: '#g-sheet-dates', says: /incomplete, past or out of order/ },
  { name: 'a group over the limit', from: 10, to: 14, guests: 13, sheet: '#g-sheet-guests', says: /up to 12 guests/ },
];
for (const { name, from, to, guests, sheet: id, says } of refused) {
  test(`the sticky bar explains ${name}`, async ({ page }) => {
    const t = todayET();
    await page.route('**/.netlify/functions/booking-availability?home=*', route => route.fulfill({ status: 503, json: { ok: false } }));
    await page.route('**/.netlify/functions/booking-availability?arrive=*', route => route.fulfill({
      json: { ok: true, homes: [{ slug: 'dockside-dreams', bookable: false, reason: 'minimum-stay', minimumStay: 10 }] },
    }));
    await page.goto(`/properties/dockside-dreams/?arrive=${plus(t, from)}&depart=${plus(t, to)}&guests=${guests}`);
    await expect(page.locator('.g-form-status')).toHaveText(says);
    await page.locator('.g-mobile-booking [data-booking-action]').click();
    const sheet = page.locator(id);
    await expect(sheet.locator('.g-sheet-sub')).toBeVisible();
    await expect(sheet.locator('.g-sheet-sub')).toHaveText(says);
    await expect(sheet).toHaveAccessibleName(says);
    if (id === '#g-sheet-guests') {
      // The sheet opens on the most this home takes, so Save alone makes the group fit.
      await expect(sheet.locator('output')).toHaveText('12');
      await sheet.locator('.g-sheet-save').click();
      await expect(page.locator('.g-guests')).toHaveValue('12');
    }
    else {
      await sheet.locator(`[data-date="${plus(t, 20)}"]`).click();
      await expect(sheet.locator('.g-sheet-sub')).not.toHaveText(says);
    }
  });
}
