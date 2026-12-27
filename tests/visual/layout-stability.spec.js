const { test, expect } = require('@playwright/test');
const { registerStableNetwork } = require('./test-helpers');

const rect = locator => locator.evaluate(node => {
  const { x, y, width, height } = node.getBoundingClientRect();
  return { x, y, width, height };
});
function sameBox(before, after) {
  for (const key of ['x', 'y', 'width', 'height']) expect(Math.abs(before[key] - after[key]), key).toBeLessThan(1);
}

test('homepage keeps its geometry while scene and collection scripts arrive', async ({ page }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route(/\/assets\/js\/home-(scenes|deck)\.js$/, async route => { await ready; await route.continue(); });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await page.locator('#home-trip').waitFor({ state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const before = await rect(page.locator('#home-trip'));
    const card = await rect(page.locator('.g-postcard').first());
    release();
    await expect(page.locator('.g-postcard').first()).toHaveAttribute('aria-hidden', 'false');
    sameBox(before, await rect(page.locator('#home-trip')));
    sameBox(card, await rect(page.locator('.g-postcard').first()));
  } finally { release(); }
});

test('catalog compare controls keep their space before enhancement', async ({ page }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/js/catalog.js', async route => { await ready; await route.continue(); });
  try {
    await page.goto('/properties/', { waitUntil: 'commit' });
    const name = page.locator('.catalog-card .g-card-name').first();
    await name.waitFor({ state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const before = await rect(name);
    release();
    await expect(page.locator('[data-compare]').first()).toBeVisible();
    sameBox(before, await rect(name));
  } finally { release(); }
});

test('booking answers do not move the panel or its following action', async ({ page, isMobile }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/.netlify/functions/booking-availability?**', async route => {
    await ready;
    await route.fulfill({ json: { ok: true, homes: [{ slug: 'dockside-dreams', bookable: true, reason: null }] } });
  });
  try {
    await page.goto('/properties/dockside-dreams/?arrive=2027-03-05&depart=2027-03-12&guests=8');
    await expect(page.locator('.g-form-status')).toHaveText('Checking these dates.');
    await page.evaluate(() => document.fonts.ready);
    const panel = page.locator(isMobile ? '.g-mobile-booking' : '#booking');
    const action = panel.locator('[data-booking-action]');
    await expect(panel).toBeVisible();
    await expect(action).toBeVisible();
    const before = await rect(panel);
    const button = await rect(action);
    release();
    await expect(page.locator('.g-form-status')).toContainText('These dates are open.');
    sameBox(before, await rect(panel));
    sameBox(button, await rect(action));
  } finally { release(); }
});

test('review controls keep their bounds when the selected review changes', async ({ page, isMobile }) => {
  await registerStableNetwork(page);
  await page.goto('/properties/dockside-dreams/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#reviews').scrollIntoViewIfNeeded();
  const count = page.locator('.review-count');
  await expect(count).toHaveText('01 / 03');
  const track = page.locator('.review-track');
  const frame = isMobile ? track : count;
  await expect(frame).toBeVisible();
  const before = await rect(frame);
  if (isMobile) {
    await expect(page.getByRole('button', { name: 'Next review', exact: true })).toBeHidden();
    await track.press('ArrowRight');
  } else {
    await page.getByRole('button', { name: 'Next review', exact: true }).click();
  }
  await expect(count).toHaveText('02 / 03');
  sameBox(before, await rect(frame));
});

test('the compare button keeps its bounds when its label changes', async ({ page }) => {
  await registerStableNetwork(page);
  await page.goto('/properties/');
  await page.evaluate(() => document.fonts.ready);
  const button = page.locator('[data-compare]').first();
  await button.scrollIntoViewIfNeeded();
  const before = await rect(button);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  sameBox(before, await rect(button));
});

test('comparison actions stay put as the selected count and hint change', async ({ page }) => {
  await registerStableNetwork(page);
  await page.goto('/properties/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('[data-compare]').first().click();
  const button = page.locator('#open-comparison');
  const before = await rect(button);
  await page.locator('[data-compare]').nth(1).click();
  await expect(button).toBeEnabled();
  sameBox(before, await rect(button));
});

test('a delayed signup outcome preserves the form frame and following section', async ({ page }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/.netlify/functions/guest-email-capture', async route => {
    await ready;
    await route.fulfill({ json: { tagged: true, captureState: 'guest_capture_tag_applied' } });
  });
  try {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#email-signup');
    await section.scrollIntoViewIfNeeded();
    await section.locator('[name="name"]').fill('Layout Test');
    await section.locator('[name="email"]').fill('layout-test@example.com');
    const before = await rect(section);
    const body = await rect(section.locator('.g-home-signup-body'));
    await section.getByRole('button', { name: 'Get my $50 code', exact: true }).click();
    release();
    await expect(section.locator('[data-email-capture-success]')).toBeVisible();
    sameBox(before, await rect(section));
    sameBox(body, await rect(section.locator('.g-home-signup-body')));
  } finally { release(); }
});

