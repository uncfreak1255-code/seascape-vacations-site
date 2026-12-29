const { test, expect } = require("@playwright/test");

const route = "/guides/anna-maria-island-beaches/";
const open = (page) => page.locator(".dm-card.dm-open");

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (request) => request.abort());
});

for (const [width, height] of [[375, 553], [844, 390], [1366, 650]]) {
  test(`a card opens in view and scrolls to its last button at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(route);
    for (const place of ["Bean Point", "Manatee Beach", "Coquina Beach"]) {
      await page.locator(".dm-pin", { hasText: place }).press("Enter");
      await expect(open(page).locator("h2")).toBeInViewport({ ratio: 1 });
      await open(page).evaluate((card) => card.scrollTo(0, card.scrollHeight));
      await open(page).locator(".dm-foot .dm-go").scrollIntoViewIfNeeded();
      await expect(open(page).locator(".dm-foot .dm-go")).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(open(page)).toHaveCount(0);
    }
  });
}

test("a card never traps the page's own scroll", async ({ page }) => {
  await page.goto(route);
  await page.locator(".dm-pin").first().press("Enter");
  await expect(open(page)).toHaveCSS("overscroll-behavior-y", "auto");
});

test("Escape closes a card after its text is clicked", async ({ page }) => {
  await page.goto(route);
  await page.locator(".dm-pin").first().press("Enter");
  await open(page).locator(".dm-for").click();
  await page.keyboard.press("Escape");
  await expect(open(page)).toHaveCount(0);
});

test("a double tap never presses the button that takes its place", async ({ page }) => {
  await page.goto(route);
  // The foot of Start overlaps a card's button on a phone screen: tap that same point twice.
  await page.setViewportSize({ width: 390, height: 844 });
  const start = await page.locator(".dm-start").boundingBox();
  const tap = () => page.mouse.click(start.x + 100, start.y + start.height - 8);
  await tap();
  await expect(open(page)).toHaveCount(1);
  await tap();
  await page.waitForTimeout(800);
  await expect(open(page)).toHaveAttribute("id", "map-manatee-beach");
  await page.keyboard.press("Escape");

  await page.locator(".dm-pin", { hasText: "Bean Point" }).press("Enter");
  await page.waitForTimeout(600);
  await tap();
  await tap();
  await page.waitForTimeout(800);
  await expect(open(page)).toHaveCount(0);
});

test("a focused home is never hidden behind the card's button", async ({ page }) => {
  await page.goto(route);
  await page.locator(".dm-pin", { hasText: "Manatee Beach" }).press("Enter");
  for (const home of await open(page).locator(".dm-home, .dm-all").all()) {
    await page.keyboard.press("Tab");
    while (!(await home.evaluate((node) => node === document.activeElement))) await page.keyboard.press("Tab");
    const link = await home.boundingBox();
    const foot = await open(page).locator(".dm-foot").boundingBox();
    expect(link.y + link.height).toBeLessThanOrEqual(foot.y + 1);
  }
});

test("enlarged text keeps every pin apart and on the map", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  for (const size of [1.3, 1.5]) {
    await page.evaluate((factor) => {
      const all = [...document.querySelectorAll(".dm, .dm *")];
      const sizes = all.map((node) => (node.dataset.px ??= parseFloat(getComputedStyle(node).fontSize)));
      all.forEach((node, i) => node.style.setProperty("font-size", `${sizes[i] * factor}px`, "important"));
    }, size);
    const pins = await page.locator(".dm-pin > span").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
    const stage = await page.locator(".dm-stage").boundingBox();
    pins.sort((a, b) => a.top - b.top).forEach((pin, i) => {
      if (i) expect(pin.top).toBeGreaterThanOrEqual(pins[i - 1].bottom);
      expect(pin.left).toBeGreaterThanOrEqual(0);
      expect(pin.bottom).toBeLessThanOrEqual(stage.y + stage.height);
    });
  }
});

test("a pin shows its card while the script is still loading", async ({ page }) => {
  await page.route("**/island-day-map.js", () => {});
  await page.goto(route, { waitUntil: "commit" });
  await page.locator(".dm-pin", { hasText: "Manatee Beach" }).click();
  await expect(page.locator("#map-manatee-beach")).toBeVisible();
});
