const { test, expect } = require("@playwright/test");
const { registerStableNetwork } = require("./test-helpers");

function trip(href) {
  const params = new URL(href, "http://localhost").searchParams;
  return { start: params.get("start"), end: params.get("end"), guests: params.get("numberOfGuests") };
}

function catalogAvailability(homes) {
  return async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        arrive: url.searchParams.get("arrive"),
        depart: url.searchParams.get("depart"),
        homes
      })
    });
  };
}

test("a closed stay is removed from the comparison shortlist and compare URL", async ({ page }) => {
  await registerStableNetwork(page);
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability([
    { slug: "dockside-dreams", bookable: false, reason: "booked", minimumStay: 5 },
    { slug: "the-oasis", bookable: false, reason: "booked", minimumStay: 4 },
    { slug: "sarasota-luxe", bookable: false, reason: "booked", minimumStay: 7 },
    { slug: "river-house", bookable: true, reason: null, minimumStay: 2 },
    { slug: "bradenton-pool-home", bookable: false, reason: "booked", minimumStay: 3 },
    { slug: "blue-house", bookable: false, reason: "minimum-stay", minimumStay: 4 },
    { slug: "coastal-stay", bookable: false, reason: "booked", minimumStay: 2 },
    { slug: "relaxing-oasis", bookable: false, reason: "booked", minimumStay: 2 }
  ]));
  await page.clock.setFixedTime(new Date("2026-09-04T16:00:00Z"));
  await page.goto("/properties/?arrive=2026-09-26&depart=2026-09-28&guests=4&compare=dockside-dreams,river-house", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#catalog-count")).toHaveText(/1 home is open for these dates/);
  await expect(page.locator(".catalog-card:visible")).toHaveCount(1);
  await expect(page.locator(".catalog-card:visible")).toHaveAttribute("data-property", "river-house");
  await expect(page.locator("#shortlist-count")).toHaveText("1 home selected");
  await expect(page.locator("#open-comparison")).toBeDisabled();
  await expect(page.locator('[data-compare-column="dockside-dreams"]:visible')).toHaveCount(0);
  expect(new URL(page.url()).searchParams.get("compare")).toBe("river-house");
});

test("a Sarasota availability miss can show all stays without changing the trip", async ({ page }, testInfo) => {
  await registerStableNetwork(page);
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability(
    ["dockside-dreams", "the-oasis", "sarasota-luxe", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"].map(slug => ({
      slug, bookable: slug === "coastal-stay", reason: slug === "coastal-stay" ? null : "booked"
    }))
  ));
  await page.clock.setFixedTime(new Date("2026-11-09T16:00:00Z"));
  const itinerary = "arrive=2027-05-04&depart=2027-05-08&guests=4";
  await page.goto("/properties/?" + itinerary + "&area=sarasota");
  await expect(page.locator("#catalog-count")).toHaveText("No Sarasota homes are open for these dates.");
  const reset = page.getByRole("button", { name: "Show all stays", exact: true });
  await reset.scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("sarasota-empty.png") });
  await reset.click();
  await expect(page).toHaveURL(new RegExp("/properties/\\?" + itinerary + "$"));
  await expect(page.locator("#catalog-heading")).toBeFocused();
  const coastal = page.getByRole("link", { name: "Book these dates for The Coastal" });
  await expect(coastal).toBeVisible();
  expect(trip(await coastal.getAttribute("href"))).toEqual({ start: "2027-05-04", end: "2027-05-08", guests: "4" });
});

test("a failed calendar check leaves the comparison shortlist in place", async ({ page }) => {
  await registerStableNetwork(page);
  await page.route("**/.netlify/functions/booking-availability**", (route) => route.abort());
  await page.clock.setFixedTime(new Date("2026-09-04T16:00:00Z"));
  await page.goto("/properties/?arrive=2026-09-26&depart=2026-09-28&guests=4&compare=dockside-dreams,river-house", { waitUntil: "networkidle" });
  await expect(page.locator("#catalog-count")).toContainText("Availability could not be checked");
  await expect(page.locator(".catalog-card:visible")).toHaveCount(8);
  await expect(page.locator("#shortlist-count")).toHaveText("2 homes selected");
  await expect(page.locator("#open-comparison")).toBeEnabled();
  expect(new URL(page.url()).searchParams.get("compare")).toBe("dockside-dreams,river-house");
});

