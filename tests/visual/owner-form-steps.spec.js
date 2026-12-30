const assert = require("node:assert/strict");
const { expect, test } = require("@playwright/test");
const { moneyRoutes } = require("./routes");
const { gotoMarketingRoute, registerStableNetwork } = require("./test-helpers");

const ownerHub = moneyRoutes.find((route) => route.slug === "property-management");
const FORM_ACCENT = "rgb(27, 27, 27)";
const FORM_RULE = "rgb(138, 147, 150)";

const CARD_BG = "rgb(255, 255, 255)";

test("owner hero card uses 1-step Direction A surface with >=44px controls and no step chrome", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);

  await page.locator(".owner-intro .g-button").click();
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

  const submitBox = await card.locator('button[type="submit"]').boundingBox();
  const phoneBox = await card.locator('a[data-placement="hero-call-text"]').boundingBox();
  expect(submitBox.height).toBeGreaterThanOrEqual(48);
  expect(phoneBox.height).toBeGreaterThanOrEqual(44);
});

test("closing a form opened by an incoming link leaves focus on screen", async ({ page }) => {
  await registerStableNetwork(page);
  for (const close of ["Escape", "button"]) {
    await page.goto(`${ownerHub.path}#owner-cta`);
    const sheet = page.locator(".owner-sheet");
    await expect(sheet).toBeVisible();
    if (close === "Escape") await page.keyboard.press("Escape");
    else await page.getByRole("button", { name: "Close review" }).click();
    await expect(sheet).toBeHidden();
    await expect(page.locator("#owner-title")).toBeFocused();
    await expect(page.locator("#owner-title")).toBeInViewport();
    await page.goto("about:blank");
  }
});

test("header Revenue Review stays a same-page hash after guest.js runs", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);

  const headerCta = page.locator(".g-header-actions a.g-button");
  await expect(headerCta).toBeVisible();
  await expect(headerCta).toHaveAttribute("href", "#owner-cta");
  await expect(headerCta).not.toHaveAttribute("data-trip-link");

  const elapsedMs = await page.evaluate(() => {
    const header = document.querySelector(".g-header-actions a.g-button");
    const start = performance.now();
    header.click();
    return document.querySelector(".owner-sheet").open && location.hash === "#owner-cta"
      ? performance.now() - start : Infinity;
  });

  expect(elapsedMs).toBeLessThan(150);
  await expect(page).toHaveURL(/#owner-cta$/);
  await expect(page.locator("#owner-cta")).toBeInViewport();
});

test("review returns to the same place and keeps an unfinished inquiry", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);
  const trigger = page.locator('#review a[href="#owner-cta"]');
  await trigger.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const start = await page.evaluate(() => scrollY);
  await trigger.click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  const address = sheet.locator('[name="property_address"]');
  await address.fill("Test home");
  await page.keyboard.press("Escape");
  await expect(page).not.toHaveURL(/#owner-cta$/);
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(address).toHaveValue("Test home");
  await expect(sheet).toHaveCSS("transition-duration", "0s");
  await page.goBack();
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("owner address placeholder stays fully visible at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await gotoMarketingRoute(page, ownerHub);
  const clip = await page.locator("#owner-address").evaluate((input) => {
    const cs = getComputedStyle(input);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const textW = ctx.measureText(input.placeholder).width;
    const inner = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return { textW, inner, placeholder: input.placeholder };
  });
  expect(clip.placeholder).toBe("Address or listing link");
  expect(clip.inner, `placeholder ${clip.textW}px does not fit in ${clip.inner}px field`).toBeGreaterThanOrEqual(clip.textW);
});

test("src/property-management/index.njk src/assets/js/owner-review.js first-screen address carries into the form and never into the web address", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);
  await expect(page.locator("[data-owner-address]")).toBeVisible();
  const box = page.locator("#owner-address");
  const sheet = page.getByRole("dialog");
  const field = sheet.locator('[name="property_address"]');
  await expect(box).not.toHaveAttribute("name", /.*/);
  await box.fill("  123 Palm Ave  ");
  await box.press("Enter");
  await expect(sheet).toBeVisible();
  await expect(field).toHaveValue("123 Palm Ave");
  await expect(sheet.locator('[name="name"]')).toBeFocused();
  expect(page.url()).not.toContain("Palm");
  await page.keyboard.press("Escape");
  await expect(page.locator(".owner-intro .g-button")).toBeFocused();
  await box.fill("");
  await page.locator(".owner-intro .g-button").click();
  await expect(sheet).toBeVisible();
  await expect(field).toHaveValue("123 Palm Ave");
});

test("menu dismisses outside, on Escape and at the desktop breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoMarketingRoute(page, ownerHub);
  const button = page.locator(".g-menu-button");
  const menu = page.locator("#guest-menu");
  await button.click();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await button.click();
  await page.locator(".owner-intro .g-button").focus();
  await expect(menu).toBeHidden();
  await button.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeHidden();
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("closing a review after visiting fees restores the opener and reading position", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);
  await page.evaluate(() => { location.hash = "how-our-management-fee-works"; });
  await expect(page.locator("#fee-title")).toBeInViewport();
  const trigger = page.locator(".owner-intro .g-button");
  await page.evaluate(() => window.scrollTo(0, 0));
  await trigger.focus();
  const start = await page.evaluate(() => scrollY);
  await trigger.press("Enter");
  await expect(page.locator(".owner-sheet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#how-our-management-fee-works$/);
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
});

test("owner address expands into the existing review and keeps corrections", async ({ page }) => {
  await gotoMarketingRoute(page, ownerHub);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const box = page.locator("#owner-address");
  const button = page.locator("[data-owner-address] button");
  const sheet = page.getByRole("dialog");
  const field = sheet.locator('[name="property_address"]');
  await box.fill("example.com/palm");
  await expect(button.getByText("Continue")).toBeVisible();
  await box.evaluate(input => {
    input.form.addEventListener("submit", () => {
      const flight = document.querySelector(".owner-flight");
      input.dataset.motion = String(flight?.getAnimations()[0]?.effect.getTiming().duration);
    }, { once: true });
  });
  await box.press("Enter");
  await expect(sheet).toBeVisible();
  await expect(box).toHaveAttribute("data-motion", "400");
  await expect(field).toHaveValue("example.com/palm");
  await expect(page.locator(".owner-flight")).toHaveCount(0);
  await field.fill("456 Palm Ave");
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(box).toHaveValue("456 Palm Ave");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.click();
  await expect(field).toHaveValue("456 Palm Ave");
  await expect(page.locator(".owner-flight")).toHaveCount(0);
  await page.goBack();
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();
  expect(page.url()).not.toContain("Palm");
});
