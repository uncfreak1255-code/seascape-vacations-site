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
  await page.keyboard.press("ArrowRight");
  await expect(sun).toHaveAttribute("aria-valuetext", "8:20am");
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

test("src/assets/js/sun-day-scene.js draws the sea, and without it the page reads with no slider or errors", async ({ page }) => {
  await page.goto(GUIDE);
  expect(await page.evaluate(() => window.sunDayScene.includes("void main"))).toBe(true);
  await expect(page.locator(".day-stage")).toHaveClass(/is-drawn/);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/assets/js/sun-day-scene.js*", (route) => route.abort());
  await page.goto(GUIDE);
  await page.waitForTimeout(2500); // longer than the sea takes to start
  await expect(page.locator(".day-dial")).toBeHidden();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".day-card")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("a thumb swiping up over the slider scrolls the page, and a tap or sideways slide still moves the sun", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const swipe = async (x, dx, dy) => {
    await page.goto(GUIDE);
    await expect(page.locator(".day-dial")).toBeVisible();
    const box = await page.locator(".day-dial input").boundingBox();
    const y = box.y + box.height / 2;
    const touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [{ x, y }]);
    for (let i = 1; i <= 15 && (dx || dy); i++) await touch("touchMove", [{ x: x + dx * i / 15, y: y + dy * i / 15 }]);
    await touch("touchEnd", []);
    await page.waitForTimeout(900);
    return page.evaluate(() => scrollY);
  };
  for (const x of [200, 300]) {
    const end = await swipe(x, 0, -300);
    expect(end).toBeGreaterThan(150);
    expect(end).toBeLessThan(450);
  }
  expect(await swipe(200, 0, 0)).toBeGreaterThan(3000);
  expect(await swipe(41, 160, 0)).toBeGreaterThan(3000);
  await context.close();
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
