const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { closeTripSheet, openTripSheet, registerStableNetwork } = require("./test-helpers");

const itinerary = "arrive=2026-11-07&depart=2026-11-14&guests=8";
async function visit(page, query = itinerary) {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-09-04T16:00:00Z"));
  await page.goto("/properties/?visual-test=1&" + query, { waitUntil:"networkidle" });
}
function trip(href) {
  const params = new URL(href, "http://localhost").searchParams;
  return {start:params.get("start"), end:params.get("end"), guests:params.get("numberOfGuests")};
}

test("a guide detour preserves trip details through a stay collection", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-09-04T16:00:00Z"));
  await page.goto("/?" + itinerary + "&promo=save50&utm_source=mailchimp", {waitUntil:"networkidle"});
  const guide = page.locator('main a[href*="/guides/bradenton-vs-sarasota/"]').first();
  await guide.click();
  await expect(page).toHaveURL(/arrive=2026-11-07/);
  await expect(page).toHaveURL(/promo=save50/);
  await expect(page).toHaveURL(/utm_campaign=save50_welcome/);
  await page.locator('a[href*="/stays/bradenton-vacation-rentals-near-beaches/"]').first().click();
  await expect(page).toHaveURL(/guests=8/);
  await expect(page).toHaveURL(/promo=save50/);
  await page.locator('a[href*="/properties/dockside-dreams/"]').first().click();
  await expect(page.locator(".g-arrive")).toHaveValue("2026-11-07");
  await expect(page.locator(".g-depart")).toHaveValue("2026-11-14");
  await expect(page.locator(".g-guests")).toHaveValue("8");
  expect(trip(await page.locator('[data-property-checkout]').getAttribute('href')))
    .toEqual({start:"2026-11-07",end:"2026-11-14",guests:"8"});
  const propertyCheckout = new URL(await page.locator('[data-property-checkout]').getAttribute('href'));
  expect(propertyCheckout.searchParams.get("promo")).toBe("save50");
  expect(propertyCheckout.searchParams.get("utm_campaign")).toBe("save50_welcome");
});

