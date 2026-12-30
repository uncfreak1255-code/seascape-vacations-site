const { test, expect } = require("@playwright/test");

const guide = "/guides/best-time-visit-anna-maria-island/?visual-test=1";

test("src/guides/best-time-visit-anna-maria-island.html src/assets/js/best-time-months.js rules out months and can bring them back", async ({ page }) => {
  await page.goto(guide);
  const no = page.locator("#no");
  await expect(page.locator("#answer")).toHaveText("May or November");
  await no.getByRole("button", { name: "I hate crowds" }).click();
  await no.getByRole("button", { name: "I wilt in heat" }).click();
  await expect(no.locator('[data-k="heat"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#answer")).toHaveText("November");
  await expect(page.locator("#go")).toHaveText(/See a week in November/);

  await no.getByRole("button", { name: "The kids will be in the water all day" }).click();
  await expect(page.locator("#answer")).toHaveText("You just canceled the year");
  await page.locator("#giveup").click();
  await expect(page.locator("#answer")).not.toHaveText("You just canceled the year");
  await page.locator("#again").click();
  await expect(page.locator("#answer")).toHaveText("May or November");
  await expect(no.locator('[aria-pressed="true"]')).toHaveCount(0);
});

test("src/assets/js/best-time-week.js src/assets/js/best-time-sky.js opens the chosen month and draws its beach", async ({ page }) => {
  await page.goto(guide);
  await page.locator('#months [data-month="May"]').click();
  await expect(page.locator("#date")).toHaveText(/^May \d+ to /);
  await expect(page.locator("#week-title")).toBeFocused();
  await expect(page.locator("#msg")).toContainText("Averages, not a forecast.");
  expect(await page.evaluate(() => Object.keys(window).includes("bestTimeSky"))).toBe(true);
  await expect.poll(() => page.locator("#fg").evaluate(c => c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some(Boolean))).toBe(true);

  await page.locator("#cmp").click();
  await expect(page.locator("#wlive")).toHaveText(/^Comparing May /);
  await expect(page.locator("#cmp")).toHaveText("One week");
});
