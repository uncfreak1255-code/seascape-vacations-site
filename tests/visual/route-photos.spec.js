const { test } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { assertRoutePhotosLoad, gotoMarketingRoute } = require("./test-helpers");

// The screenshot tests run the same check before comparing pixels. It runs here
// too so a broken image or another home's photo fails the functional job.
for (const routeConfig of moneyRoutes.concat(require("./extra-property-routes"))) {
  test(`${routeConfig.slug} loads every image and only its own home photos`, async ({ page }) => {
    await gotoMarketingRoute(page, routeConfig);
    await assertRoutePhotosLoad(page);
  });
}
