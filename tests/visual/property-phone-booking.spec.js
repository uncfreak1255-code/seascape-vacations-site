const { test, expect } = require('@playwright/test');

// Every home's phone page puts dates, guests and both prices on the first screen.
const homes = require('../../src/_data/properties-fallback.json');
const save50 = require('../../src/_data/save50.json');
const HOME = '/properties/the-oasis/';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const plus = n => new Date(Date.parse(today + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const trip = (a, b, guests = 8) => `?arrive=${plus(a)}&depart=${plus(b)}&guests=${guests}`;
const bar = page => page.locator('.g-mobile-booking');
const action = page => bar(page).locator('[data-booking-action]');
const dates = page => page.locator('#g-sheet-dates');
const stays = page => dates(page).locator('.g-next-stays button');

// Nights 0-39 are booked except those listed; from 40 every night is open. Minimum stay 3.
async function visit(page, query = '', { open = [], quote = { total: 991.49, beforeTax: 877.42 }, home = HOME } = {}) {
  const quotes = [];
  const free = n => n >= 40 || open.includes(n);
  const slug = home.split('/')[2];
  await page.route('**/booking-availability?home=*', r => r.fulfill({ json: { ok: true, home: slug, maxNights: 60, days: Array.from({ length: 200 }, (_, n) => ({ date: plus(n), open: free(n), checkIn: true, checkOut: true, minimumStay: 3 })) } }));
  await page.route('**/booking-availability?arrive=*', r => {
    const q = new URL(r.request().url()).searchParams;
    let bookable = true;
    for (let n = 0; n < 200; n++) if (plus(n) >= q.get('arrive') && plus(n) < q.get('depart') && !free(n)) bookable = false;
    return r.fulfill({ json: { ok: true, homes: [{ slug, bookable, reason: bookable ? null : 'booked' }] } });
  });
  await page.route('**/api/dockside-quote?*', r => {
    quotes.push(new URL(r.request().url()).searchParams);
    return quote ? r.fulfill({ json: quote }) : r.fulfill({ status: 503, body: '{}' });
  });
  await page.goto(home + query);
  await expect(page.locator('html.g-sheets-ready')).toHaveCount(1);
  return quotes;
}

test.describe('phone', () => {
  test.beforeEach(({}, info) => { test.skip(!info.project.name.includes('mobile'), 'phone only'); });

  for (const home of homes) {
    test(`calendar price view for ${home.slug}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await visit(page, trip(50, 53, 4), { home: '/properties/' + home.slug + '/' });
      await expect(bar(page)).toContainText('$991.49');
      await page.locator('[data-dates-open].g-trip-line').click();
      await expect(dates(page).locator('.g-sheet-trip')).toContainText('$877.42 before taxes');
      await expect.poll(() => page.evaluate(() => window.dataLayer
        .filter(e => e.event === 'stay_price_view' && e.payload.price_surface === 'calendar')
        .map(e => e.payload))).toEqual([{ transport_type: 'beacon', page_slug: home.slug, price_surface: 'calendar' }]);
    });
  }

  for (const home of homes) {
    test(`nested calendar prices for ${home.slug}`, async ({ page }) => {
      await checkNestedPrices(page, home, false, 'no-preference');
    });
  }

  test('a missing gallery photo does not disable nested calendar prices', async ({ page }) => {
    await page.route('**/*', route => route.request().resourceType() === 'image' ? route.abort() : route.fallback());
    await page.route('**/property-phone-booking.js', async route => {
      await page.locator('.g-gallery .g-photo-unavailable').first().waitFor({ state: 'attached' });
      await route.continue();
    });
    await checkNestedPrices(page, homes[0], false, 'reduce');
  });

  for (const motion of ['reduce', 'no-preference']) {
    for (const calendarFirst of [false, true]) {
      test(`stacked dates, calendar first ${calendarFirst}, motion ${motion}`, async ({ page }) => {
        await checkNestedPrices(page, homes[0], calendarFirst, motion);
      });
    }
  }

  async function checkNestedPrices(page, home, calendarFirst, motion) {
    await page.emulateMedia({ reducedMotion: motion });
    const quotes = await visit(page, trip(50, 53, 4), { home: '/properties/' + home.slug + '/' });
    await expect(bar(page)).toContainText('$991.49');
    const calendar = dates(page);
    const plan = page.locator('#g-sheet-trip');
    const openDates = async () => {
      await plan.locator('[data-trip-change="dates"]').click();
      await expect(page.locator('dialog[open]')).toHaveCount(2);
    };
    const views = () => page.evaluate(() => window.dataLayer
      .filter(e => e.event === 'stay_price_view' && e.payload.price_surface === 'calendar')
      .map(e => e.payload.page_slug));
    if (calendarFirst) {
      await page.locator('[data-dates-open].g-trip-line').click();
      await expect.poll(views).toEqual([home.slug]);
      await calendar.locator('.g-sheet-close').click();
      await expect(calendar).toBeHidden();
    }
    await bar(page).locator('.g-mobile-dates').click();
    await openDates();
    await expect(calendar.locator('.g-sheet-trip')).toContainText('$877.42 before taxes');
    await expect.poll(views, { timeout: 3000 }).toEqual([home.slug]);
    for (const n of [55, 58]) await calendar.locator(`.g-cal-day[data-date="${plus(n)}"]`).click();
    await expect(calendar.locator('.g-sheet-trip')).toContainText('$877.42 before taxes');
    expect(quotes.some(q => q.get('arrive') === plus(55) && q.get('depart') === plus(58))).toBe(true);
    await expect.poll(views, { timeout: 3000 }).toEqual([home.slug, home.slug]);
    await calendar.locator('.g-sheet-save').click();
    await expect(calendar).toBeHidden();
    await openDates();
    await expect(calendar.locator('.g-sheet-trip')).toContainText('$877.42 before taxes');
    await calendar.locator('.g-sheet-close').click();
    await expect(calendar).toBeHidden();
    await plan.locator('.g-sheet-close').click();
    await expect(plan).toBeHidden();
    await expect(action(page)).toHaveAttribute('href', new RegExp(`checkout/${home.listingId}.*start=${plus(55)}.*end=${plus(58)}.*numberOfGuests=4`));
    expect(await views()).toEqual([home.slug, home.slug]);
  }

  for (const [width, height] of [[390, 844], [390, 664], [375, 560]]) {
    test(`name, dates and guests clear the bar at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await visit(page, trip(50, 53));
      await expect(bar(page)).toContainText('$991.49');
      const top = (await bar(page).boundingBox()).y;
      for (const target of [page.locator('h1'), page.locator('[data-line-dates]'), page.locator('[data-line-guests]')]) {
        const box = await target.boundingBox();
        expect(box.y).toBeGreaterThan(0);
        expect(box.y + box.height).toBeLessThanOrEqual(top);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }

  test('an open stay shows both prices at one size and books the same trip', async ({ page }) => {
    const quotes = await visit(page, trip(50, 53));
    await expect(bar(page)).toContainText('$877.42 before taxes');
    await expect(bar(page)).toContainText('$991.49 Total with taxes');
    // The total the guest pays is never smaller or lighter than the price before taxes.
    const looks = await bar(page).locator('.g-price-line').evaluateAll(lines => lines.map(l => { const s = getComputedStyle(l); return [s.fontSize, s.fontWeight, s.color].join(); }));
    expect(looks).toHaveLength(2);
    expect(looks[0]).toBe(looks[1]);
    expect(looks[0]).toContain('16px,600,rgb(27, 27, 27)');
    await expect(page.locator('[data-line-dates-note]')).toHaveText('3 nights · open');
    await expect(action(page)).toHaveText('Book direct');
    await expect(action(page)).toHaveAttribute('href', new RegExp(`checkout/189511.*start=${plus(50)}.*end=${plus(53)}.*numberOfGuests=8`));
    await page.locator('[data-dates-open].g-trip-line').click();
    await expect(dates(page).locator('.g-sheet-trip')).toContainText('$877.42 before taxes');
    await expect(dates(page).locator('.g-sheet-trip')).toContainText('$991.49 Total with taxes');
    await page.waitForTimeout(600);
    expect(quotes).toHaveLength(1);
  });

  test('a failed price leaves the trip bookable and claims no taxes', async ({ page }) => {
    await visit(page, trip(50, 53), { quote: null });
    await expect(action(page)).toHaveText('Book direct');
    await expect(bar(page).locator('.g-price-line')).toHaveCount(0);
  });

  test('booked dates say so and lead to this home’s next open stays', async ({ page }) => {
    const quotes = await visit(page, trip(10, 14), { open: [20, 21, 22] });
    await expect(bar(page).locator('.g-bar-booked')).toBeVisible();
    await expect(page.locator('[data-line-dates-note]')).toHaveText('Booked at this home');
    const elsewhere = page.locator('.g-trip-elsewhere');
    await expect(elsewhere).toBeVisible();
    await expect(elsewhere).toHaveAttribute('href', new RegExp(`/properties/\\?arrive=${plus(10)}&depart=${plus(14)}&guests=8`));
    await expect(action(page)).toHaveText('Next open dates');
    await action(page).click();
    // Four nights were asked for, so the three-night gap at day 20 is not offered.
    await expect(stays(page)).toHaveCount(3);
    await expect(stays(page).first()).toHaveAttribute('data-from', plus(40));
    await expect(stays(page).first()).toHaveAttribute('data-to', plus(44));
    expect(quotes).toHaveLength(0);
    await stays(page).first().click();
    await expect(stays(page).first()).toHaveAttribute('aria-pressed', 'true');
    await expect(dates(page).locator('.g-sheet-trip')).toContainText('$991.49');
    expect(quotes).toHaveLength(1);
    // A suggestion is a draft until Save.
    await expect(page.locator('.g-arrive')).toHaveValue(plus(10));
    await dates(page).locator('.g-sheet-save').click();
    await expect(page.locator('.g-arrive')).toHaveValue(plus(40));
    await expect(action(page)).toHaveText('Book direct');
    await expect(bar(page).locator('.g-bar-booked')).toBeHidden();
  });

  test('without dates the suggestions meet the minimum stay and only open nights', async ({ page }) => {
    const quotes = await visit(page, '', { open: [5, 6, 20, 21, 22] });
    await expect(bar(page)).toContainText('Add dates for prices');
    await page.locator('[data-dates-open].g-trip-line').click();
    await expect(stays(page).first()).toHaveAttribute('data-from', plus(20));
    await expect(stays(page).first()).toHaveAttribute('data-to', plus(23));
    await expect(stays(page).nth(1)).toHaveAttribute('data-from', plus(40));
    expect(quotes).toHaveLength(0);
  });

  test('the guests row opens the count and keeps a saved change', async ({ page }) => {
    await visit(page);
    await page.locator('[data-guests-open]').click();
    await page.locator('#g-sheet-guests [data-guest-step="1"]').click();
    await page.locator('#g-sheet-guests .g-sheet-save').click();
    await expect(page.locator('[data-line-guests]')).toHaveText('2 guests');
  });

  for (const { slug, listingId, guestFacts, guests } of homes) {
    test(slug + ' fits the first screen on the smallest phones and links only to reviews it has', async ({ page }) => {
      for (const [width, height] of [[390, 664], [375, 560], [320, 568]]) {
        await page.setViewportSize({ width, height });
        await visit(page, trip(50, 53, Math.min(guests, 4)), { home: '/properties/' + slug + '/', quote: { total: 10813.42, beforeTax: 9569.4 } });
        await expect(bar(page)).toContainText('$10,813.42 Total with taxes');
        await page.evaluate(async () => { await document.fonts.ready; });
        await expect(bar(page)).toBeVisible();
        const price = bar(page).locator('.g-price-line').last();
        const fits = await price.evaluate(el => {
          const text = document.createRange();
          text.selectNodeContents(el);
          const bounds = text.getBoundingClientRect();
          const button = el.closest('.g-mobile-booking').querySelector('[data-booking-action]');
          return bounds.height <= parseFloat(getComputedStyle(el).lineHeight) + 1 &&
            bounds.left >= 0 && bounds.right <= button.getBoundingClientRect().left;
        });
        expect(fits).toBe(true);
        // Read both edges in one frame, after the sticky bar has appeared.
        const line = page.locator('[data-line-guests]');
        await expect(line).toBeVisible();
        const [guestsBottom, barTop] = await page.evaluate(() => {
          const guests = document.querySelector('[data-line-guests]').getBoundingClientRect();
          const sticky = document.querySelector('.g-mobile-booking').getBoundingClientRect();
          return [guests.bottom, sticky.top];
        });
        expect(guestsBottom).toBeGreaterThan(0);
        expect(guestsBottom).toBeLessThanOrEqual(barTop);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.unrouteAll();
      }
      const rating = page.locator('.g-heading-rating');
      if ((guestFacts.reviews || []).length) {
        await expect(rating).toHaveAttribute('href', '#reviews');
        await expect(page.locator('#reviews')).toHaveCount(1);
      } else expect(await rating.evaluateAll(all => all.filter(el => el.hasAttribute('href')).length)).toBe(0);
      await expect(page.locator('.g-phone-trip .g-save50-note')).toHaveCount(save50.listingIds.includes(String(listingId)) ? 1 : 0);
    });
  }
});

test('desktop shows none of the phone parts', async ({ page }, info) => {
  test.skip(info.project.name.includes('mobile'), 'desktop only');
  await visit(page, trip(10, 14));
  await expect(page.locator('form[data-booking-url]')).toHaveAttribute('data-availability-state', 'booked');
  for (const part of ['.g-phone-trip', '.g-photo-story', '.g-heading-rating', '.g-mobile-booking']) await expect(page.locator(part)).toBeHidden();
  await expect(page.locator('.g-heading-check')).toHaveText('See open homes');
});
