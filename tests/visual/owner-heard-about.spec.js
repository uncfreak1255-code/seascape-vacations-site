const { expect, test } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { moneyRoutes } = require("./routes");
const { axeBlocking, registerStableNetwork } = require("./test-helpers");

const ownerHub = moneyRoutes.find((route) => route.slug === "property-management");
const ownerLander = moneyRoutes.find((route) => route.slug === "owner-airbnb-management-sarasota");
const syntheticPrompt = "Synthetic owner-form regression prompt";
const attribution = {
  referrer: "example.invalid",
  utm_source: "synthetic",
  utm_medium: "offline-test",
  utm_campaign: "owner-form-203",
  ref: "qa203"
};

test.use({ serviceWorkers: "block" });

async function gotoOwnerRoute(page, routeConfig) {
  const writes = [];
  await registerStableNetwork(page);
  // Register last so this guard runs before the fixture's local-read handler.
  await page.route("**/*", async (route) => {
    if (!["GET", "HEAD"].includes(route.request().method())) {
      writes.push(route.request().method());
      await route.abort();
      return;
    }
    await route.fallback();
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const query = new URLSearchParams({ ...attribution, "visual-test": "1" });
  query.delete("referrer");
  const response = await page.goto(`${routeConfig.path}?${query}`, {
    waitUntil: "networkidle",
    referer: "https://example.invalid/synthetic"
  });
  expect(response.status()).toBe(200);
  return writes;
}

async function nativeEntries(form) {
  return form.evaluate((node) => {
    const data = new FormData(node);
    return {
      prompt: data.getAll("heard_about_prompt"),
      source: data.getAll("heard_about"),
      fields: Object.fromEntries([
        "form-name", "page_slug", "source_page_slug", "market", "lead_type",
        "referrer", "utm_source", "utm_medium", "utm_campaign", "ref"
      ].map((name) => [name, data.getAll(name)]))
    };
  });
}

async function expectHeardAboutToggle(form, page) {
  const source = form.getByLabel("How did you hear about us? (optional)");
  const prompt = form.getByLabel("What did you ask it? (optional)");
  await expect(source).toBeVisible();
  await expect(source).not.toHaveAttribute("required", "");
  const initial = await nativeEntries(form);
  expect(initial.prompt).toEqual([]);
  expect(initial.source).toEqual([""]);
  expect(initial.fields["form-name"]).toEqual(["owner-revenue-teardown"]);
  for (const [name, value] of Object.entries(attribution)) {
    expect(initial.fields[name], name).toEqual([value]);
  }
  await expect(prompt).toBeHidden();
  await expect(prompt).toBeDisabled();

  for (const value of ["google", "google_maps", "referral", "airbnb_vrbo", "social", "other"]) {
    await source.selectOption(value);
    await expect(prompt).toBeHidden();
    await expect(prompt).toBeDisabled();
    expect(await nativeEntries(form)).toEqual({ ...initial, source: [value] });
  }

  await expect(prompt).toHaveAttribute(
    "placeholder",
    "e.g. best vacation rental manager in Bradenton"
  );
  for (const value of ["chatgpt", "google_ai", "other_ai"]) {
    await source.selectOption(value);
    await expect(prompt).toBeVisible();
    await expect(prompt).toBeEnabled();
    if (value === "chatgpt") {
      await prompt.focus();
      const scan = await new AxeBuilder({ page }).include(".owner-heard-about-prompt").analyze();
      expect(axeBlocking(scan.violations)).toEqual([]);
    }
    await prompt.fill(syntheticPrompt);
    await expect(form.locator("[data-heard-about-count]")).toHaveText(`${syntheticPrompt.length}/500`);
    expect(await nativeEntries(form)).toEqual({ ...initial, source: [value], prompt: [syntheticPrompt] });

    for (const away of ["referral", ""]) {
      await source.selectOption(away);
      await expect(prompt).toBeHidden();
      await expect(prompt).toBeDisabled();
      await expect(prompt).toHaveValue(syntheticPrompt);
      expect(await nativeEntries(form)).toEqual({ ...initial, source: [away] });

      await source.selectOption(value);
      await expect(prompt).toBeVisible();
      await expect(prompt).toBeEnabled();
      await expect(prompt).toHaveValue(syntheticPrompt);
      await expect(form.locator("[data-heard-about-count]")).toHaveText(`${syntheticPrompt.length}/500`);
      expect(await nativeEntries(form)).toEqual({ ...initial, source: [value], prompt: [syntheticPrompt] });
    }
  }
}

test("owner hub excludes hidden prompts from native FormData", async ({ page }) => {
  const writes = await gotoOwnerRoute(page, ownerHub);
  const form = page.locator('form[name="owner-revenue-teardown"]');
  await form.getByRole("button", { name: "Get my review", exact: true }).click();
  await form.getByRole("button", { name: "Continue", exact: true }).click();
  await expectHeardAboutToggle(form, page);
  expect(writes).toEqual([]);
});

test("owner lander excludes hidden prompts from native FormData", async ({ page }) => {
  const writes = await gotoOwnerRoute(page, ownerLander);
  await expectHeardAboutToggle(page.locator('#owner-cta form[name="owner-revenue-teardown"]'), page);
  expect(writes).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const routeConfig of [ownerHub, ownerLander]) {
    test(`${routeConfig.slug} preserves the shared prompt's enabled fallback`, async ({ page }) => {
      const writes = await gotoOwnerRoute(page, routeConfig);
      const form = page.locator('form[name="owner-revenue-teardown"]');
      const prompt = form.locator('[name="heard_about_prompt"]');
      await expect(page.locator("html")).not.toHaveClass(/\bsv-js\b/);
      await expect(prompt).toBeEnabled();
      await expect(prompt).not.toHaveAttribute("required", "");
      await expect(form.locator(".owner-heard-about-prompt")).not.toHaveAttribute("hidden", "");
      // The hub's pre-existing step panels remain hidden without JavaScript.
      // This checks the shared field fallback, not the whole wizard's usability.
      if (routeConfig === ownerLander) await expect(prompt).toBeVisible();
      await prompt.evaluate((node, value) => { node.value = value; }, syntheticPrompt);
      expect((await nativeEntries(form)).prompt).toEqual([syntheticPrompt]);
      expect(writes).toEqual([]);
    });
  }
});
