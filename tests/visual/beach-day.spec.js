const { test, expect } = require("@playwright/test");

const GUIDE = "/guides/anna-maria-island-beaches/";
const top = (page, id) => page.locator(id).evaluate((el) => el.getBoundingClientRect().top / innerHeight);

test("src/_includes/partials/photo-day.njk keeps every beach, the comparison and the homes without the script", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(GUIDE);
  await expect(page.locator("h1")).toHaveText("The Best Beaches on Anna Maria Island");
  await expect(page.locator(".day-lead")).toHaveText("Before 10, Manatee. After 10, Coquina.");
  await expect(page.locator(".day-sheet tbody tr")).toHaveCount(5);
  await expect(page.locator(".day-sheet tbody tr").last()).toContainText("Do not swim here");
  for (const card of await page.locator(".day-card").all()) await expect(card).toBeVisible();
  await expect(page.locator(".day-homes b")).toHaveText(["Dockside Dreams", "The Oasis", "River House"]);
  await expect(page.locator(".day-homes .day-dates").last()).toHaveAttribute("href", "/properties/river-house/#check-availability");
  await expect(page.locator(".day-dial")).toBeHidden();
  await context.close();
});

test("src/assets/js/sun-day.js moves the page with the sun and pauses the water", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(GUIDE);
  await expect(page.locator(".day-dial")).toBeVisible();
  const sun = page.locator(".day-dial input");
  await expect(sun).toHaveAttribute("aria-valuetext", "8:00am");
  await sun.focus();
  await page.keyboard.press("End");
  await expect(sun).toHaveAttribute("aria-valuetext", "9:00pm");
  await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
  await expect(sun).toHaveAttribute("aria-valuetext", "8:00am");
  await page.locator('.day-dial a[href="#pg-4"]').click();
  await expect.poll(() => top(page, "#pg-4")).toBeLessThan(0.2);
  await expect(sun).toHaveAttribute("aria-valuetext", "3:45pm");
  await page.locator(".day-pause").click();
  await expect(page.locator(".day-pause")).toHaveAttribute("aria-pressed", "true");
  for (const link of await page.locator(".day-homes a, .day-stay a").all()) await link.click({ trial: true });
});

test("the sun holds still for readers who ask for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(GUIDE);
  await expect(page.locator(".day-dial")).toBeVisible();
  await expect(page.locator(".day-pause")).toBeHidden();
  const sun = page.locator(".day-dial input");
  await sun.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.day-dial a[href="#pg-2"]')).toHaveAttribute("aria-current", "true");
});
