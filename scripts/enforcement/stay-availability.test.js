const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  LISTINGS,
  addDays,
  evaluateStay,
  homeCalendar,
  normalizeMaximumStay
} = require("../booking/stay-availability");
const {
  handleBookingAvailability,
  resetBookingAvailabilityCache
} = require("../../netlify/functions/booking-availability");

function day(date, overrides = {}) {
  return {
    date,
    isAvailable: 1,
    status: "available",
    minimumStay: 2,
    closedOnArrival: 0,
    closedOnDeparture: 0,
    ...overrides
  };
}

function stay(start, nights, overrides = {}) {
  return Array.from({ length: nights + 1 }, (_, offset) => day(addDays(start, offset), overrides));
}

function maximumStayCalendars() {
  return Object.fromEntries(LISTINGS.map((listing, index) => {
    const days = stay("2027-03-22", 12);
    days[0].maximumStay = String(index + 2);
    days[1].maximumStay = 1;
    return [listing.slug, days];
  }));
}

test("the arrival maximum limits each home's availability range", async () => {
  resetBookingAvailabilityCache();
  const calendars = maximumStayCalendars();
  const options = { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug] };
  for (const [index, listing] of LISTINGS.entries()) {
    const maximumStay = index + 2;
    for (const nights of [maximumStay + 1, maximumStay]) {
      const response = await handleBookingAvailability({ queryStringParameters: {
        arrive: "2027-03-22", depart: addDays("2027-03-22", nights)
      } }, options);
      assert.equal(response.statusCode, 200);
      const home = JSON.parse(response.body).homes.find((item) => item.slug === listing.slug);
      assert.equal(home.bookable, nights === maximumStay, listing.slug);
      assert.equal(home.reason, nights === maximumStay ? null : "maximum-stay", listing.slug);
      assert.equal(home.maximumStay, maximumStay, listing.slug);
    }
  }
});

test("each home's calendar exposes the arrival maximum for date selection", async () => {
  resetBookingAvailabilityCache();
  const calendars = maximumStayCalendars();
  const options = { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug] };
  for (const [index, listing] of LISTINGS.entries()) {
    const response = await handleBookingAvailability({ queryStringParameters: { home: listing.slug } }, options);
    assert.equal(response.statusCode, 200);
    const days = JSON.parse(response.body).days;
    assert.equal(days[0].maximumStay, index + 2, listing.slug);
    assert.equal(days[1].maximumStay, 1, listing.slug);
  }
});

test("only positive integer maximums constrain the arrival", () => {
  for (const value of [undefined, null, "", "0", 0, -1, 2.5, "2.5", "2 nights", " 2", true]) {
    assert.equal(normalizeMaximumStay(value), null, String(value));
    const days = stay("2027-03-22", 4, { maximumStay: value });
    assert.equal(evaluateStay(days, "2027-03-22", "2027-03-26").bookable, true);
    assert.equal("maximumStay" in homeCalendar(days)[0], false);
  }
  assert.equal(normalizeMaximumStay("24"), 24);
  assert.equal(normalizeMaximumStay(27), 27);
});

test("coverage and booked nights take precedence over an exceeded maximum", () => {
  const days = stay("2027-03-22", 4, { maximumStay: 2 });
  days[1].isAvailable = 0;
  assert.equal(evaluateStay(days, "2027-03-22", "2027-03-26").reason, "booked");
  days.pop();
  assert.equal(evaluateStay(days, "2027-03-22", "2027-03-26").reason, "no-calendar");
});

test("the site rejects ranges over 60 nights before loading calendars", async () => {
  const response = await handleBookingAvailability({ queryStringParameters: {
    arrive: "2027-03-22", depart: addDays("2027-03-22", 61)
  } }, { fetchCalendar: async () => { throw new Error("must not load"); } });
  assert.equal(response.statusCode, 400);
  assert.equal(JSON.parse(response.body).error, "range-too-long");
});

test("a reserved night is not bookable even when the departure morning is open", () => {
  const days = stay("2026-10-18", 4);
  days[0] = day("2026-10-18", { isAvailable: 0, status: "reserved" });
  days[1] = day("2026-10-19", { isAvailable: 0, status: "reserved" });

  assert.deepEqual(evaluateStay(days, "2026-10-18", "2026-10-22"), {
    bookable: false,
    reason: "booked",
    minimumStay: 2
  });
});

test("minimum stay is enforced only after every requested night is open", () => {
  const days = stay("2026-09-29", 7, { minimumStay: 7 });

  assert.equal(evaluateStay(days, "2026-09-29", "2026-10-01").reason, "minimum-stay");
  assert.equal(evaluateStay(days, "2026-09-29", "2026-10-06").bookable, true);
});

test("checkout can fall on a reserved day when the stayed nights are open", () => {
  const days = stay("2026-09-26", 2, { minimumStay: 2 });
  days[2] = day("2026-09-28", { isAvailable: 0, status: "reserved", closedOnDeparture: 0 });

  assert.equal(evaluateStay(days, "2026-09-26", "2026-09-28").bookable, true);
});

