const { test, expect } = require('@playwright/test');
const stories = require('../../src/_data/stayStories.json');

// The phone poster has the home name, town and brand baked in at about 55% to 92% of its height.
// The frame may crop the top, never that band. Poster loads only once the film is in view.
const TEXT_TOP = 0.55;
const TEXT_BOTTOM = 0.93;

for (const slug of Object.keys(stories)) {
  test(`${slug} phone film poster keeps its baked-in title in frame`, async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), 'phone poster only');
    await page.goto(`/properties/${slug}/`);
    const film = page.locator('#stay-story-film');
    await film.scrollIntoViewIfNeeded();
    await expect(film).toHaveAttribute('poster', /\/portrait-poster\.jpg$/);
    const visible = await film.evaluate(async video => {
      const img = new Image();
      img.src = video.poster;
      await img.decode();
      const box = video.getBoundingClientRect();
      const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
      const renderedHeight = img.naturalHeight * scale;
      const renderedWidth = img.naturalWidth * scale;
      const position = getComputedStyle(video).objectPosition.split(' ');
      const posY = parseFloat(position[1]) / 100;
      const hidden = Math.max(0, renderedHeight - box.height);
      const top = (hidden * posY) / renderedHeight;
      return { top, bottom: top + box.height / renderedHeight, wide: renderedWidth <= box.width + 0.5 };
    });
    expect(visible.wide, 'poster must not be cropped at the sides').toBe(true);
    expect(visible.top).toBeLessThanOrEqual(TEXT_TOP);
    expect(visible.bottom).toBeGreaterThanOrEqual(TEXT_BOTTOM);
  });
}
