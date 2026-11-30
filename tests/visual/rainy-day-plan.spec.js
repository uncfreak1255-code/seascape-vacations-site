const { test, expect } = require('@playwright/test');
const route = '/guides/rainy-day-activities-bradenton-sarasota/';

test('Rainy Day plans select one result by mouse and keyboard', async ({page}) => {
  await page.goto(route);
  const choices = page.getByRole('group', {name:'Choose a rainy-day plan'});
  await expect(choices).toBeVisible();
  for (const [name, key] of [['A short shower','short'],['A rainy afternoon','afternoon'],['An afternoon in','home']]) {
    const button = choices.getByRole('button', {name, exact:true});
    await button.focus();
    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-plan-panel]:visible')).toHaveCount(1);
    await expect(page.locator(`[data-plan-panel="${key}"]`)).toBeVisible();
  }
  const coastalCard = page.locator('[data-guide-stay-here-card="coastal-stay"]');
  const sarasotaCard = page.locator('[data-guide-stay-here-card="sarasota-luxe"]');
  const coastalDates = coastalCard.locator('.guide-stay-here__btn');
  const sarasotaDates = sarasotaCard.locator('.guide-stay-here__btn');
  await coastalDates.scrollIntoViewIfNeeded();
  await expect(page.locator('#sticky-book-bar')).toBeHidden();
  await expect(coastalDates).toHaveAttribute('href','/properties/coastal-stay/#check-availability');
  await expect(sarasotaDates).toHaveAttribute('href','/properties/sarasota-luxe/#check-availability');
  const coastalPhoto = coastalCard.locator('.guide-stay-here__media img');
  const sarasotaPhoto = sarasotaCard.locator('.guide-stay-here__media img');
  await expect(coastalPhoto).toHaveAttribute('src','/images/homes/coastal-stay/08.webp');
  await expect(coastalPhoto).toHaveJSProperty('naturalWidth',1400);
  await expect(sarasotaPhoto).toHaveAttribute('src','/images/homes/sarasota-luxe/03.webp');
  await expect(sarasotaPhoto).toHaveJSProperty('naturalWidth',1400);
});

test('Rainy Day keeps suggestions and the complete comparison without JavaScript', async ({browser,baseURL}) => {
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  await page.goto(baseURL+route);
  await expect(page.locator('.fx-choices')).toBeHidden();
  await expect(page.locator('[data-plan-panel]:visible')).toHaveCount(3);
  await page.locator('.fx-full-comparison summary').click();
  await expect(page.locator('.ag-table tbody tr')).toHaveCount(6);
  await expect(page.locator('.ag-table')).toBeVisible();
  await expect(page.locator('[data-guide-stay-here-card="coastal-stay"] .guide-stay-here__btn')).toHaveAttribute('href','/properties/coastal-stay/#check-availability');
  await expect(page.locator('[data-guide-stay-here-card="sarasota-luxe"] .guide-stay-here__btn')).toHaveAttribute('href','/properties/sarasota-luxe/#check-availability');
  await context.close();
});