test('phone story keeps the same frame when video metadata arrives', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The desktop frame already has a constrained grid column.');
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/media/**', async route => { await ready; await route.continue(); });
  try {
    await page.goto('/properties/dockside-dreams/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#stay-story').scrollIntoViewIfNeeded();
    const before = await rect(page.locator('.stay-story-player'));
    release();
    await page.waitForFunction(() => document.getElementById('stay-story-film').readyState >= 1);
    sameBox(before, await rect(page.locator('.stay-story-player')));
  } finally { release(); }
});

test('rainy-day planner reserves the selected result before its script arrives', async ({ page }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/js/rainy-day.js', async route => { await ready; await route.continue(); });
  try {
    await page.goto('/guides/rainy-day-activities-bradenton-sarasota/', { waitUntil: 'commit' });
    await page.locator('.fx-plan-output').waitFor({ state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const before = await rect(page.locator('.fx-plan-output'));
    release();
    await expect(page.locator('html')).toHaveClass(/rainy-day-ready/);
    sameBox(before, await rect(page.locator('.fx-plan-output')));
  } finally { release(); }
});

test('lazy guide images cannot widen a phone viewport when they arrive', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Viewport expansion is specific to the mobile layout viewport.');
  await registerStableNetwork(page);
  await page.goto('/guides/pet-friendly-anna-maria-island/');
  const before = await page.evaluate(() => innerWidth);
  const images = page.locator('.related-card img');
  await images.first().scrollIntoViewIfNeeded();
  await expect(images).toHaveCount(3);
  await page.waitForFunction(() => [...document.querySelectorAll('.related-card img')].every(img => img.complete && img.naturalWidth));
  expect(await page.evaluate(() => innerWidth)).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(before);
  for (const image of await images.all()) {
    expect(Number(await image.getAttribute('width'))).toBeGreaterThan(0);
    expect(Number(await image.getAttribute('height'))).toBeGreaterThan(0);
  }
});

test('a failed external card photo retains its reserved frame', async ({ page }) => {
  await registerStableNetwork(page);
  let fail;
  const ready = new Promise(resolve => { fail = resolve; });
  await page.route('https://bookingenginecdn.hostaway.com/**', async route => { await ready; await route.abort(); });
  try {
    await page.goto('/guides/bradenton-vs-sarasota-beaches/');
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator('.property-card').first();
    await card.scrollIntoViewIfNeeded();
    const before = await rect(card);
    fail();
    await page.waitForFunction(() => [...document.querySelectorAll('.property-card img')].every(img => img.complete));
    sameBox(before, await rect(card));
  } finally { fail(); }
});

test('the phone booking bar reserves its largest action while HTML arrives', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The collection booking bar is mobile only.');
  await registerStableNetwork(page);
  await page.goto('/stays/snowbird-rentals-florida-gulf-coast/');
  const bar = page.locator('.sticky-mobile-cta');
  const button = await bar.locator('.btn').evaluate(node => {
    const html = node.outerHTML;
    node.remove();
    return html;
  });
  const before = await rect(bar);
  await bar.evaluate((node, html) => node.insertAdjacentHTML('beforeend', html), button);
  sameBox(before, await rect(bar));
});

test('owner home photo keeps its section and the review action steady while loading', async ({ page }) => {
  await registerStableNetwork(page);
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  await page.route(/\/images\/homes\/dockside-dreams\/04(?:-800)?\.webp$/, async route => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/property-management/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    const wrap = page.locator('.owner-intro>.g-wrap');
    const photo = page.locator('.g-owner-editorial-proof img');
    const form = page.locator('.owner-intro .g-button');
    const beforeWrap = await rect(wrap);
    const beforePhoto = await rect(photo);
    const beforeForm = await rect(form);
    release();
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    sameBox(beforeWrap, await rect(wrap));
    sameBox(beforePhoto, await rect(photo));
    sameBox(beforeForm, await rect(form));
  } finally { release(); }
});

test('owner 1-step form keeps the hero wrap bounds steady on hydration and contact routing', async ({ page }) => {
  await registerStableNetwork(page);
  await page.goto('/property-management/');
  await page.evaluate(() => document.fonts.ready);
  const docRect = locator => locator.evaluate(node => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x: x + window.scrollX, y: y + window.scrollY, width, height };
  });
  const wrap = page.locator('.owner-intro>.g-wrap');
  await page.locator('.owner-intro .g-button').click();
  const card = page.locator('#owner-cta');
  const beforeWrap = await docRect(wrap);
  const beforeCard = await docRect(card);
  await card.locator('[name="phone_or_email"]').fill('owner@example.com');
  await card.locator('[name="phone_or_email"]').fill('(941) 555-0142');
  sameBox(beforeWrap, await docRect(wrap));
  sameBox(beforeCard, await docRect(card));
});
