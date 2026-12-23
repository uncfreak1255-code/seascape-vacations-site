const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const properties = require('../../src/_data/properties-fallback.json');
const save50 = require('../../src/_data/save50.json');
const { roomParts } = require('../../scripts/property-amenity-items');
const { axeBlocking, openTripSheet, registerStableNetwork, prepareFullPageScreenshot } = require('./test-helpers');
const itinerary = 'arrive=2026-11-07&depart=2026-11-14&guests=8';
const availabilityStatus = 'Choose your dates and group size. You’ll see the full price before you pay.';
const datesOpenStatus = 'These dates are open. Book with Seascape’s local team. Review the full price before you pay.';
const groupNeededStatus = 'These dates are open. Choose your group size to book them.';
const simulatedCheckout = {status:200,contentType:'text/html',body:'<h1>Simulated checkout navigation only</h1>'};
async function visit(page, route) {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-09-04T16:00:00Z'));
  await page.goto(route, { waitUntil:'networkidle' });
}
function quoteParams(href) {
  const u=new URL(href);return {start:u.searchParams.get('start'),end:u.searchParams.get('end'),guests:u.searchParams.get('numberOfGuests')};
}

test('homepage search reaches the matching collection without losing the trip', async ({ page }) => {
  await visit(page,'/');
  await openTripSheet(page);
  await page.locator('.g-arrive').fill('2026-11-07',{force:true});
  await page.locator('.g-depart').fill('2026-11-14',{force:true});
  await page.locator('.g-guests').selectOption('14',{force:true});
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page.locator('.catalog-card:visible')).toHaveCount(1);
  await expect(page.locator('.catalog-card:visible')).toHaveAttribute('data-property','the-oasis');
  await expect(page.locator('#trip-arrive')).toHaveValue('2026-11-07');
  await expect(page.locator('#trip-guests')).toHaveValue('14');
});

for (const p of properties) test(p.name+': identity, sleeping, reviews, real photos, schema and checkout agree', async ({ page, context }) => {
  const events=[];
  await page.exposeFunction('__recordOutbound',event=>{events.push(event);});
  await visit(page,'/properties/'+p.slug+'/?'+itinerary+'&email=private@example.com');
  // Only the destination page is simulated; this test never reserves or pays.
  await page.route('https://book.seascape-vacations.com/**', route=>route.fulfill(simulatedCheckout));
  await page.evaluate(() => { window.seascapeTrackEvent = (name, payload) => window.__recordOutbound({name, payload}); });
  await expect(page.locator('main h1')).toHaveText(p.name);
  await expect(page.locator('.g-sleeping-list li')).toHaveText(p.guestFacts.sleeping.map(text=>{const room=roomParts(text);return room.name+room.beds;}));
  const schema=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>JSON.parse(n.textContent)));
  const rental=schema.find(n=>n['@type']==='VacationRental');
  expect(rental.name).toBe(p.name);expect(rental.identifier).toBe('seascape-'+new URL(p.guestFacts.sourceUrl).pathname.split('/').pop());
  expect(rental.containsPlace.numberOfBedrooms).toBe(p.bedrooms);
  expect(rental.containsPlace.numberOfBathroomsTotal).toBe(p.bathrooms);
  expect(rental.containsPlace.occupancy.value).toBe(p.guests);
  expect(rental.review || []).toHaveLength(p.guestFacts.reviews.length);
  if (p.slug === 'relaxing-oasis') {
    // Indexable since #1153 with area-level geo since #1235; no reviews until proof lands.
    expect(rental.review).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index,\s*follow/);
    await expect(page.locator('#reviews')).toHaveCount(0);
  }
  expect(schema.filter(n=>n['@type']==='Review')).toHaveLength(0);
  await page.locator('[data-open-gallery]').click();
  const dialog=page.locator('.g-photo-dialog');await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveCount(p.photography.photos.length);
  await page.waitForFunction(()=>[...document.querySelectorAll('.g-photo-dialog img')].every(img=>img.complete&&img.naturalWidth>0));
  expect(await dialog.locator('img').evaluateAll(nodes=>nodes.map(n=>({src:new URL(n.currentSrc).pathname,slug:n.dataset.propertyPhoto})).sort((a,b)=>a.src.localeCompare(b.src)))).toEqual(p.photography.photos.map(photo=>({src:photo.src,slug:p.slug})).sort((a,b)=>a.src.localeCompare(b.src)));
  await page.keyboard.press('Escape');await expect(dialog).toBeHidden();await expect(page.locator('[data-open-gallery]')).toBeFocused();
  await page.locator('.g-arrive').fill('2026-12-05',{force:true});
  await page.locator('.g-depart').fill('2026-12-12',{force:true});
  await page.locator('.g-guests').selectOption('6',{force:true});
  await page.locator('[data-booking-action]:visible').first().click();
  await page.waitForURL(/book\.seascape-vacations\.com\/checkout\//);
  // The priced checkout for this home opens in the same tab.
  expect(context.pages()).toHaveLength(1);
  expect(new URL(page.url()).pathname).toBe(new URL(p.guestFacts.sourceUrl).pathname.replace('/listings/','/checkout/'));
  expect(quoteParams(page.url())).toEqual({start:'2026-12-05',end:'2026-12-12',guests:'6'});
  const outbound = new URL(page.url());
  const event = events.find(item => item.name === 'property_booking_page_click');
  expect(event.payload.booking_handoff_id).toBe(outbound.searchParams.get('sv_handoff_id'));
  expect(event.payload.booking_session_id).toBe(outbound.searchParams.get('sv_session_id'));
  expect(event.payload.booking_property_slug).toBe(p.slug);
  expect(JSON.stringify(event)).not.toContain('private@example.com');
  await page.goBack();
  await page.locator('.property-trip-context a[data-trip-link]').evaluate((link)=>link.click());
  await expect(page.locator('#trip-arrive')).toHaveValue('2026-12-05');await expect(page.locator('#trip-guests')).toHaveValue('6');
});

