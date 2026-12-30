"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { quote } = require("../booking/dockside-quote");
const { LISTINGS, nightCount, addDays } = require("../booking/stay-availability");
const { checkoutPrice, comparePrice, selectStay } = require("./stay-price");
const { allowed, checkLink } = require("./verify-pricing");
const fixtures = require("./stay-prices.json");

// Dec 18–19, 2026, #1293. Minimized priceDetails responses and independently
// rendered checkout lines. Keep only pricing fields, never request headers or guest data.
const date = day => new Date(day + "T12:00Z").toLocaleDateString("en-US", {dateStyle:"medium", timeZone:"UTC"});
function checkout(fixture) {
  const {arrive, depart, checkout} = fixture;
  return ["Trip details", date(arrive) + " - " + date(depart), "4 guests",
    "Price details", ...checkout].join("\n");
}
async function replay({home, arrive, depart, components, totalPrice}) {
  // The calculation is already captured. Use future dates so the input gate never expires the fixture.
  const future = addDays(new Date().toISOString().slice(0, 10), 90);
  const queryStringParameters = {home, arrive:future, depart:addDays(future, nightCount(arrive, depart)), guests:"4"};
  const result = await quote({httpMethod:"GET", queryStringParameters}, async (path, body) => {
    const {id} = LISTINGS.find(item => item.slug === home);
    assert.equal(path, "/v1/listings/" + id + (body ? "/calendar/priceDetails" : ""));
    return body ? {components, totalPrice} : {bookingEngineMarkup:1};
  });
  assert.equal(result.statusCode, 200);
  return JSON.parse(result.body);
}

test("captured checkout coverage equals the live portfolio", () => {
  assert.equal(LISTINGS.length, 8);
  assert.deepEqual(new Set(fixtures.map(row => row.home)), new Set(LISTINGS.map(row => row.slug)));
});

for (const fixture of fixtures) {
  test("provider replay vs checkout " + fixture.home + " " + fixture.arrive, async () => {
    const stay = {...fixture, nights: nightCount(fixture.arrive, fixture.depart)};
    const {before, total} = checkoutPrice(checkout(fixture), stay);
    const actual = await replay(fixture);
    assert.equal(actual.total, total / 100);
    assert.equal(actual.beforeTax, before / 100, "missing or incorrect beforeTax");
  });
}

test("synthetic monthly stay includes required fees, leaves out optional heat and falls back safely", async () => {
  const row = (type, total, isIncludedInTotalPrice = 1) => ({type, total, isIncludedInTotalPrice});
  const components = [row("accommodation", 6000), row("discount", -600), row("fee", 400),
    row("fee", 1200, 0), row("tax", 754)];
  const fixture = {...fixtures[0], depart:"2027-09-06", components, totalPrice:6554};
  assert.deepEqual(await replay(fixture), {beforeTax:5800, total:6554});
  for (const invalid of [components.slice(1), [...components, row("fee", 0.01)],
    [row("unknown", 6000), ...components.slice(1)]]) {
    assert.deepEqual(await replay({...fixture, components:invalid}), {total:6554});
  }
});

test("reject missing or one-cent-wrong labels, bad checkout sums and changed party", () => {
  const stay = {...fixtures[0], nights:7};
  const text = "Pool heating\n$280\n+ Add\n" + checkout(stay) + "\nDue today\n$462.53";
  const actual = checkoutPrice(text, stay);
  assert.deepEqual(actual, {before:409320, total:462531});
  const display = {heading:"$4,093.20 before taxes", phone:"4 guests\n$4,093.20 before taxes", note:"$4,625.31 with taxes."};
  comparePrice(actual, display);
  comparePrice(actual, {heading:"$4,093.20 before taxes\n$4,625.31 Total with taxes", phone:display.phone, note:"Cleaning and required fees included."});
  for (const wrong of [{heading:"$4,625.31 total"}, {phone:"$4,093.21 before taxes"}, {note:"$4,625.30 with taxes"}]) {
    assert.throws(() => comparePrice(actual, {...display, ...wrong}), /expected/);
  }
  for (const wrong of [text.replace("4 guests", "5 guests"), text.replace("Aug 7", "Aug 8"),
    text.replace("383.00", "383.01"), text.replace("Cleaning fee", "Unknown"), text.replace("Total", "Balance")]) {
    assert.throws(() => checkoutPrice(wrong, stay));
  }
});

test("choose a contiguous legal week, respect checkout restrictions and never skip unavailable homes", () => {
  const today = "2027-01-01";
  const days = Array.from({length:10}, (_, i) => ({date:addDays(today,i), open:true, checkIn:true, checkOut:i !== 8, minimumStay:7}));
  assert.deepEqual(selectStay(days, today, 60), {arrive:"2027-01-03", depart:"2027-01-10", nights:7});
  days[2].checkIn = false;
  assert.equal(selectStay(days, today, 60).nights, 8);
  days[1].maximumStay = 7;
  assert.throws(() => selectStay(days, today, 60), /no verifiable/);
  days[1].maximumStay = 8;
  days.splice(4, 1);
  assert.throws(() => selectStay(days, today, 60), /no verifiable/);
});

test("pin checkout identity and permit only the booking page's own quote calculation for POST", () => {
  const stay = fixtures[0];
  const link = new URL("https://book.seascape-vacations.com/checkout/206016?start=2027-08-07&end=2027-08-14&numberOfGuests=4");
  checkLink(link, "206016", stay);
  assert.throws(() => checkLink(link, "135880", stay));
  link.searchParams.append("numberOfGuests", "5");
  assert.throws(() => checkLink(link, "206016", stay));
  const url = new URL("https://booking-engine.hostaway.com/bookingEngines/book.seascape-vacations.com/listings/206016/calendar/priceDetails");
  assert.equal(allowed(url, "POST", "206016"), true);
  assert.equal(allowed(url, "POST", "135880"), false);
  assert.equal(allowed(new URL("/reservations", url), "POST", "206016"), false);
  assert.equal(allowed(new URL("https://example.org"), "GET", "206016"), false);
});