test("a slow catalog quote shows for an open home without delaying its exact-trip checkout", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-12-13T16:00:00Z"));
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability([
    { slug: "dockside-dreams", bookable: true, reason: null },
    ...["the-oasis", "sarasota-luxe", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"]
      .map(slug => ({ slug, bookable: false, reason: "booked" }))
  ]));
  let releaseQuote;
  const quoteStarted = new Promise(resolve => {
    page.route("**/api/dockside-quote?**", async route => {
      resolve(new URL(route.request().url()));
      await new Promise(resolveRoute => { releaseQuote = resolveRoute; });
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total: 1234.56 }) });
    });
  });
  await page.route("https://book.seascape-vacations.com/checkout/**", route =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>Checkout</title>" }));

  await page.goto("/properties/?arrive=2027-02-06&depart=2027-02-13&guests=4");
  await expect(page.locator("#catalog-count")).toContainText("1 home is open for these dates");
  await page.locator('#catalog-grid .catalog-card[data-property="dockside-dreams"]').scrollIntoViewIfNeeded();
  const request = await quoteStarted;
  expect(request.searchParams.get("home")).toBe("dockside-dreams");
  expect(request.searchParams.get("arrive")).toBe("2027-02-06");
  expect(request.searchParams.get("depart")).toBe("2027-02-13");
  expect(request.searchParams.get("guests")).toBe("4");
  await expect(page.locator('#catalog-grid [data-catalog-total="dockside-dreams"]')).toContainText("Checking");

  await page.getByRole("link", { name: "Book these dates for Dockside Dreams" }).click();
  await expect(page).toHaveTitle("Checkout");
  const checkout = new URL(page.url());
  expect(checkout.searchParams.get("start")).toBe("2027-02-06");
  expect(checkout.searchParams.get("end")).toBe("2027-02-13");
  expect(checkout.searchParams.get("numberOfGuests")).toBe("4");
  releaseQuote?.();
});

test("only visible open eligible homes use quote requests, including when comparison is opened", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-12-13T16:00:00Z"));
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability([
    { slug: "dockside-dreams", bookable: true, reason: null },
    { slug: "river-house", bookable: true, reason: null },
    { slug: "sarasota-luxe", bookable: true, reason: null },
    ...["the-oasis", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"]
      .map(slug => ({ slug, bookable: false, reason: "booked" }))
  ]));
  const quotes = [];
  await page.route("**/api/dockside-quote?**", async route => {
    const query = new URL(route.request().url()).searchParams;
    quotes.push(query.get("home"));
    const total = query.get("home") === "dockside-dreams" ? 1234.56 : query.get("home") === "river-house" ? 2345.67 : 3456.78;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ total, beforeTax: total === 1234.56 ? 1092.53 : undefined }) });
  });
  await page.goto("/properties/?arrive=2027-02-06&depart=2027-02-13&guests=4&compare=dockside-dreams,river-house,sarasota-luxe");
  await expect(page.locator("#catalog-count")).toContainText("3 homes are open for these dates");
  expect(quotes).not.toContain("sarasota-luxe");
  const dockside = page.locator('#catalog-grid [data-catalog-total="dockside-dreams"]');
  await dockside.scrollIntoViewIfNeeded();
  await expect(dockside).toContainText("$1,092.53 before taxes · $1,234.56 with taxes");

  await page.locator("#open-comparison").click();
  const sarasotaTotal = page.locator('td[data-compare-column="sarasota-luxe"] [data-catalog-total="sarasota-luxe"]');
  await sarasotaTotal.scrollIntoViewIfNeeded();
  await expect(sarasotaTotal).toContainText("$3,456.78 total");
  expect(quotes).toContain("sarasota-luxe");
});

test("a quote outage restores the full-price disclosure and leaves checkout available", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-12-13T16:00:00Z"));
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability([
    { slug: "dockside-dreams", bookable: true, reason: null },
    ...["the-oasis", "sarasota-luxe", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"]
      .map(slug => ({ slug, bookable: false, reason: "booked" }))
  ]));
  const quoteRequested = new Promise(resolve => {
    page.route("**/api/dockside-quote?**", route => { resolve(); return route.fulfill({ status: 503 }); });
  });
  await page.route("https://book.seascape-vacations.com/checkout/**", route =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>Checkout</title>" }));
  await page.goto("/properties/?arrive=2027-02-06&depart=2027-02-13&guests=4");
  await expect(page.locator("#catalog-count")).toContainText("1 home is open for these dates");
  const dockside = page.locator('#catalog-grid .catalog-card[data-property="dockside-dreams"]');
  await dockside.locator("[data-catalog-total]").scrollIntoViewIfNeeded();
  await quoteRequested;
  await expect(dockside.locator("[data-catalog-total]")).toHaveText("Full price, fees and cancellation terms on the booking page.");
  await dockside.getByRole("link", { name: "Book these dates for Dockside Dreams" }).click();
  await expect(page).toHaveTitle("Checkout");
  const checkout = new URL(page.url());
  expect(checkout.searchParams.get("numberOfGuests")).toBe("4");
});

