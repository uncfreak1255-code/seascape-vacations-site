"use strict";

const fs = require("node:fs");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright");
const { LISTINGS } = require("../booking/stay-availability");
const { MANIFEST_PATH } = require("./manifest");
const { selectStay, checkoutPrice, comparePrice, money, check, PricingError } = require("./stay-price");

const site = "https://seascape-vacations.com";
const booking = "https://book.seascape-vacations.com";
const engine = "https://booking-engine.hostaway.com";

async function json(path) {
  const response = await fetch(site + path, {redirect:"error", signal:AbortSignal.timeout(10000)});
  check(response.ok, "site returned HTTP " + response.status);
  return response.json();
}

function checkLink(url, id, stay) {
  check(url.origin === booking && !url.username && !url.password && url.pathname === "/checkout/" + id,
    "wrong checkout destination");
  for (const [key, value] of Object.entries({start:stay.arrive, end:stay.depart, numberOfGuests:"4"})) {
    const params = url.searchParams.getAll(key);
    check(params.length === 1 && params[0] === value, "wrong checkout " + key);
  }
}

// A fresh guest context. Suppress analytics, third-party navigation, payment and submission traffic.
// The booking page itself calculates a quote via its public priceDetails endpoint.
function allowed(url, method, id) {
  if (method === "GET") return [site, booking, engine, "https://static-production-nextjs.hostaway.com"].includes(url.origin);
  return method === "POST" && url.origin === engine &&
    url.pathname === "/bookingEngines/book.seascape-vacations.com/listings/" + id + "/calendar/priceDetails";
}

async function visible(locator) {
  await locator.waitFor({state:"visible"});
  return locator.innerText();
}

async function inspect(page, {slug, id}, stay) {
  const query = new URLSearchParams({arrive:stay.arrive, depart:stay.depart, guests:"4"});
  await page.route("**/*", route => {
    const req = route.request();
    return allowed(new URL(req.url()), req.method(), id) ? route.continue() : route.abort();
  });
  const response = page.waitForResponse(r => r.url().startsWith(site + "/api/dockside-quote?"),
    {timeout:16000}).catch(() => null);
  await page.goto(site + "/properties/" + slug + "/?" + query, {waitUntil:"domcontentloaded"});
  const quote = await response;
  check(quote?.ok(), "quote " + (quote ? "HTTP " + quote.status() : "missing"));
  const heading = await visible(page.locator("#booking h2").filter({hasText:/\$/}));
  const note = await visible(page.locator(".g-booking-fine"));
  await page.setViewportSize({width:390, height:844});
  const bar = page.locator(".g-mobile-booking");
  const phone = await visible(bar);
  const link = bar.locator("a[data-booking-action]");
  await link.waitFor({state:"visible"});
  const url = new URL(await link.getAttribute("href"), site);
  checkLink(url, id, stay);
  await page.setViewportSize({width:1440, height:1050});
  await page.goto(url.href, {waitUntil:"domcontentloaded"});
  await page.getByText("Total", {exact:true}).first().waitFor({timeout:15000});
  checkLink(new URL(page.url()), id, stay);
  const amounts = checkoutPrice(await page.locator("body").innerText(), stay);
  comparePrice(amounts, {heading, note, phone});
  return amounts;
}

async function run() {
  const commit = (await json(MANIFEST_PATH)).commit;
  check(/^[a-f0-9]{40}$/.test(commit), "unknown deployed revision");
  const today = new Intl.DateTimeFormat("en-CA", {timeZone:"America/New_York"}).format(new Date());
  const browser = await chromium.launch();
  const report = ["### Live stay prices · " + commit + " · four guests", "",
    "| Home | Arrival / departure | Before taxes | With taxes | Checkout |",
    "|---|---|---:|---:|---|"];
  let passed = 0;
  try {
    for (const home of LISTINGS) {
      const start = Date.now();
      let dates = "—", page;
      try {
        const calendar = await json("/.netlify/functions/booking-availability?home=" + home.slug);
        check(calendar.ok && calendar.home === home.slug, "missing calendar");
        const stay = selectStay(calendar.days, today, calendar.maxNights);
        dates = stay.arrive + " / " + stay.depart;
        page = await browser.newPage({viewport:{width:1440,height:1050}, locale:"en-US", serviceWorkers:"block"});
        page.setDefaultTimeout(8000);
        page.setDefaultNavigationTimeout(15000);
        const {before, total} = await inspect(page, home, stay);
        report.push('| ' + home.slug + ' | ' + dates + ' | ' + money(before) + ' | ' + money(total) + ' | PASS |');
        passed++;
      } catch (error) {
        // Never log checkout URLs, page text, tracking IDs or provider responses.
        const reason = error.name === "TimeoutError" ? "timed out" :
          error instanceof PricingError ? error.message : "browser or network error";
        report.push('| ' + home.slug + ' | ' + dates + ' | — | — | FAIL ' + reason + ' |');
      } finally {
        if (page) await page.close();
      }
      if (home !== LISTINGS.at(-1)) await delay(Math.max(0, 6500 - (Date.now() - start)));
    }
  } finally {
    await browser.close();
    report.push("", passed + "/" + LISTINGS.length + " homes matched on desktop, phone and checkout.", "");
    console.log(report.join("\n"));
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.join("\n"));
  }
  check(passed === LISTINGS.length && passed === 8, "incomplete live pricing proof");
  check((await json(MANIFEST_PATH)).commit === commit, "deploy changed during comparison");
}

if (require.main === module) run().catch(error => {
  console.error("Live pricing failed:", error instanceof PricingError ? error.message : "browser or network error");
  process.exitCode = 1;
});
module.exports = { allowed, checkLink };