test("area and group matching preserve the selected trip into details and checkout", async ({ page, context }) => {
  await context.route("https://book.seascape-vacations.com/**", route => route.fulfill({status:200,contentType:"text/html",body:"<h1>Checkout navigation intercepted by test</h1>"}));
  await visit(page, itinerary + "&area=anna-maria-island");
  await expect(page.locator(".catalog-card:visible")).toHaveCount(7);
  await expect(page.locator('[data-filter="bradenton"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("#trip-status")).toContainText("Nov 7, 2026");
  const cta = page.locator('[data-property="dockside-dreams"] .catalog-check-dates');
  expect(trip(await cta.getAttribute("href"))).toEqual({ start:"2026-11-07",end:"2026-11-14",guests:"8" });
  const popupPromise = page.waitForEvent("popup");
  await cta.click();
  const popup = await popupPromise;
  await popup.waitForLoadState("domcontentloaded");
  expect(trip(popup.url())).toEqual({start:"2026-11-07",end:"2026-11-14",guests:"8"});
  await popup.close();
  await page.getByRole("link", { name:"View Dockside Dreams details",exact:true }).click();
  await expect(page).toHaveURL(/arrive=2026-11-07/);
  await expect(page.locator(".property-trip-context")).toContainText("8 guests");
  const links = await page.locator('a[href*="book.seascape-vacations.com/listings/206016"]').evaluateAll(nodes => nodes.map(node=>node.href));
  expect(links.length).toBeGreaterThan(0);
  for (const href of links) expect(trip(href)).toEqual({start:"2026-11-07",end:"2026-11-14",guests:"8"});
  // Phone hides the mid-page booking card; click the trip link in the DOM so the test covers both widths.
  await page.locator('.property-trip-context a[data-trip-link]').evaluate((link) => link.click());
  await expect(page.locator("#trip-arrive")).toHaveValue("2026-11-07");
});

test("editing fields requires applying the trip; global booking links update too", async ({ page }) => {
  await visit(page);
  await openTripSheet(page);
  await page.getByLabel("Arrival", {exact:true}).fill("2026-12-05");
  await page.getByLabel("Departure", {exact:true}).fill("2026-12-12");
  await page.getByLabel("Guests", {exact:true}).selectOption("14");
  await closeTripSheet(page);
  await page.getByRole("button", {name:"Waterfront",exact:true}).click();
  expect(trip(await page.locator(".catalog-check-dates").first().getAttribute("href")).start).toBe("2026-11-07");
  await openTripSheet(page);
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page.locator("#catalog-empty")).toBeVisible();
  await page.getByRole("button", {name:"Show all stays"}).click();
  await expect(page.locator(".catalog-card:visible")).toHaveCount(1);
  await expect(page.locator(".catalog-card:visible")).toHaveAttribute("data-property","the-oasis");
  const hrefs = await page.locator('a[data-booking-base]').evaluateAll(nodes=>nodes.map(node=>node.href));
  for (const href of hrefs) expect(trip(href)).toEqual({start:"2026-12-05",end:"2026-12-12",guests:"14"});
  const planningHrefs = await page.locator('.catalog-help-links a[data-trip-link]').evaluateAll(nodes=>nodes.map(node=>node.href));
  expect(planningHrefs).toHaveLength(6);
  for (const href of planningHrefs) {
    const planned = new URL(href);
    expect(planned.searchParams.get("arrive")).toBe("2026-12-05");
    expect(planned.searchParams.get("depart")).toBe("2026-12-12");
    expect(planned.searchParams.get("guests")).toBe("14");
  }
  await openTripSheet(page);
  await page.getByRole("button", {name:"My dates are flexible"}).click();
  expect(trip(await page.locator(".catalog-check-dates").first().getAttribute("href"))).toEqual({start:null,end:null,guests:"14"});
});

test("SAVE50 campaign survives catalog and property trip edits", async ({ page }) => {
  await registerStableNetwork(page);
  await page.clock.setFixedTime(new Date("2026-09-04T16:00:00Z"));
  await page.goto("/?visual-test=1&promo=save50&utm_source=mailchimp", {waitUntil:"networkidle"});
  await openTripSheet(page);
  await page.getByLabel("Arrival", {exact:true}).fill("2026-12-05");
  await page.getByLabel("Departure", {exact:true}).fill("2026-12-12");
  await page.getByLabel("Guests", {exact:true}).selectOption("8");
  await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).click();
  await expect(page).toHaveURL(/\/properties\//);
  var catalogUrl = new URL(page.url());
  expect(catalogUrl.searchParams.get("promo")).toBe("save50");
  expect(catalogUrl.searchParams.get("utm_source")).toBe("mailchimp");
  expect(catalogUrl.searchParams.get("utm_campaign")).toBe("save50_welcome");
  var headerButton = page.locator(".g-header-actions").getByRole("link", {name:"Find your home",exact:true});
  if (page.viewportSize().width <= 700) {
    // Phones hide the guest header button and show an Owners link instead (#1001).
    await expect(headerButton).toHaveCount(0);
  } else {
    await expect(headerButton).toHaveAttribute("href", "#catalog-trip");
    await expect(headerButton).not.toHaveAttribute("target");
  }
  var catalogCheckout = new URL(await page.locator('[data-property="dockside-dreams"] .catalog-check-dates').getAttribute("href"));
  expect(catalogCheckout.searchParams.get("promo")).toBe("save50");
  expect(catalogCheckout.searchParams.get("utm_campaign")).toBe("save50_welcome");
  await page.getByRole("link", {name:"View Dockside Dreams details",exact:true}).click();
  await expect(page).toHaveURL(/\/properties\/dockside-dreams\//);
  // Phone hides the booking card; force the guests select so both widths update the same fields.
  await page.locator(".g-guests").selectOption("10", { force: true });
  var propertyCheckout = new URL(await page.locator("[data-property-checkout]").getAttribute("href"));
  expect(propertyCheckout.searchParams.get("promo")).toBe("save50");
  expect(propertyCheckout.searchParams.get("utm_campaign")).toBe("save50_welcome");
  expect(propertyCheckout.searchParams.get("numberOfGuests")).toBe("10");
  var propertyBookingLinks = page.locator("[data-property-booking-link]");
  // Cancellation + source note + reviews + gallery (gallery added with the Airbnb listing layout).
  await expect(propertyBookingLinks).toHaveCount(4);
  for (var href of await propertyBookingLinks.evaluateAll(nodes => nodes.map(node => node.href))) {
    var propertyExit = new URL(href);
    expect(propertyExit.searchParams.get("promo")).toBe("save50");
    expect(propertyExit.searchParams.get("utm_campaign")).toBe("save50_welcome");
    expect(propertyExit.searchParams.get("numberOfGuests")).toBe("10");
  }
  await page.locator('.property-trip-context a[data-trip-link]').evaluate((link) => link.click());
  await expect(page).toHaveURL(/\/properties\//);
  var catalogReturn = new URL(page.url());
  expect(catalogReturn.searchParams.get("promo")).toBe("save50");
  expect(catalogReturn.searchParams.get("utm_campaign")).toBe("save50_welcome");
  expect(catalogReturn.searchParams.get("guests")).toBe("10");
});

test("bad incoming dates recover visibly; oversized groups are never silently made smaller", async ({ page }) => {
  for (const query of [
    "arrive=2026-11-07", "arrive=2026-11-14&depart=2026-11-07",
    "arrive=2026-02-30&depart=2026-03-02", "arrive=2025-11-07&depart=2025-11-14"
  ]) {
    await visit(page, query);
    await expect(page.locator("#trip-status")).toContainText("Choose new dates");
    await expect(page.locator("#trip-arrive")).toHaveValue("");
    expect(trip(await page.locator(".catalog-check-dates").first().getAttribute("href")).start).toBeNull();
  }
  await visit(page, itinerary.replace("guests=8", "guests=24"));
  await expect(page.locator("#trip-guests")).toHaveValue("17");
  await expect(page.locator(".catalog-card:visible")).toHaveCount(0);
  await expect(page.locator("#catalog-empty")).toContainText("largest home sleeps 16");
});

test("comparison is capped, keyboard dismissible and shareable without campaign or session IDs", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await visit(page, itinerary + "&utm_source=private&sv_session_id=secret&email=guest@example.com");
  for (const name of ["Dockside Dreams","The Oasis","Sarasota Luxe"]) await page.getByRole("button", {name:"Compare "+name,exact:true}).click();
  await page.getByRole("button", {name:"Compare River House",exact:true}).click();
  await expect(page.locator("#trip-status")).toContainText("three homes");
  await expect(page.locator("#shortlist-count")).toHaveText("3 homes selected");
  await page.locator("#open-comparison").click();
  await expect(page.locator("#catalog-comparison")).toBeVisible();
  await expect(page.locator('thead [data-compare-column]:visible')).toHaveCount(3);
  await page.locator("#share-comparison").click();
  const shared = await page.evaluate(()=>navigator.clipboard.readText());
  const sharedUrl = new URL(shared);
  expect([...sharedUrl.searchParams.keys()].sort()).toEqual(["arrive","compare","depart","guests"]);
  expect(sharedUrl.hash).toBe("#compare");
  await page.keyboard.press("Escape");
  await expect(page.locator("#catalog-comparison")).not.toBeVisible();
  await expect(page.locator("#open-comparison")).toBeFocused();
  await page.goto(shared, {waitUntil:"networkidle"});
  await expect(page.locator("#catalog-comparison")).toBeVisible();
  await expect(page.locator("#comparison-trip")).toContainText("8 guests");
  await expect(page.locator('thead [data-compare-column]:visible')).toHaveCount(3);
});

test("clipboard denial gives a usable manual copy link", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator,"clipboard",{value:{writeText:async()=>{throw new Error("denied");}}}));
  await visit(page,itinerary+"&compare=dockside-dreams,the-oasis#compare");
  await page.locator("#share-comparison").click();
  await expect(page.locator("#share-fallback")).toBeVisible();
  await expect(page.locator("#share-fallback")).toHaveValue(/compare=dockside-dreams%2Cthe-oasis#compare/);
  await expect(page.locator("#share-fallback")).toBeFocused();
});

