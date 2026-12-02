const { test, expect } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute, prepareFullPageScreenshot } = require("./test-helpers");

if (process.env.CI) {
  test.describe.configure({ retries: 0 });
  test.use({ trace: "retain-on-failure" });
}

for (const routeConfig of moneyRoutes.concat(require("./extra-property-routes"))) {
  test(`${routeConfig.slug} matches the approved marketing baseline`, async ({ page }) => {
    await gotoMarketingRoute(page, routeConfig);
    await prepareFullPageScreenshot(page);

    await expect(page).toHaveScreenshot(`${routeConfig.slug}.png`, {
      fullPage: true,
      ...(routeConfig.screenshot || {}),
    });
  });
}
