const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { registerStableNetwork } = require('./test-helpers');

async function visit(page) {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-09-09T16:00:00Z'));
  await page.goto('/?utm_source=mailchimp&utm_medium=email&utm_campaign=guest_social_proof', { waitUntil: 'networkidle' });
}
async function fillSignup(page) {
  await page.locator('#email-signup').getByLabel('First name', { exact: true }).fill('Test Guest');
  await page.locator('#email-signup').getByLabel('Email address', { exact: true }).fill('waterline-test@example.com');
}

test('owners have a navigation path and a homepage path to the existing review form', async ({ page, isMobile }) => {
  await visit(page);
  const headerOwners = page.locator('.g-header-owners');
  if (isMobile) {
    await expect(headerOwners).toBeVisible();
    await expect(headerOwners).toHaveAttribute('href', '/property-management/');
    const phone = await page.locator('.g-header-phone').boundingBox();
    const owners = await headerOwners.boundingBox();
    const menu = await page.getByRole('button', { name: 'Open menu', exact: true }).boundingBox();
    expect(owners.x).toBeGreaterThan(phone.x + phone.width);
    expect(menu.x).toBeGreaterThan(owners.x + owners.width - 1);
    expect(owners.height).toBeGreaterThanOrEqual(44);
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    await expect(page.locator('#guest-menu a[href="/property-management/"]')).toBeVisible();
    await expect(page.locator('#guest-menu a[href="/property-management/"]')).toHaveAttribute('data-track-event', 'owner_primary_cta_click');
  } else {
    await expect(headerOwners).toBeHidden();
    await expect(page.locator('.g-nav a[href="/property-management/"]')).toBeVisible();
  }
  const owner = page.locator('.g-home-owners');
  await expect(owner.getByRole('link', { name: 'Request a revenue review' })).toHaveAttribute('href', '/property-management/#owner-cta');
  await owner.getByRole('link', { name: 'Request a revenue review' }).click();
  await expect(page).toHaveURL(/\/property-management\/#owner-cta$/);
  const form = page.locator('form[name="owner-revenue-teardown"]');
  await expect(form).toBeVisible();
  await expect(form).toHaveAttribute('method', /post/i);
  await expect(form).toHaveAttribute('action', '/property-management/revenue-review-requested/');
  for (const name of ['property_address', 'name', 'phone_or_email', 'email', 'phone']) {
    await expect(form.locator('[name="' + name + '"]')).toHaveCount(1);
  }
  await expect(form.getByLabel('Listing link or street address')).toBeVisible();
  await expect(form.getByLabel('Name')).toBeVisible();
  await expect(form.getByLabel('Phone or Email')).toBeVisible();
  await expect(form.getByRole('button', { name: 'Get my review', exact: true })).toBeVisible();
  await expect(form.locator('a[data-placement="hero-call-text"]')).toHaveAttribute('href', 'tel:+19417048545');
});

test('phone signup follows the stacked homes, then the owner band, before reviews and guides (#1104)', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone order');
  await visit(page);
  const cards = page.locator('.g-postcard');
  await expect(cards).toHaveCount(8);
  const lastCard = await cards.last().boundingBox();
  const compare = await page.locator('.g-collection-end').boundingBox();
  const owners = await page.locator('.g-home-owners').boundingBox();
  const reviews = await page.locator('.g-home-reviews').boundingBox();
  const guides = await page.locator('.g-local').boundingBox();
  const signup = await page.locator('.g-home-signup').boundingBox();
  expect(compare.y).toBeGreaterThan(lastCard.y);
  expect(signup.y).toBeGreaterThan(compare.y);
  expect(owners.y).toBeGreaterThan(signup.y);
  expect(reviews.y).toBeGreaterThan(owners.y);
  expect(guides.y).toBeGreaterThan(owners.y);
});

test('owner hub keeps Revenue Review and does not duplicate Owners in the header', async ({ page, isMobile }) => {
  await registerStableNetwork(page);
  await page.goto('/property-management/', { waitUntil: 'networkidle' });
  await expect(page.locator('.g-header-owners')).toHaveCount(0);
  const headerCta = page.locator('.g-header-actions a.g-button');
  if (isMobile) {
    await expect(headerCta).toBeVisible();
    await expect(headerCta).toContainText('Revenue Review');
  }
});