test('oversized groups cannot bypass the property form through its checkout link',async({page})=>{
  for(const count of ['16','17']){
    await visit(page,'/properties/dockside-dreams/?guests='+count);
    await expect(page.locator('.g-guests')).toHaveValue(count);
    await expect(page.locator('[data-property-checkout]')).not.toHaveAttribute('href',/./);
    await expect(page.locator('.g-form-status')).toContainText('up to 12 guests');
    await page.locator('button[data-booking-action]').evaluate((btn)=>btn.click());
    await expect(page).toHaveURL(/properties\/dockside-dreams/);
    await page.locator('.property-trip-context a[data-trip-link]').evaluate((link)=>link.click());
    await expect(page.locator('#trip-guests')).toHaveValue(count);
  }
});

test('clearing dates stays cleared and prepared questions omit private URL fields',async({page})=>{
  await visit(page,'/properties/dockside-dreams/?'+itinerary+'&email=guest@example.com&sv_session_id=secret&payment_intent=private');
  await page.locator('.g-arrive').fill('',{force:true});await page.locator('.g-depart').fill('',{force:true});
  await page.getByLabel('What would you like to check?').selectOption('boat and parking space');
  const email=decodeURIComponent(await page.locator('[data-question-email]').getAttribute('href'));
  expect(email).toContain('Dockside Dreams');expect(email).toContain('Flexible dates');expect(email).toContain('8 guests');
  expect(email).not.toMatch(/guest@example|secret|payment_intent|2026-11-07/);
  expect(quoteParams(await page.locator('[data-property-checkout]').getAttribute('href'))).toEqual({start:null,end:null,guests:'8'});
  await page.locator('.property-trip-context a[data-trip-link]').evaluate((link)=>link.click());await expect(page.locator('#trip-arrive')).toHaveValue('');
});

test('correcting an oversized group restores the normal availability status',async({page})=>{
  for(const count of ['16','17']){
    await visit(page,'/properties/dockside-dreams/?guests='+count);
    await expect(page.locator('.g-form-status')).toContainText('up to 12 guests');
    await expect(page.locator('[data-property-checkout]')).not.toHaveAttribute('href',/./);
    await page.locator('.g-guests').selectOption('8',{force:true});
    await expect(page.locator('[data-property-checkout]')).toHaveAttribute('href',/listings\/206016/);
    await expect(page.locator('.g-form-status')).toHaveText(availabilityStatus);
    expect(quoteParams(await page.locator('[data-property-checkout]').getAttribute('href'))).toEqual({start:null,end:null,guests:'8'});
  }
});

