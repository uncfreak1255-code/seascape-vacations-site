const assert = require("node:assert/strict");
const AxeBuilder = require("@axe-core/playwright").default;
const { expect, test } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute, withoutPhotoStrips } = require("./test-helpers");

function formatViolations(routeSlug, violations) {
  return violations
    .map((violation) => {
      const targets = violation.nodes
        .flatMap((node) => node.target)
        .slice(0, 5)
        .join(", ");
      return `${routeSlug}: [${violation.impact}] ${violation.id} -> ${targets}`;
    })
    .join("\n");
}

const ownerHub = moneyRoutes.find((route) => route.slug === "property-management");
const catalogRoute = moneyRoutes.find((route) => route.slug === "properties-catalog");
const propertyRoute = moneyRoutes.find((route) => route.slug === "dockside-dreams");

for (const routeConfig of moneyRoutes.concat(require("./extra-property-routes"))) {
  test(`${routeConfig.slug} has no serious or critical accessibility violations`, async ({ page }) => {
    await gotoMarketingRoute(page, routeConfig);

    const scan = await new AxeBuilder({ page }).analyze();
    const blockingViolations = scan.violations
      .filter((violation) => ["serious", "critical"].includes(violation.impact))
      .map(withoutPhotoStrips)
      .filter((violation) => violation.nodes.length);

    assert.equal(
      blockingViolations.length,
      0,
      formatViolations(routeConfig.slug, blockingViolations)
    );
  });
}

test("property-management keeps a single unique main landmark", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);

  const mains = page.locator("main");
  await expect(mains).toHaveCount(1);
  await expect(mains).toHaveAttribute("id", "main");
  await expect(page.locator(".g-owner")).toHaveCount(1);
  assert.equal(await page.locator(".g-owner").evaluate((node) => node.tagName), "DIV");

  const scan = await new AxeBuilder({ page })
    .withRules(["landmark-main-is-top-level", "landmark-no-duplicate-main", "landmark-unique"])
    .analyze();
  assert.equal(scan.violations.length, 0, formatViolations(ownerHub.slug, scan.violations));
});

test("named catalog, gallery, and owner regions are not role-less aria-label hosts", async ({ page }) => {
  await gotoMarketingRoute(page, catalogRoute);
  await expect(page.locator(".catalog-filters")).toHaveRole("group");
  await expect(page.locator(".catalog-filters")).toHaveAccessibleName("Property filters");

  await gotoMarketingRoute(page, propertyRoute);
  await expect(page.locator(".g-gallery:visible, .inpage-book:visible")).toHaveAccessibleName("Dockside Dreams photos");
  assert.equal(await page.locator(".g-gallery:visible, .inpage-book:visible").evaluate((node) => node.tagName), "SECTION");
  await expect(page.locator(".property-trip-context")).toHaveRole("group");
  // Phone hides .g-booking, so the trip group drops out of the a11y tree; assert the label attribute there.
  await expect(page.locator(".property-trip-context")).toHaveAttribute("aria-label", "Your trip");
  if (await page.locator(".g-booking").evaluate((node) => getComputedStyle(node).display !== "none")) {
    await expect(page.locator(".property-trip-context")).toHaveAccessibleName("Your trip");
  } else {
    await expect(page.locator(".g-mobile-booking")).toBeVisible();
  }

  await gotoMarketingRoute(page, ownerHub);
  await page.locator(".owner-intro .g-button").click();
  await expect(page.locator(".g-owner-review")).toHaveRole("complementary");
  await expect(page.locator(".g-owner-review")).toHaveAccessibleName("Send us your listing. We send back a one-page review.");
  const ownerForm = page.locator('#owner-cta form[name="owner-revenue-teardown"]');
  await expect(ownerForm.getByLabel("Listing link or street address")).toBeVisible();
  await expect(ownerForm.getByLabel("Name")).toBeVisible();
  await expect(ownerForm.getByLabel("Phone or Email")).toBeVisible();
  await expect(ownerForm.getByRole("button", { name: "Get my review", exact: true })).toBeVisible();
  const heroPhone = ownerForm.locator('a[data-placement="hero-call-text"]');
  await expect(heroPhone).toBeVisible();
  await expect(heroPhone).toHaveAttribute("href", "tel:+19417048545");

  const scan = await new AxeBuilder({ page })
    .withRules(["aria-allowed-attr", "aria-prohibited-attr", "aria-roles"])
    .analyze();
  assert.equal(scan.violations.length, 0, formatViolations(ownerHub.slug, scan.violations));
});
