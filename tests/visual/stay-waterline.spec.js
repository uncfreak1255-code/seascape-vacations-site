const assert = require("node:assert/strict");
const { test, expect } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute } = require("./test-helpers");

test("stay-near-ami — Waterline type and surfaces cannot fall back to the legacy body", async ({ page }) => {
  const route = moneyRoutes.find((item) => item.slug === "stay-near-ami");
  await gotoMarketingRoute(page, route);
  const styles = await page.evaluate(() => ({
    heading: getComputedStyle(document.querySelector("main h1")).fontFamily,
    paper: getComputedStyle(document.body).backgroundColor,
    faqRadius: getComputedStyle(document.querySelector(".faq-item")).borderRadius,
  }));
  // v4 type + canvas (Plus Jakarta Sans, Sawyer 2026-12-03); open FAQ stays square.
  assert.match(styles.heading, /Plus Jakarta Sans/);
  assert.equal(styles.paper, "rgb(255, 255, 255)");
  assert.equal(styles.faqRadius, "0px");
});

test("stay-near-ami — each dates action identifies its own home", async ({ page }) => {
  await gotoMarketingRoute(page, moneyRoutes.find((route) => route.slug === "stay-near-ami"));
  await expect(page.locator('.property-card')).toHaveCount(4);
  for (const card of await page.locator(".property-card").all()) {
    const name = (await card.locator("h3").innerText()).trim();
    const action = card.locator('.property-action');
    await expect(action).toHaveAccessibleName(new RegExp(`^Check direct dates\\s*${name}$`));
  }
});

