const { test, expect } = require("@playwright/test");
const { gotoMarketingRoute } = require("./test-helpers");

for (const slug of ["heated-pool-vacation-rentals-bradenton", "vacation-rentals-near-img-academy"]) {
  test(`${slug}: checkout and manual heat remain readable on desktop and phone`, async ({ page }) => {
    await gotoMarketingRoute(page, { slug, path: `/stays/${slug}/?sv_developer=1` });
    const intro = page.locator("#intro");
    await expect(intro).toContainText("$40 per selected night, with no per-stay cap");
    await expect(intro).toContainText("Choose the number of nights at checkout");
    await expect(intro).toContainText("If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.");
    await expect(intro).toContainText("a request before arrival covers the whole stay; a request after arrival covers all remaining nights");
    await expect(intro).toContainText("There is no charge for pool heat at The Coastal.");
    await expect(intro).toContainText("At Relaxing Oasis, pool heat comes with every stay at no extra charge.");
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/not a checkout toggle|cannot turn it on in the booking form|You cannot pick individual nights\./);
    for (const sentence of body.split(/[.!?]/).filter(part => /capped at \$280\b/i.test(part))) {
      expect(sentence).toContain("arrange pool heat separately");
    }

    const changedSection = slug.startsWith("heated-")
      ? page.locator(".faq-item").filter({ hasText: "Can I heat the pool for only some of the nights?" })
      : page.getByRole("link", { name: /Heated pool homes in Bradenton/ });
    await changedSection.scrollIntoViewIfNeeded();
    await expect(changedSection).toBeVisible();
    await expect(changedSection).toContainText(slug.startsWith("heated-")
      ? "Yes, when you add optional pool heat at checkout on our booking site."
      : "Compare optional checkout heat with separately arranged heat.");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
    const box = await changedSection.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(dimensions.viewport + 1);
  });
}
