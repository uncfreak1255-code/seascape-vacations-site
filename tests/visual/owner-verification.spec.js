const { test, expect } = require("@playwright/test");

const path = "/property-management/vacation-rental-licensing-florida/";
const marker = '<div data-netlify-recaptcha="true"></div>';

async function serveWidget(page) {
  await page.route("**" + path, async route => {
    const response = await route.fetch();
    const html = await response.text();
    expect(html).toContain(marker);
    const widget = `<div><script src="/test-verification.js"></script>
      <div class="g-recaptcha"></div>
      <noscript><textarea name="g-recaptcha-response"></textarea></noscript></div>`;
    await route.fulfill({ response, body: html.replace(marker, widget) });
  });
  await page.route("**/test-verification.js", route => route.fulfill({
    contentType: "application/javascript",
    body: `window.verificationLoads = (window.verificationLoads || 0) + 1;
      const field = document.createElement("textarea");
      field.name = "g-recaptcha-response";
      document.querySelector(".g-recaptcha").append(field);`,
  }));
}

for (const trigger of ["scroll", "focus"]) {
  test("owner verification activates once on " + trigger, async ({ page }) => {
    await serveWidget(page);
    await page.goto(path);
    const form = page.locator('form[data-track-form="owner"]');
    const field = form.locator('[name="g-recaptcha-response"]');
    await expect(form).toHaveAttribute("data-netlify-recaptcha", "true");
    await expect(field).toHaveCount(0);
    if (trigger === "scroll") await form.scrollIntoViewIfNeeded();
    else await form.locator("input:visible").first().evaluate(el => el.focus({ preventScroll: true }));
    await expect(field).toHaveCount(1);
    await form.scrollIntoViewIfNeeded();
    await form.locator("button[type=submit]").focus();
    await expect(field).toHaveCount(1);
    expect(await page.evaluate(() => window.verificationLoads)).toBe(1);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the provider fallback remains in the owner form", async ({ page }) => {
    await serveWidget(page);
    await page.goto(path);
    await expect(page.locator('form noscript textarea[name="g-recaptcha-response"]')).toBeVisible();
    await expect(page.locator("form button[type=submit]")).toBeEnabled();
  });
});
