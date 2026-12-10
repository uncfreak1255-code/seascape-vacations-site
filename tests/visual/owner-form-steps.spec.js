const assert = require("node:assert/strict");
const { expect, test } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute } = require("./test-helpers");

const ownerHub = moneyRoutes.find((route) => route.slug === "property-management");
const FORM_ACCENT = "rgb(27, 27, 27)";
const FORM_RULE = "rgb(138, 147, 150)";

const CARD_BG = "rgb(255, 255, 255)";

test("owner hero card uses 1-step Direction A surface with >=44px controls and no step chrome", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);

  const card = page.locator(".g-owner-review");
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();
  await expect(page.locator(".g-owner-steps")).toHaveCount(0);
  await expect(page.locator("[data-form-step]")).toHaveCount(0);

  const cardStyles = await card.evaluate((node) => {
    const cs = getComputedStyle(node);
    return {
      backgroundColor: cs.backgroundColor,
      color: cs.color,
      borderColor: cs.borderTopColor,
      borderRadius: cs.borderRadius,
    };
  });
  assert.equal(cardStyles.backgroundColor, CARD_BG);
  assert.equal(cardStyles.color, FORM_ACCENT);
  assert.equal(cardStyles.borderColor, FORM_RULE);
  assert.equal(cardStyles.borderRadius, "12px");

  await expect(card.locator("#owner-review-title")).toBeVisible();
  await expect(card.locator(".g-owner-review-intro")).toBeVisible();
  await expect(card.locator(".g-owner-review-foot")).toBeVisible();

  const submitBox = await card.locator('button[type="submit"]').boundingBox();
  const phoneBox = await card.locator('a[data-placement="hero-call-text"]').boundingBox();
  expect(submitBox.height).toBeGreaterThanOrEqual(48);
  expect(phoneBox.height).toBeGreaterThanOrEqual(44);
});

test("header Revenue Review stays a same-page hash after guest.js runs", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);

  const headerCta = page.locator(".g-header-actions a.g-button");
  await expect(headerCta).toBeVisible();
  await expect(headerCta).toHaveAttribute("href", "#owner-cta");
  await expect(headerCta).not.toHaveAttribute("data-trip-link");

  const elapsedMs = await page.evaluate(() => {
    const header = document.querySelector(".g-header-actions a.g-button");
    return new Promise((resolve) => {
      const start = performance.now();
      const finish = () => {
        window.removeEventListener("hashchange", onHash);
        resolve(performance.now() - start);
      };
      const onHash = () => finish();
      window.addEventListener("hashchange", onHash);
      header.click();
      window.setTimeout(finish, 1200);
    });
  });

  expect(elapsedMs).toBeLessThan(150);
  await expect(page).toHaveURL(/#owner-cta$/);
  await expect(page.locator("#owner-cta")).toBeInViewport();
});
