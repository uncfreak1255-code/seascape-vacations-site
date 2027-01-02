const { test, expect } = require("@playwright/test");
const { closeTripSheet, openTripSheet, registerStableNetwork } = require("./test-helpers");

test("expired build snapshots stay hidden without replacing a guest's dates", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2027-07-17T16:00:00Z"));
  await page.goto("/properties/?visual-test=1&arrive=2027-11-07&depart=2027-11-14&guests=8", {waitUntil:"networkidle"});
  await expect(page.locator(".catalog-card")).toHaveCount(8);
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(0);
  const dateLinks = page.locator(".catalog-check-dates");
  await expect(dateLinks).toHaveCount(8);
  for (const href of await dateLinks.evaluateAll(nodes=>nodes.map(node=>node.href))) {
    const params = new URL(href).searchParams;
    expect(params.get("start")).toBe("2027-11-07");
    expect(params.get("end")).toBe("2027-11-14");
    expect(params.has("startingDate")).toBe(false);
  }
  await openTripSheet(page);
  await page.getByRole("button",{name:"My dates are flexible"}).click();
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(0);
});

test("recent openings are optional dated suggestions and disappear once a trip is chosen", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-05-17T16:00:00Z"));
  await page.goto("/properties/?visual-test=1", {waitUntil:"networkidle"});
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(6);
  await expect(page.locator(".catalog-check-dates").first()).not.toHaveAttribute("href",/start=/);
  await openTripSheet(page);
  await page.getByLabel("Arrival",{exact:true}).fill("2026-11-07");
  await page.getByLabel("Departure",{exact:true}).fill("2026-11-14");
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(0);
  await expect(page.locator(".catalog-check-dates").first()).toHaveAttribute("href",/start=2026-11-07/);
});

test("Sarasota group help keeps the suggested opening's dates for twelve guests", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-05-17T16:00:00Z"));
  await page.goto("/properties/?visual-test=1&guests=12", { waitUntil: "networkidle" });
  const opening = page.locator('[data-property="sarasota-luxe"] .catalog-opening');
  await opening.locator("summary").click();
  const link = opening.getByRole("link");
  const url = new URL(await link.getAttribute("href"), page.url());
  expect(url.origin).toBe(new URL(page.url()).origin);
  expect(url.pathname + url.hash).toBe("/properties/sarasota-luxe/#ask-about-home");
  expect(url.searchParams.get("arrive")).toBe("2026-05-30");
  expect(url.searchParams.get("depart")).toBe("2026-06-06");
  expect(url.searchParams.get("guests")).toBe("12");
  await expect(link).not.toHaveAttribute("data-track-event", "catalog_book_direct_click");
});
