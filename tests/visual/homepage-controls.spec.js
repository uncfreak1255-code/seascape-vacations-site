const { test, expect } = require('@playwright/test');
const { openTripSheet, registerStableNetwork } = require('./test-helpers');

// Desktop hero scene controls: solid 32px Airbnb-style arrows + bottom dots (phones skip hero).
test('simple controls replace the strip and retain keyboard focus while browsing', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones show the homepage as a list of homes with no hero (PR #892); desktop still covers the hero.');
  await registerStableNetwork(page);
  await page.goto('/');
  await expect(page.locator('.g-scene-picker')).toBeHidden();
  let next = page.getByRole('button', { name: 'Next featured home', exact: true });
  await next.focus();
  await next.press('Enter');
  await expect(page.locator('.g-scene:visible h2')).toHaveText('Dockside Dreams');
  next = page.getByRole('button', { name: 'Next featured home', exact: true });
  await expect(next).toBeFocused();
  await expect(page.locator('.g-scene:visible .g-scene-count')).toHaveText('Home 2 of 8');
  await expect(page.locator('.g-scene:visible .g-scene-dots i')).toHaveCount(8);
  await expect(page.locator('.g-scene:visible .g-scene-dots i.on')).toHaveCount(1);
  await expect(page.locator('.g-scene:visible .g-scene-dots i.on')).toHaveCSS('opacity', '1');
  const nextVisual = page.locator('.g-scene:visible button[data-scene-step="1"] > span');
  await expect(nextVisual).toHaveCSS('width', '32px');
  await expect(nextVisual).toHaveCSS('height', '32px');
  await expect(nextVisual).toHaveCSS('border-radius', '50%');
  await expect(nextVisual).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await next.press('Home');
  await expect(page.locator('.g-scene:visible h2')).toHaveText('The Oasis');
  await page.getByRole('button', { name: 'Prev featured home', exact: true }).click();
  await expect(page.locator('.g-scene:visible h2')).toHaveText('Relaxing Oasis');
  await expect(page.locator('.g-scene:visible .g-scene-count')).toHaveText('Home 8 of 8');
});

test('the homepage fetches only its matching responsive Oasis hero', async ({ page }, testInfo) => {
  await registerStableNetwork(page);
  const requests=[];
  page.on('request',request=>{if(request.url().includes('/the-oasis/hero-clarity')) requests.push(new URL(request.url()).pathname);});
  await page.goto('/',{waitUntil:'networkidle'});
  const photo=page.locator('#scene-the-oasis img');
  await expect(photo).toHaveJSProperty('complete',true);
  const mobile=testInfo.project.name==='mobile-chromium';
  // Phones hide the hero, so they download no hero photo at all.
  expect(requests).toEqual(mobile?[]:['/images/homes/the-oasis/hero-clarity.webp']);
  expect(await photo.evaluate(n=>n.naturalWidth)).toBeGreaterThan(0);
});

test('a slow photo does not take focus back from the trip form', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones show the homepage as a list of homes with no hero (PR #892); desktop still covers the hero.');
  await registerStableNetwork(page);
  await page.goto('/');
  let release;
  const waiting=new Promise(resolve=>{release=resolve;});
  await page.route(/\/images\/homes\/river-house\/01(?:-800)?\.webp$/,async route=>{await waiting;await route.continue();});
  const next=page.getByRole('button',{name:'Next featured home',exact:true});
  await next.press('ArrowRight');
  await next.press('ArrowRight');
  await next.focus();
  await next.dispatchEvent('click',{detail:1});
  await openTripSheet(page);
  const arrival=page.getByLabel('Arrival',{exact:true});
  await arrival.focus();
  release();
  await expect(page.locator('#scene-river-house')).toBeVisible();
  await expect(arrival).toBeFocused();
});
