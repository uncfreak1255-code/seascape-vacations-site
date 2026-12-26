const { test, expect } = require('@playwright/test');

test('stay collection headings stack on a 320px phone', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'), 'phone only');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/stays/?visual-test=1');
  const heads = page.locator('.section-head');
  await expect(heads).toHaveCount(2);
  for (const head of await heads.all()) {
    const heading = head.locator(':scope > div');
    const note = head.locator(':scope > p');
    const headingBox = await heading.boundingBox();
    const noteBox = await note.boundingBox();
    expect(headingBox).toBeTruthy();
    expect(noteBox).toBeTruthy();
    expect(headingBox.width, 'heading column squeezed beside the note').toBeGreaterThan(200);
    expect(noteBox.y).toBeGreaterThanOrEqual(headingBox.y + headingBox.height - 1);
  }
});

test('stays and guides index pages declare the site icon', async ({ page }) => {
  for (const path of ['/stays/', '/guides/']) {
    await page.goto(`${path}?visual-test=1`);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/logo-optimized.png');
  }
});
