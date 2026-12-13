const { test, expect } = require("@playwright/test");
const { gotoMarketingRoute } = require("./test-helpers");
const { paidHomes } = require("../../src/_data/poolHeatPolicy.json");

for (const slug of ["heated-pool-vacation-rentals-bradenton", "vacation-rentals-near-img-academy"]) {
  test(`${slug}: checkout and manual heat remain readable on desktop and phone`, async ({ page }) => {
    await gotoMarketingRoute(page, { slug, path: `/stays/${slug}/?sv_developer=1` });
    const intro = page.locator("#intro");
    await expect(intro).toContainText("If pool heat appears at checkout on our booking site, it is optional.");
    await expect(intro).toContainText("Check the price shown before you pay.");
    await expect(intro).toContainText("If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.");
    await expect(intro).toContainText("a request before arrival covers the whole stay; a request after arrival covers all remaining nights");
    await expect(intro).toContainText("There is no charge for pool heat at The Coastal.");
    await expect(intro).toContainText("At Relaxing Oasis, pool heat comes with every stay at no extra charge.");
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/not a checkout toggle|cannot turn it on in the booking form|You cannot pick individual nights\.|per selected night|choose (?:the number of|how many) nights|no per-stay cap/i);
    for (const sentence of body.split(/[.!?]/).filter(part => /capped at \$280\b/i.test(part))) {
      expect(sentence).toContain("arrange pool heat separately");
    }

    const changedSection = slug.startsWith("heated-")
      ? page.locator(".faq-item").filter({ hasText: "Can I heat the pool for only some of the nights?" })
      : page.getByRole("link", { name: /Heated pool homes in Bradenton/ });
    await changedSection.scrollIntoViewIfNeeded();
    await expect(changedSection).toBeVisible();
    await expect(changedSection).toContainText(slug.startsWith("heated-")
      ? "Check the options for your stay before you book."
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

for (const slug of [...Object.keys(paidHomes), "coastal-stay", "relaxing-oasis"]) {
  test(`${slug}: property heat rules remain readable on desktop and phone`, async ({ page }) => {
    await gotoMarketingRoute(page, { slug, path: `/properties/${slug}/?sv_developer=1` });
    const details = page.locator("#before-booking details").filter({ hasText: "House rules" });
    await details.locator("summary").click();
    const rules = details.locator(".g-know-rules");
    await expect(rules).toBeVisible();
    const cost = page.locator(".g-know-cost");
    if (paidHomes[slug]) {
      await expect(rules).toContainText("If pool heat appears at checkout on our booking site, it is optional.");
      await expect(rules).toContainText("Check the price shown before you pay.");
      await expect(rules).toContainText("If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.");
      await expect(rules).toContainText("For heat arranged separately, a request before arrival covers the whole stay; a request after arrival covers all remaining nights.");
      await expect(cost).toContainText("If pool heat appears at checkout on our booking site, it is optional.");
      await expect(cost).toContainText("For heat arranged separately and other optional extras");
      await expect(cost).not.toContainText("Optional extras, such as pool heat, need confirmation");
    } else {
      await expect(rules).toContainText(slug === "coastal-stay"
        ? "There is no charge for pool heat at The Coastal."
        : "Pool heat is included with every stay at Relaxing Oasis, at no extra charge.");
      await expect(rules).not.toContainText("$40");
      await expect(rules).not.toContainText("$280");
      if (slug === "coastal-stay") await expect(rules).toContainText("turns on automatically");
      if (slug === "relaxing-oasis") await expect(rules).not.toContainText("automatically");
    }
    const width = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(width.content).toBeLessThanOrEqual(width.viewport + 1);
    const box = await rules.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width.viewport + 1);
  });
}
