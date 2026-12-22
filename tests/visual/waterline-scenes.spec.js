const { test, expect } = require('@playwright/test');
const { closeTripSheet, openTripSheet, registerStableNetwork } = require('./test-helpers');
const {selectScene} = require('./home-scene-helpers');
const homes = require('../../src/_data/properties-fallback.json');
const presentation = require('../../src/_data/propertyPresentation');
const trip = 'arrive=2026-11-07&depart=2026-11-14&guests=8';
test.skip(({ isMobile }) => isMobile, 'Phones show the homepage as a list of homes with no hero (PR #892); desktop still covers the hero.');
async function visit(page) {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date('2026-09-05T16:00:00Z'));
  await page.goto('/?'+trip, {waitUntil:'networkidle'});
}

// Desktop previews the home in the hero and opens it from the visible grid.
async function openPreviewedHome(page) {
  const scene = page.locator('.g-scene:visible');
  const name = await scene.getByRole('heading').innerText();
  const card = page.locator('.g-postcard a').filter({
    has: page.getByRole('heading', { name, exact: true }),
  });
  await expect(card).toHaveAttribute('href', await scene.locator('a').getAttribute('href'));
  await card.click();
}

test('every manual scene keeps its identity, own photo, facts and trip link', async ({page}) => {
  await visit(page);
  for (const home of homes) {
    const cardName=home.cardName||home.name;
    await selectScene(page,home.slug);
    const panel=page.locator('.g-scene:visible');
    await expect(panel).toHaveAttribute('data-scene',home.slug);
    await expect(panel.locator('h2')).toHaveText(cardName);
    const tagline = presentation[home.slug].tagline;
    await expect(panel.locator('.g-scene-caption')).toContainText(tagline);
    await expect(page.locator(`[data-home-slug="${home.slug}"] > p`)).toContainText(tagline);
    await expect(panel.locator('img')).toHaveJSProperty('complete',true);
    await expect.poll(()=>panel.locator('img').evaluate(n=>n.naturalWidth)).toBeGreaterThan(0);
    const photo=await panel.locator('img').evaluate(n=>({src:new URL(n.currentSrc).pathname,loaded:n.naturalWidth>0}));
    expect(photo.loaded).toBe(true);expect(photo.src).toContain('/images/homes/'+home.slug+'/');
    const url=new URL(await panel.locator('a').getAttribute('href'),page.url());
    expect(url.pathname).toBe('/properties/'+home.slug+'/');
    expect(url.searchParams.get('arrive')).toBe('2026-11-07');expect(url.searchParams.get('guests')).toBe('8');
  }
  await openPreviewedHome(page);
  await expect(page.getByRole('heading',{level:1})).toHaveText(homes[homes.length - 1].name);
  await expect(page.getByLabel('Arrival',{exact:true})).toHaveValue('2026-11-07');
});

