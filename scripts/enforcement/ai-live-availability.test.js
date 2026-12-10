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
