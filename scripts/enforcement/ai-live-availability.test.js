const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const llms = fs.readFileSync(path.join(projectRoot, "src", "llms.txt"), "utf8");
const aiWellKnown = fs.readFileSync(path.join(projectRoot, "src", ".well-known", "ai.txt.njk"), "utf8");

test("AI discovery surfaces advertise the live availability check without prices", () => {
  const payload=JSON.parse(fs.readFileSync(path.join(projectRoot,"_site/ai-discovery.json"),"utf8"));
  const endpoint="https://seascape-vacations.com/.netlify/functions/booking-availability";
  const live=payload.live_availability;
  assert.ok(live,"ai-discovery.json needs a live_availability block");
  assert.equal(live.endpoint,endpoint);
  assert.equal(live.method,"GET");
  assert.equal(live.date_range_query,endpoint+"?arrive=YYYY-MM-DD&depart=YYYY-MM-DD");
  assert.equal(live.home_calendar_query,endpoint+"?home=<slug>");
  const { LISTINGS, MAX_NIGHTS }=require("../booking/stay-availability");
  assert.equal(live.maximum_nights,MAX_NIGHTS);
  assert.deepEqual([...live.home_slugs].sort(),LISTINGS.map(l=>l.slug).sort());
  assert.deepEqual([...live.home_slugs].sort(),payload.properties.map(p=>p.slug).sort());
  assert.match(live.returns,/bookable/);
  assert.match(live.prices,/does not return prices/i);
  assert.match(payload.booking_data_boundary.availability,/live_availability/);
  assert.doesNotMatch(payload.booking_data_boundary.availability,/Not provided by this static document/);
  assert.equal(llms.includes(endpoint+"?arrive=YYYY-MM-DD&depart=YYYY-MM-DD"),true,"llms.txt names the date-range check");
  assert.equal(aiWellKnown.includes("{{ site.url }}/.netlify/functions/booking-availability?arrive=YYYY-MM-DD&depart=YYYY-MM-DD"),true,"ai.txt names the date-range check");
  assert.equal(payload.machine_readable_surfaces.includes(endpoint),true);
});

test("documented reasons and errors match the function, and its responses carry no price", async () => {
  const payload=JSON.parse(fs.readFileSync(path.join(projectRoot,"_site/ai-discovery.json"),"utf8"));
  const live=payload.live_availability;
  const stay=fs.readFileSync(path.join(projectRoot,"scripts","booking","stay-availability.js"),"utf8");
  const fn=fs.readFileSync(path.join(projectRoot,"netlify","functions","booking-availability.js"),"utf8");
  for (const reason of ["booked","minimum-stay","maximum-stay","closed-arrival","closed-departure"]) {
    assert.match(stay,new RegExp(`reason: "${reason}"`),reason);
    assert.match(live.returns,new RegExp(reason),reason);
  }
  for (const error of ["invalid-dates","range-too-long","unknown-home","calendar-unavailable"]) {
    assert.ok(stay.includes(`"${error}"`)||fn.includes(`"${error}"`),error);
    assert.match(live.errors,new RegExp(error),error);
  }
  assert.match(fn,/const CACHE_MS = 3 \* 60 \* 1000;/);
  assert.match(live.freshness,/3 minutes/);

  const { handleBookingAvailability, resetBookingAvailabilityCache }=require("../../netlify/functions/booking-availability");
  const { LISTINGS }=require("../booking/stay-availability");
  const days=["2027-03-01","2027-03-02","2027-03-03","2027-03-04"].map(date=>({date,isAvailable:1,status:"available",minimumStay:2,price:999,dailyPrice:999}));
  const fetchCalendar=async()=>days;
  const now=new Date("2027-02-01T12:00:00Z");
  for (const query of [{arrive:"2027-03-01",depart:"2027-03-03"},{home:LISTINGS[0].slug}]) {
    resetBookingAvailabilityCache();
    const res=await handleBookingAvailability({httpMethod:"GET",queryStringParameters:query},{fetchCalendar,now});
    assert.equal(res.statusCode,200);
    assert.doesNotMatch(res.body,/price|999/i,"live availability must not leak prices");
  }
});