test('keyboard previews and reduced motion keep the scene usable',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await visit(page);
  const first=page.getByRole('button',{name:'Next featured home',exact:true});await first.focus();
  await page.keyboard.press('ArrowRight');await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','dockside-dreams');
  await page.keyboard.press('End');await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','relaxing-oasis');
  await page.keyboard.press('Home');await expect(first).toBeFocused();await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','the-oasis');
  expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('a failed selected photo never shows another accommodation as its replacement',async({page})=>{
  await registerStableNetwork(page);
  await page.route(/\/images\/homes\/river-house\/01(?:-800)?\.webp$/,r=>r.abort());
  await page.goto('/?'+trip,{waitUntil:'networkidle'});
  await selectScene(page,'river-house');
  const scene=page.locator('.g-scene:visible');await expect(scene).toHaveAttribute('data-scene','river-house');
  await expect(scene.locator('[data-photo-failed]')).toHaveAttribute('data-property-photo','river-house');
  await expect(scene.locator('a')).toHaveAttribute('href',/properties\/river-house\//);
  await selectScene(page,'the-oasis');await expect(page.locator('.g-scene:visible img')).toHaveAttribute('data-property-photo','the-oasis');
});

test('a slow earlier image cannot overwrite the most recent home choice',async({page})=>{
  await visit(page);
  let release;const gate=new Promise(resolve=>{release=resolve;});
  await page.route(/\/images\/homes\/river-house\/01(?:-800)?\.webp$/,async route=>{await gate;await route.continue();});
  await selectScene(page,'sarasota-luxe');
  await page.getByRole('button',{name:'Next featured home',exact:true}).dispatchEvent('click',{detail:1});
  await page.getByRole('button',{name:'Prev featured home',exact:true}).press('Enter');
  await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','sarasota-luxe');release();
  await expect(page.locator('#scene-river-house img')).toHaveJSProperty('complete',true);
  await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','sarasota-luxe');
});

test('motion preference changes stop subsequent preview animation',async({page})=>{
  await visit(page);await page.emulateMedia({reducedMotion:'no-preference'});
  await selectScene(page,'dockside-dreams');
  await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','dockside-dreams');
  await page.emulateMedia({reducedMotion:'reduce'});
  await selectScene(page,'sarasota-luxe');
  await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','sarasota-luxe');
  expect(await page.locator('.g-scene:visible').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});

test('without JavaScript all eight scene choices are ordinary property links',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});const page=await context.newPage();
  await registerStableNetwork(page);await page.goto('/');
  await expect(page.locator('.g-scene-picker a')).toHaveCount(8);
  await page.locator('[data-scene-choice="sarasota-luxe"]').click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Sarasota Luxe');await context.close();
});

test('editing the homepage trip carries it into a home even before search is submitted',async({page})=>{
  await visit(page);
  await openTripSheet(page);
  await page.getByLabel('Arrival',{exact:true}).fill('2026-12-05');
  await page.getByLabel('Departure',{exact:true}).fill('2026-12-12');
  await page.getByLabel('Guests',{exact:true}).selectOption('6');
  await closeTripSheet(page);
  await selectScene(page,'dockside-dreams');
  await expect(page.locator('.g-scene:visible')).toHaveAttribute('data-scene','dockside-dreams');
  await openPreviewedHome(page);
  await expect(page).toHaveURL(/\/properties\/dockside-dreams\/\?/);
  await expect(page.getByLabel('Arrival',{exact:true})).toHaveValue('2026-12-05');
  await expect(page.getByLabel('Departure',{exact:true})).toHaveValue('2026-12-12');
  await expect(page.getByLabel('Guests',{exact:true})).toHaveValue('6');
});


test('keyboard scene changes are immediate even when motion is allowed',async({page})=>{
  await registerStableNetwork(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const choice=page.getByRole('button',{name:'Next featured home',exact:true});
  await choice.focus();await choice.press('Enter');
  await expect(page.locator('#scene-dockside-dreams')).toBeVisible();
  expect(await page.locator('#scene-dockside-dreams').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
  await choice.press('ArrowRight');
  await expect(page.locator('#scene-sarasota-luxe')).toBeVisible();
  expect(await page.locator('#scene-sarasota-luxe').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
  await choice.press('Space');
  await expect(page.locator('#scene-river-house')).toBeVisible();
  expect(await page.locator('#scene-river-house').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});


test('keyboard selection shows the chosen home while its photo is loading', async ({ page }) => {
  await visit(page);
  let release;
  const loading = new Promise(resolve => { release = resolve; });
  await page.route(/\/images\/homes\/river-house\/01(?:-800)?\.webp$/, async route => { await loading; await route.continue(); });
  try {
    await selectScene(page,'sarasota-luxe');
    const choice=page.getByRole('button',{name:'Next featured home',exact:true});
    await choice.press('Enter');
    await expect(page.locator('#scene-river-house')).toBeVisible();
    await expect(choice).toBeFocused();
  } finally { release(); }
});