test('invalid dates recover and incomplete edits do not open checkout',async({page},testInfo)=>{
  await visit(page,'/properties/the-oasis/?arrive=2026-11-14&depart=2026-11-07');
  await expect(page.locator('.g-form-status')).toContainText('Choose new dates');
  await page.locator('.g-arrive').fill('2026-11-07',{force:true});
  await page.locator('button[data-booking-action]').evaluate((btn)=>btn.click());
  expect(await page.locator('.g-depart').evaluate(input=>input.checkValidity())).toBe(false);
  await page.locator('.g-depart').fill('2026-11-14',{force:true});
  // Open dates with no group size ask for the group before the checkout opens.
  await expect(page.locator('.g-form-status')).toHaveText(groupNeededStatus);
  await page.locator('button[data-booking-action]').evaluate((btn)=>btn.click());
  if(!testInfo.project.name.includes('mobile')) await expect(page.locator('.g-guests')).toBeFocused();
  await expect(page).toHaveURL(/properties\/the-oasis/);
  await page.locator('.g-guests').selectOption('6',{force:true});
  await expect(page.locator('.g-form-status')).toHaveText(datesOpenStatus);
  await expect(page.locator('[data-property-checkout]')).toHaveAttribute('href',/checkout\/189511/);
  await page.locator('.g-arrive').fill('',{force:true});
  await page.locator('.g-depart').fill('',{force:true});
  await page.locator('.g-guests').evaluate((el)=>el.dispatchEvent(new Event('change',{bubbles:true})));
  await expect(page.locator('.g-form-status')).toHaveText(availabilityStatus);
});

test('a missing accommodation photo is explicit and cannot pass visual proof',async({page})=>{
  await visit(page,'/');
  await page.route(/\/images\/homes\/the-oasis\/(?:01(?:-800)?|hero-clarity(?:-mobile)?)\.webp$/,route=>route.abort());
  await page.reload({waitUntil:'networkidle'});
  await expect(page.locator('[data-photo-failed]').first()).toBeVisible();
  expect(await page.locator('img[src*="seascape-og-default"]').count()).toBe(0);
  await expect(prepareFullPageScreenshot(page)).rejects.toThrow(/Refusing visual proof/);
});

test('mobile menu and booking shortcut are usable, with no critical automated accessibility violations',async({page},testInfo)=>{
  for(const route of ['/','/properties/dockside-dreams/?'+itinerary]){
    await visit(page,route);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const results=await new AxeBuilder({page}).analyze();expect(axeBlocking(results.violations)).toEqual([]);
  }
  if(testInfo.project.name.includes('mobile')){
    await page.getByRole('button',{name:'Open menu',exact:true}).click();await expect(page.locator('#guest-menu')).toBeVisible();
    await page.keyboard.press('Escape');await expect(page.locator('#guest-menu')).toBeHidden();
    await expect(page.locator('.g-mobile-booking')).toBeVisible();
    await expect(page.locator('.g-booking')).toBeHidden();
  }
});

test('without JavaScript the home form, interior photos, rules and matching booking destination remain',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});const page=await context.newPage();
  await registerStableNetwork(page);await page.goto('/');await expect(page.locator('form[action="/properties/#catalog-heading"]')).toBeVisible();
  await page.locator('#home-trip-guests').selectOption('12');
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page).toHaveURL(/\/properties\/\?.*guests=12#catalog-heading$/);
  // The heading is screen-reader-only on phones; the list of homes it labels must be on screen.
  await expect(page.locator('.catalog-collection')).toBeInViewport();
  await page.goto('/properties/bradenton-pool-home/');await expect(page.locator('#sleeping')).toContainText('Bedroom');
  await page.getByText('House rules',{exact:true}).click();await expect(page.locator('#before-booking')).toContainText(properties.find(p=>p.slug==='bradenton-pool-home').guestFacts.pets.text);
  expect(await page.locator('.g-guests option').evaluateAll(options=>Math.max(...options.map(o=>Number(o.value))))).toBe(10);
  await expect(page.locator('.g-photo-grid figure')).toHaveCount(6 + properties.find(p=>p.slug==='bradenton-pool-home').photography.photos.length);await expect(page.locator('[data-property-checkout]')).toHaveAttribute('href',/listings\/487798/);await context.close();
});