test('phone catalog keeps Owners next to Menu without sideways overflow', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone header');
  await registerStableNetwork(page);
  await page.goto('/properties/', { waitUntil: 'networkidle' });
  const headerOwners = page.locator('.g-header-owners');
  await expect(headerOwners).toBeVisible();
  await expect(page.locator('.g-header-actions a.g-button')).toBeHidden();
  const menu = await page.getByRole('button', { name: 'Open menu', exact: true }).boundingBox();
  const viewport = page.viewportSize();
  expect(menu.x + menu.width).toBeLessThanOrEqual(viewport.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('owner hub hero form validates 3 required fields and routes phone_or_email cleanly without PII in analytics', async ({ page }) => {
  await visit(page);
  await page.locator('.g-home-owners a[href="/property-management/#owner-cta"]').click();
  const form = page.locator('form[name="owner-revenue-teardown"]');
  const listing = form.locator('[name="property_address"]');
  const name = form.locator('[name="name"]');
  const contact = form.locator('[name="phone_or_email"]');
  const hiddenEmail = form.locator('input[type="hidden"][name="email"]');
  const hiddenPhone = form.locator('input[type="hidden"][name="phone"]');

  await expect(listing).toHaveAttribute('required', '');
  await expect(name).toHaveAttribute('required', '');
  await expect(contact).toHaveAttribute('required', '');
  await expect(contact).toHaveAttribute('autocomplete', 'on');
  await expect(contact).toHaveAttribute('inputmode', 'text');

  await listing.fill('4250 Palm Ave, Sarasota');
  await name.fill('Test Owner');
  await contact.fill('test-owner@example.com');
  await expect(hiddenEmail).toHaveValue('test-owner@example.com');
  await expect(hiddenPhone).toHaveValue('');

  // Switching from email to phone must clear the opposite hidden input.
  await contact.fill('(941) 555-0142');
  await expect(hiddenPhone).toHaveValue('(941) 555-0142');
  await expect(hiddenEmail).toHaveValue('');

  await page.evaluate(() => {
    HTMLFormElement.prototype.submit = function () {
      if (this.getAttribute('name') === 'owner-revenue-teardown') {
        const data = new FormData(this);
        window.__ownerHeroSubmission = {
          property_address: data.get('property_address'),
          name: data.get('name'),
          phone_or_email: data.get('phone_or_email'),
          email: data.get('email'),
          phone: data.get('phone')
        };
      }
    };
  });
  await form.getByRole('button', { name: 'Get my review', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__ownerHeroSubmission)).toEqual({
    property_address: '4250 Palm Ave, Sarasota',
    name: 'Test Owner',
    phone_or_email: '(941) 555-0142',
    email: '',
    phone: '(941) 555-0142'
  });

  const analytics = await page.evaluate(() => JSON.stringify(window.dataLayer || []));
  expect(analytics).toContain('owner_form_submit');
  expect(analytics).not.toContain('4250 Palm Ave, Sarasota');
  expect(analytics).not.toContain('Test Owner');
  expect(analytics).not.toContain('941) 555-0142');
  expect(analytics).not.toContain('test-owner@example.com');
});

test('generated owner pages require the same submitter authority before the review form submits', async ({ page }) => {
  await registerStableNetwork(page);
  await page.goto('/property-management/airbnb-management-services-sarasota/', { waitUntil: 'networkidle' });
  const form = page.locator('#owner-cta form[name="owner-revenue-teardown"]');
  const authority = form.locator('[name="submitter_authority"]');

  await expect(authority).toHaveAttribute('required', '');
  await expect(authority).toHaveAttribute('value', 'owner_or_authorized_representative');
  await expect(form.locator('[name="owner_statement"]')).not.toHaveAttribute('required', '');
  await expect(form.locator('[name="heard_about"]')).toHaveCount(1);
  await expect(form.locator('[name="heard_about_prompt"]')).toHaveCount(1);
  await expect(form.locator('[name="heard_about"]')).not.toHaveAttribute('required', '');

  await form.locator('[name="name"]').fill('Test Owner');
  await form.locator('[name="email"]').fill('test-owner@example.com');
  await form.getByText('Add more, if you like').click();
  await form.locator('[name="what_feels_off"]').fill('I want to understand my current payout.');
  expect(await form.evaluate((el) => el.checkValidity())).toBe(false);
  expect(await authority.evaluate((el) => el.validity.valueMissing)).toBe(true);

  await form.getByText('I confirm I am the property owner or an authorized representative for this property.').click();
  await expect(authority).toBeChecked();
  expect(await form.evaluate((el) => el.checkValidity())).toBe(true);
});

test('signup posts once, carries consent context, and reveals SAVE50 only after completion', async ({ page, isMobile }) => {
  await visit(page);
  expect(await page.locator('#email-signup').innerText()).not.toContain('SAVE50');
  const submitted = [];
  let finish;
  await page.route('**/.netlify/functions/guest-email-capture', async route => {
    submitted.push(route.request().postDataJSON());
    await new Promise(resolve => { finish = resolve; });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ tagged: true, captureState: 'guest_capture_tag_applied' }) });
  });
  await fillSignup(page);
  const button = page.locator('#email-signup').getByRole('button', { name: 'Get my $50 code', exact: true });
  await button.click();
  await expect.poll(() => submitted.length).toBe(1);
  await button.click();
  await expect(page.locator('#email-signup [data-email-capture-success]')).toBeHidden();
  expect(await page.locator('#email-signup').innerText()).not.toContain('SAVE50');
  expect(submitted).toHaveLength(1);
  expect(await page.evaluate(() => (window.dataLayer || []).filter(entry => entry.event === 'email_capture_submit').length)).toBe(1);
  expect(submitted[0]).toMatchObject({ name: 'Test Guest', email: 'waterline-test@example.com', formName: 'email_capture', pagePath: '/', pageSlug: 'home', placement: isMobile ? 'home_inline_mobile' : 'home_inline', deliveryChannel: 'email', consentBasis: 'guest_requested_email_followup' });
  expect(submitted[0].submissionId).toBeTruthy();
  finish();
  const success = page.locator('#email-signup [data-email-capture-success]');
  await expect(success).toBeVisible();
  await expect(success).toContainText('SAVE50');
  await expect(page.locator('#email-signup [data-guest-email-form]')).toBeHidden();
  await success.getByRole('link', { name: 'Find your home' }).click();
  await expect(page).toHaveURL(/\/properties\/\?.*promo=save50/);
  await expect(page.locator('[data-save50-offer]')).toBeVisible();
  const analytics = await page.evaluate(() => JSON.stringify(window.dataLayer || []));
  expect(analytics).not.toContain('waterline-test@example.com');
  expect(analytics).not.toContain('Test Guest');
});

