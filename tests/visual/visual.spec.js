const { test, expect } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute, prepareFullPageScreenshot } = require("./test-helpers");

if (process.env.CI) {
  test.describe.configure({ retries: 0 });
  test.use({ trace: "retain-on-failure" });
}

// CI selects the screenshot job with this tag and the functional job with its
// inverse. Only pixel comparisons carry it.
for (const routeConfig of moneyRoutes.concat(require("./extra-property-routes"))) {
  test(`${routeConfig.slug} matches the approved marketing baseline`, { tag: "@screenshot" }, async ({ page }) => {
    await gotoMarketingRoute(page, routeConfig);
    await prepareFullPageScreenshot(page);

    await expect(page).toHaveScreenshot(`${routeConfig.slug}.png`, {
      fullPage: true,
      ...(routeConfig.screenshot || {}),
    });
  });
}