test('the catalog and property pages retain their approved offer coverage',async({page})=>{
  expect(properties.map(p=>p.slug)).toContain('coastal-stay');
  for(const route of ['/properties/',...properties.map(p=>'/properties/'+p.slug+'/')]) {
    await visit(page,route+'?promo=save50');
    // Homes outside the Hostaway coupon never show the code: checkout would reject it.
    const home = properties.find(p => route === '/properties/' + p.slug + '/');
    const offerCount = !home || save50.listingIds.includes(String(home.listingId)) ? 1 : 0;
    await expect(page.locator('aside[data-save50-offer]')).toHaveCount(offerCount);
    if (offerCount) await expect(page.locator('aside[data-save50-offer]')).toBeVisible();
  }
});


test('questions keep email contents out of analytics and contact URL schemes are omitted',async({page})=>{
  await visit(page,'/properties/dockside-dreams/?'+itinerary);
  await page.evaluate(()=>document.querySelector('[data-question-email]').addEventListener('click',event=>event.preventDefault()));
  await page.locator('[data-question-email]').click();
  const events=await page.evaluate(()=>window.dataLayer.filter(e=>e.event==='property_question_prepare'));
  expect(events).toHaveLength(1);
  expect(events[0].payload.topic).toBe('sleeping arrangements');
  expect(JSON.stringify(events)).not.toMatch(/mailto:|subject=|body=|Hi Seascape|2026-11-07/);
  const safe=await page.evaluate(()=>window.seascapeSanitizeAnalyticsPayload({link_url:'mailto:info@seascape-vacations.com?subject=Stay&body=private%20question',contact_url:'tel:9417048545',booking_url:'https://book.seascape-vacations.com/listings/206016'}));
  expect(safe).toEqual({booking_url:'https://book.seascape-vacations.com/listings/206016'});
});

test('an incomplete edited trip cannot use the secondary checkout shortcut',async({page})=>{
  await visit(page,'/properties/dockside-dreams/?'+itinerary);
  await page.locator('.g-depart').fill('',{force:true});
  await page.locator('.g-guests').focus();
  await expect(page.locator('[data-property-checkout]')).not.toHaveAttribute('href',/./);
  await expect(page.locator('.g-form-status')).toContainText('Choose a departure');
  await page.locator('.g-depart').fill('2026-11-15',{force:true});
  await page.locator('.g-guests').focus();
  await expect(page.locator('[data-property-checkout]')).toHaveAttribute('href',/checkout\/206016/);
  expect(quoteParams(await page.locator('[data-property-checkout]').getAttribute('href'))).toEqual({start:'2026-11-07',end:'2026-11-15',guests:'8'});
  await expect(page.locator('.g-form-status')).toHaveText(datesOpenStatus);
});

test('a calendar check never moves the guest by itself',async({page})=>{
  await visit(page,'/properties/dockside-dreams/?guests=4');
  const pending=[];
  const open={status:200,contentType:'application/json',body:JSON.stringify({ok:true,homes:[{slug:'dockside-dreams',bookable:true}]})};
  await page.route('**/.netlify/functions/booking-availability?**',route=>{pending.push(route);});
  await page.locator('.g-arrive').fill('2026-11-07',{force:true});
  await page.locator('.g-depart').fill('2026-11-14',{force:true});
  await expect.poll(()=>pending.length).toBe(1);
  await expect(page.locator('.g-form-status')).toHaveText('Checking these dates.');
  // A press while the check is running asks nothing twice and queues no navigation.
  await page.locator('button[data-booking-action]').evaluate((btn)=>btn.click());
  await page.locator('.g-arrive').fill('',{force:true});
  await page.locator('.g-depart').fill('',{force:true});
  await pending[0].fulfill(open);
  await page.waitForTimeout(200);
  expect(pending).toHaveLength(1);
  await expect(page.locator('.g-form-status')).toHaveText(availabilityStatus);
  await expect(page.locator('[data-booking-action]').first()).toHaveText('Check availability');
  // An answered check changes the word and then waits for the guest's press.
  await page.locator('.g-arrive').fill('2026-11-07',{force:true});
  await page.locator('.g-depart').fill('2026-11-14',{force:true});
  await expect.poll(()=>pending.length).toBe(2);
  await pending[1].fulfill(open);
  await expect(page.locator('[data-booking-action]').first()).toHaveText('Book direct');
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/properties\/dockside-dreams/);
});