test("a shared shortlist does not cover the trip form", async ({ page }) => {
  await visit(page,itinerary+"&compare=dockside-dreams,the-oasis");
  await expect(page.locator("#shortlist-count")).toHaveText("2 homes selected");
  // On phones the trip control is the "Dates and guests" pill; the form itself is in the sheet.
  const control = await page.locator(".ts-pill").first().isVisible() ? ".ts-pill" : "#catalog-trip";
  await page.evaluate(selector => {
    const form = document.querySelector(selector).getBoundingClientRect();
    scrollTo(0, form.bottom + scrollY - innerHeight);
  }, control);
  const form = await page.locator(control).first().boundingBox();
  const tray = await page.locator("#catalog-shortlist").boundingBox();
  expect(form.y + form.height).toBeLessThanOrEqual(page.viewportSize().height + 1);
  expect(tray.y).toBeGreaterThanOrEqual(form.y + form.height);
});

test("trip controls fit the viewport and the comparison meets automated accessibility checks", async ({ page }, testInfo) => {
  await visit(page);
  // On phones the form sits in the sheet, so check it with the sheet open.
  await openTripSheet(page);
  const button = await page.getByRole('button',{name:'Find my home',exact:true}).and(page.locator('[type=submit]')).boundingBox();
  expect(button.y + button.height).toBeLessThanOrEqual(page.viewportSize().height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await closeTripSheet(page);
  await page.screenshot({path:testInfo.outputPath("catalog-first-screen.png")});
  await page.getByRole("button", {name:"Compare Dockside Dreams",exact:true}).click();
  await page.getByRole("button", {name:"Compare The Oasis",exact:true}).click();
  const tray = await page.locator("#catalog-shortlist").boundingBox();
  expect(tray.y).toBeGreaterThan(0);
  expect(tray.y+tray.height).toBeLessThanOrEqual(page.viewportSize().height);
  await page.locator("#open-comparison").click();
  // the dialog fades in; scan its resting colours, not a mid-fade frame
  await page.locator("#catalog-comparison").evaluate(dialog => Promise.all(dialog.getAnimations({subtree:true}).map(animation => animation.finished)));
  const twoColumnsFit = await page.locator(".catalog-comparison-scroll").evaluate(node => node.scrollWidth <= node.clientWidth + 1);
  expect(twoColumnsFit).toBe(true);
  const scan = await new AxeBuilder({page}).include("#catalog-comparison").analyze();
  expect(scan.violations).toEqual([]);
  await page.screenshot({path:testInfo.outputPath("comparison-first-screen.png")});
});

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

test("without JavaScript, every home still has real details and a checkout path", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled:false,baseURL });
  const page = await context.newPage();
  await registerStableNetwork(page);
  await page.goto("/properties/?visual-test=1");
  await expect(page.locator(".catalog-card")).toHaveCount(8);
  await expect(page.locator(".catalog-check-dates")).toHaveCount(8);
  await expect(page.locator(".catalog-compare-toggle:visible")).toHaveCount(0);
  await expect(page.locator(".catalog-opening:visible")).toHaveCount(0);
  const response = await page.goto(await page.getByRole("link",{name:"View Dockside Dreams details",exact:true}).getAttribute("href"));
  expect(response.status()).toBe(200);
  await context.close();
});