test('pending capture never claims a completed signup or reveals the success offer', async ({ page }) => {
  await visit(page);
  await page.route('**/.netlify/functions/guest-email-capture', route => route.fulfill({ status: 202, contentType: 'application/json', body: '{"captureState":"retry_queued"}' }));
  await fillSignup(page);
  await page.locator('#email-signup').getByRole('button', { name: 'Get my $50 code', exact: true }).click();
  await expect(page.locator('#email-signup [data-email-capture-pending]')).toBeVisible();
  await expect(page.locator('#email-signup [data-email-capture-success]')).toBeHidden();
  await expect(page.locator('#email-signup [data-guest-email-form]')).toBeHidden();
});

test('failed capture preserves entered fields and retries with the same submission identity', async ({ page }) => {
  await visit(page);
  expect(await page.locator('#email-signup').innerText()).not.toContain('SAVE50');
  const submitted = [];
  await page.route('**/.netlify/functions/guest-email-capture', async route => {
    submitted.push(route.request().postDataJSON());
    await route.fulfill({ status: submitted.length === 1 ? 503 : 200, contentType: 'application/json', body: submitted.length === 1 ? '{"reason":"temporarily_unavailable"}' : '{"tagged":true}' });
  });
  await fillSignup(page);
  await page.locator('#email-signup').getByRole('button', { name: 'Get my $50 code', exact: true }).click();
  await expect(page.locator('#email-signup [data-email-capture-error]')).toBeVisible();
  await expect(page.locator('#email-signup').getByLabel('Email address', { exact: true })).toHaveValue('waterline-test@example.com');
  await expect(page.locator('#email-signup [data-email-capture-success]')).toBeHidden();
  await page.locator('#email-signup').getByRole('button', { name: 'Get my $50 code', exact: true }).click();
  await expect(page.locator('#email-signup [data-email-capture-success]')).toBeVisible();
  expect(submitted).toHaveLength(2);
  expect(submitted[1].submissionId).toBe(submitted[0].submissionId);
});

test('signup requires valid fields and remains accessible without overflowing', async ({ page }) => {
  await visit(page);
  let requests = 0;
  await page.route('**/.netlify/functions/guest-email-capture', route => { requests++; return route.abort(); });
  await page.locator('#email-signup').getByRole('button', { name: 'Get my $50 code', exact: true }).click();
  expect(requests).toBe(0);
  await expect(page.locator('#home-signup-name:invalid')).toHaveCount(1);
  const result = await new AxeBuilder({ page }).include('.g-home-signup').include('.g-home-owners').analyze();
  expect(result.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('no-JavaScript visitors retain owner access without an unsafe signup submission', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await registerStableNetwork(page);
  await page.goto(baseURL + '/', { waitUntil: 'networkidle' });
  await expect(page.locator('#email-signup [data-guest-email-form]')).toBeHidden();
  await expect(page.locator('#email-signup [data-email-capture-unavailable]')).toBeVisible();
  await expect(page.locator('.g-home-owners a[href="/property-management/#owner-cta"]')).toBeVisible();
  await context.close();
});

for (const [size, viewport] of Object.entries({ computer: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } })) {
  test(`sarasota owner review: a small photo opens larger, on that photo (${size})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/property-management/airbnb-management-services-sarasota/');
    const strip = page.locator('.sr-strip a');
    await expect(strip).toHaveCount(12);
    await strip.nth(9).click();
    const viewer = page.locator('#review-photos');
    await expect(viewer).toBeVisible();
    if (size === 'computer') {
      await expect(viewer.locator('[data-plb-stage-label]')).toHaveText('Pool at dusk');
      const next = viewer.getByRole('button', { name: 'Next photo' });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
      await expect(viewer.locator('[data-plb-stage-position]')).toHaveText('11 of 12');
    } else {
      await expect(viewer.locator('[data-plb-photo]').nth(9)).toBeInViewport();
    }
    await viewer.getByRole('button', { name: 'Close' }).click();
    await expect(viewer).toBeHidden();
    await expect(strip.nth(9)).toBeFocused();
  });
}