test("an assisted Sarasota group keeps its selected party without requesting an online quote", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-12-13T16:00:00Z"));
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability([
    ...["dockside-dreams", "the-oasis", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"]
      .map(slug => ({ slug, bookable: false, reason: "booked" })),
    { slug: "sarasota-luxe", bookable: true, reason: null }
  ]));
  const quotes = [];
  await page.route("**/api/dockside-quote?**", route => { quotes.push(route.request().url()); return route.fulfill({ status: 200, body: JSON.stringify({ total: 1234.56 }) }); });
  await page.goto("/properties/?arrive=2027-02-06&depart=2027-02-13&guests=10");
  await expect(page.locator("#catalog-count")).toContainText("1 home is open for these dates");
  const assist = page.locator('.catalog-card[data-property="sarasota-luxe"] .catalog-check-dates');
  await expect(assist).toHaveText("Confirm group");
  const help = new URL(await assist.getAttribute("href"), "https://seascape-vacations.com");
  expect(help.pathname).toBe("/properties/sarasota-luxe/");
  expect(help.hash).toBe("#ask-about-home");
  expect(help.searchParams.get("arrive")).toBe("2027-02-06");
  expect(help.searchParams.get("depart")).toBe("2027-02-13");
  expect(help.searchParams.get("guests")).toBe("10");
  expect(quotes).toEqual([]);
});

test("without JavaScript, every home still has real details and a checkout path", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await registerStableNetwork(page);
  await page.goto("/properties/?visual-test=1");
  await expect(page.locator(".catalog-card")).toHaveCount(8);
  await expect(page.locator(".catalog-check-dates")).toHaveCount(8);
  await expect(page.locator(".catalog-compare-toggle:visible")).toHaveCount(0);
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(0);
  const response = await page.goto(await page.getByRole("link", { name: "View Dockside Dreams details", exact: true }).getAttribute("href"));
  expect(response.status()).toBe(200);
  await context.close();
});

test("an unavailable calendar keeps Sarasota groups over eight on the assistance path", async ({ page, isMobile }) => {
  await registerStableNetwork(page);
  await page.route("**/.netlify/functions/booking-availability**", route => route.fulfill({ status: 503 }));
  await page.clock.setFixedTime(new Date("2026-12-13T16:00:00Z"));
  await page.goto("/properties/sarasota-luxe/?arrive=2027-02-06&depart=2027-02-13&guests=12");
  await expect(page.locator("form[data-booking-url]")).toHaveAttribute("data-availability-state", "failed");
  const control = page.locator(isMobile ? ".g-mobile-booking [data-booking-action]" : "form [data-booking-action]");
  await expect(control).toHaveText("Confirm group", { timeout: 2000 });
  await control.click();
  await expect(page).toHaveURL(/#ask-about-home$/);
  const email = new URL(await page.locator("[data-question-email]").getAttribute("href"));
  expect(email.searchParams.get("body")).toContain("12 guests");
  expect(email.searchParams.get("body")).toContain("arrive=2027-02-06&depart=2027-02-13");
});

test("a visible price expires and editing dates removes it before submitting", async ({page}) => {
  await registerStableNetwork(page);
  await page.clock.install({time: new Date("2026-12-13T16:00:00Z")});
  await page.route("**/.netlify/functions/booking-availability**", catalogAvailability(
    require("../../src/_data/properties-fallback.json").map(({slug}) => ({slug,bookable:true}))));
  await page.route("**/api/dockside-quote?**", route => route.fulfill({json:{total:2222}}));
  await page.goto("/properties/?arrive=2027-02-06&depart=2027-02-13&guests=4");
  const price = page.locator('#catalog-grid [data-catalog-total="dockside-dreams"]');
  await price.scrollIntoViewIfNeeded();
  await expect(price).toContainText("$2,222");
  await page.clock.fastForward(61000);
  await expect(price).not.toContainText("$2,222", {timeout:1500});
  await page.reload();
  await price.scrollIntoViewIfNeeded();
  await expect(price).toContainText("$2,222");
  await page.locator("#trip-depart").evaluate(input => {
    input.value="2027-02-14";
    input.dispatchEvent(new Event("input",{bubbles:true}));
  });
  await expect(price).not.toContainText("$2,222");
});