test("closed arrival and closed departure are separate from a booked night", () => {
  const closedArrival = stay("2026-10-13", 2);
  closedArrival[0] = day("2026-10-13", { closedOnArrival: 1 });
  assert.equal(evaluateStay(closedArrival, "2026-10-13", "2026-10-15").reason, "closed-arrival");

  const closedDeparture = stay("2026-10-13", 2);
  closedDeparture[2] = day("2026-10-15", { closedOnDeparture: 1 });
  assert.equal(evaluateStay(closedDeparture, "2026-10-13", "2026-10-15").reason, "closed-departure");
});

test("calendar string flags follow the established Hostaway normalizer", () => {
  const days = stay("2026-10-13", 2, { isAvailable: "1" });
  assert.equal(evaluateStay(days, "2026-10-13", "2026-10-15").bookable, true);
  days[0].closedOnArrival = "1";
  assert.equal(evaluateStay(days, "2026-10-13", "2026-10-15").reason, "closed-arrival");
});

test("booking availability uses the same listing ids as the site catalog", () => {
  const { listingIdBySlug } = require("./listing-id-owned");
  const bySlug = listingIdBySlug();
  assert.equal(LISTINGS.length, Object.keys(bySlug).length);
  for (const listing of LISTINGS) {
    assert.equal(listing.id, bySlug[listing.slug], listing.slug);
  }
});

test("availability endpoint reports only the homes open for the requested stay", async () => {
  resetBookingAvailabilityCache();
  const calendars = {
    "dockside-dreams": stay("2026-09-26", 2).map((entry) => ({ ...entry, isAvailable: 0, status: "reserved" })),
    "the-oasis": stay("2026-09-26", 2).map((entry) => ({ ...entry, isAvailable: 0, status: "reserved" })),
    "sarasota-luxe": stay("2026-09-26", 2, { minimumStay: 7 }),
    "river-house": stay("2026-09-26", 2, { minimumStay: 2 }),
    "bradenton-pool-home": stay("2026-09-26", 2).map((entry) => ({ ...entry, isAvailable: 0, status: "reserved" })),
    "blue-house": stay("2026-09-26", 2, { minimumStay: 4 }),
    "coastal-stay": stay("2026-09-26", 2).map(entry => ({ ...entry, isAvailable: 0, status: "reserved" })),
    "relaxing-oasis": stay("2026-09-26", 2, { minimumStay: 2 })
  };

  const response = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-09-26", depart: "2026-09-28" } },
    { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug] }
  );
  const body = JSON.parse(response.body);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(
    body.homes.filter((home) => home.bookable).map((home) => home.slug),
    ["river-house", "relaxing-oasis"]
  );
  assert.equal(body.homes.find((home) => home.slug === "sarasota-luxe").reason, "minimum-stay");
  assert.equal(JSON.stringify(body).includes("price"), false);
});

test("availability endpoint fails closed when a calendar cannot be read", async () => {
  resetBookingAvailabilityCache();
  const response = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-10-18", depart: "2026-10-22" } },
    { fetchCalendar: async () => { throw new Error("down"); } }
  );

  assert.equal(response.statusCode, 503);
  assert.equal(JSON.parse(response.body).ok, false);
});

test("a missing arrival or mid-stay day is incomplete, not booked", () => {
  assert.deepEqual(evaluateStay([], "2026-10-18", "2026-10-22"), {
    bookable: false,
    reason: "no-calendar",
    minimumStay: null
  });

  const days = stay("2026-10-18", 4);
  days.splice(2, 1);
  assert.equal(evaluateStay(days, "2026-10-18", "2026-10-22").reason, "no-calendar");

  // A reserved earlier day must not hide a later gap in a partial response.
  days[0] = day("2026-10-18", { isAvailable: 0, status: "reserved" });
  assert.equal(evaluateStay(days, "2026-10-18", "2026-10-22").reason, "no-calendar");

  const missingDeparture = stay("2026-10-18", 4).slice(0, -1);
  assert.equal(evaluateStay(missingDeparture, "2026-10-18", "2026-10-22").reason, "no-calendar");
});

test("availability endpoint fails open when a Hostaway calendar is empty or missing the stay", async () => {
  resetBookingAvailabilityCache();
  const empty = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-10-18", depart: "2026-10-22" } },
    { fetchCalendar: async () => [] }
  );
  assert.equal(empty.statusCode, 503);
  assert.equal(JSON.parse(empty.body).ok, false);

  resetBookingAvailabilityCache();
  const calendars = Object.fromEntries(LISTINGS.map((listing) => [listing.slug, stay("2026-09-26", 2)]));
  calendars["river-house"] = stay("2026-09-01", 2);
  const missingRange = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-09-26", depart: "2026-09-28" } },
    { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug] }
  );
  assert.equal(missingRange.statusCode, 503);
  assert.equal(JSON.parse(missingRange.body).error, "calendar-unavailable");
});

