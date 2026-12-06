const {test,expect}=require('@playwright/test');
const homes=require('../../src/_data/properties-fallback.json');
for(const home of homes)test(`${home.slug}: desktop mosaic keeps the phone swipe gallery and photo identity`,async({page})=>{
 const requests=[];page.on('request',r=>requests.push(r.url()));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto(`/properties/${home.slug}/`);
 await expect(page.locator('.g-gallery')).toBeVisible();
 await expect(page.locator('.inpage-book')).toHaveCount(0);
 // Phone highlight tiles use -160; mosaic must not load booklet assets.
 const highlightTiles=await page.locator('.g-highlight-photo').evaluateAll(imgs=>imgs.map(i=>i.currentSrc||i.src));
 expect(requests.some(u=>u.includes('/property-booklet.js')||u.includes('/property-booklet.css')||(u.includes('-160.webp')&&!highlightTiles.includes(u)))).toBe(false);
 await expect(page.locator('.g-gallery-photo')).toHaveCount(home.photography.photos.length);
 await page.setViewportSize({width:1440,height:1100});
 await expect(page.locator('.inpage-book')).toHaveCount(0);
 await expect(page.locator('.g-gallery-photo:visible')).toHaveCount(Math.min(5, home.photography.photos.length));
 expect(await page.locator('.g-gallery-photo img').evaluateAll(imgs=>imgs.slice(0,5).map(i=>i.alt))).toEqual(home.photography.photos.slice(0,5).map(i=>i.alt));
 await page.locator('[data-open-gallery]').click();
 await expect(page.locator('.g-photo-dialog')).toBeVisible();
 await expect(page.locator('.g-photo-dialog img:visible')).toHaveCount(home.photography.photos.length);
 await page.keyboard.press('Escape');
 await expect(page.locator('.g-photo-dialog')).not.toBeVisible();
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.g-gallery')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});

test('complete photos remain reachable without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:1100}});const page=await context.newPage();await page.goto('/properties/dockside-dreams/');
 const hrefs=await page.locator('#all-photos a').evaluateAll(a=>a.map(n=>n.getAttribute('href')));
 for(const photo of homes.find(h=>h.slug==='dockside-dreams').photography.photos)expect(hrefs).toContain(photo.src);
 await context.close();
});