test("an empty Hostaway calendar is not cached as booked homes", async () => {
  resetBookingAvailabilityCache();
  const first = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-09-26", depart: "2026-09-28" } },
    { fetchCalendar: async () => [] }
  );
  assert.equal(first.statusCode, 503);

  const calendars = Object.fromEntries(LISTINGS.map((listing) => [listing.slug, stay("2026-09-26", 2)]));
  const second = await handleBookingAvailability(
    { httpMethod: "GET", queryStringParameters: { arrive: "2026-09-26", depart: "2026-09-28" } },
    { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug] }
  );
  assert.equal(second.statusCode, 200);
  assert.equal(JSON.parse(second.body).homes.every((home) => home.bookable), true);
});

test("catalog leaves homes visible when the calendar check is incomplete or fails", () => {
  const catalog = fs.readFileSync(path.join(__dirname, "..", "..", "src", "assets", "js", "catalog.js"), "utf8");
  assert.match(catalog, /count > 0 && !visualTestMode/);
  assert.match(catalog, /home\.reason === "no-calendar"/);
  assert.match(catalog, /showCapacityState\(visible/);
  const copy = fs.readFileSync(path.join(__dirname, "..", "..", "src", "assets", "js", "catalog-trip-text.js"), "utf8");
  assert.match(catalog, /text\.showCapacityState/);
  assert.match(copy, /Availability could not be checked\. Confirm it on each booking page/);
  assert.match(copy, /function emptyCopy\(trip, favorites\)/);
});

test("an unreadable calendar is not shown as open dates on a home's page", () => {
  const guest = fs.readFileSync(path.join(__dirname, "..", "..", "src", "assets", "js", "guest.js"), "utf8");
  assert.match(guest, /home\.reason==='no-calendar'\)throw/);
  assert.match(guest, /renderBooking\('failed'/);
});

test('an older concurrent calendar load cannot replace a newer cached snapshot', async () => {
  resetBookingAvailabilityCache();
  let release;
  const held = new Promise(resolve => { release = resolve; });
  const event = { queryStringParameters: { arrive: '2026-11-07', depart: '2026-11-09' } };
  const older = handleBookingAvailability(event, { now: new Date('2026-11-06T12:00:00Z'), fetchCalendar: async () => {
    await held; return stay('2026-11-07', 2);
  }});
  await handleBookingAvailability(event, { now: new Date('2026-11-06T12:00:01Z'), fetchCalendar: async () =>
    stay('2026-11-07', 2, { isAvailable: 0, status: 'reserved' }) });
  release(); await older;
  const cached = await handleBookingAvailability(event, { now: new Date('2026-11-06T12:00:02Z'), fetchCalendar: async () => {
    throw new Error('must use the newer cache');
  }});
  assert.equal(JSON.parse(cached.body).homes[0].bookable, false);
});

test("one home's calendar lists each night with the same rules as the stay check", async () => {
  resetBookingAvailabilityCache();
  const days = stay("2026-10-18", 5, { minimumStay: 3 });
  days[2] = day("2026-10-20", { isAvailable: 0, status: "reserved", minimumStay: 3 });
  days[3] = day("2026-10-21", { closedOnArrival: "1", minimumStay: 3 });
  days[4] = day("2026-10-22", { closedOnDeparture: true, minimumStay: 3 });
  const calendars = Object.fromEntries(LISTINGS.map((listing) => [listing.slug, stay("2026-10-18", 5)]));
  calendars["dockside-dreams"] = days;
  const response = await handleBookingAvailability(
    { queryStringParameters: { home: "dockside-dreams" } },
    { fetchCalendar: async (id) => calendars[LISTINGS.find((listing) => listing.id === id).slug], now: new Date("2026-10-18T14:00:00Z") }
  );
  assert.equal(response.statusCode, 200);
  const body = JSON.parse(response.body);
  assert.equal(body.home, "dockside-dreams");
  assert.equal(body.maxNights, 60);
  assert.deepEqual(body.days.slice(1, 5), [
    { date: "2026-10-19", open: true, checkIn: true, checkOut: true, minimumStay: 3 },
    { date: "2026-10-20", open: false, checkIn: true, checkOut: true, minimumStay: 3 },
    { date: "2026-10-21", open: true, checkIn: false, checkOut: true, minimumStay: 3 },
    { date: "2026-10-22", open: true, checkIn: true, checkOut: false, minimumStay: 3 }
  ]);
  assert.equal(JSON.stringify(body).includes("price"), false, "the calendar sends availability only");
});

test("one home's calendar refuses unknown homes and fails closed when Hostaway is down", async () => {
  resetBookingAvailabilityCache();
  const unknown = await handleBookingAvailability({ queryStringParameters: { home: "not-a-home" } }, { fetchCalendar: async () => [] });
  assert.equal(unknown.statusCode, 400);
  resetBookingAvailabilityCache();
  const down = await handleBookingAvailability(
    { queryStringParameters: { home: "the-oasis" } },
    { fetchCalendar: async () => { throw new Error("down"); } }
  );
  assert.equal(down.statusCode, 503);
  assert.equal(JSON.parse(down.body).ok, false);
});
