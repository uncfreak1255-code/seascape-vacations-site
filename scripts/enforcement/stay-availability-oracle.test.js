// Compares the site's stay verdict with an independent, deliberately plain
// reading of Hostaway calendar rows, across every arrival/departure pair in a
// mixed calendar. A mismatch means the site would show a home as open or
// booked when the calendar says otherwise. Read-only: no network, no Hostaway.
const test = require("node:test");
const assert = require("node:assert/strict");
const { addDays, evaluateStay } = require("../booking/stay-availability");

const START = "2027-03-01";
const DAYS = 40;

// Deterministic mixed calendar: booked blocks, a closed-arrival day,
// a closed-departure day, and a minimum stay that changes by date.
function buildCalendar() {
  const rows = [];
  for (let i = 0; i <= DAYS; i += 1) {
    const date = addDays(START, i);
    const booked = (i >= 5 && i < 9) || (i >= 20 && i < 22);
    rows.push({
      date,
      isAvailable: booked ? 0 : 1,
      status: booked ? "reserved" : "available",
      minimumStay: i >= 12 && i < 18 ? 4 : 2,
      closedOnArrival: i === 11 ? 1 : 0,
      closedOnDeparture: i === 30 ? 1 : 0
    });
  }
  return rows;
}

// Oracle: plain loop over the nights, written without reusing site helpers.
function oracle(rows, arrive, depart) {
  const byDate = {};
  rows.forEach((row) => { byDate[row.date] = row; });
  const nights = [];
  for (let d = arrive; d < depart; d = addDays(d, 1)) nights.push(d);
  if (nights.some((d) => !byDate[d]) || !byDate[depart]) return "no-calendar";
  if (nights.some((d) => byDate[d].isAvailable !== 1 || byDate[d].status !== "available")) return "booked";
  if (byDate[arrive].closedOnArrival === 1) return "closed-arrival";
  if (byDate[arrive].minimumStay > nights.length) return "minimum-stay";
  if (byDate[depart].closedOnDeparture === 1) return "closed-departure";
  return "open";
}

test("site verdict matches an independent reading for every date pair", () => {
  const rows = buildCalendar();
  let checked = 0;
  const mismatches = [];
  for (let a = 0; a <= DAYS; a += 1) {
    for (let b = a + 1; b <= a + 14 && b <= DAYS + 3; b += 1) {
      const arrive = addDays(START, a);
      const depart = addDays(START, b);
      const result = evaluateStay(rows, arrive, depart);
      // Compare open vs not open. When several rules block one stay, which
      // reason the site names first is wording only, not availability.
      const got = result.bookable ? "open" : "blocked";
      const wantReason = oracle(rows, arrive, depart);
      const want = wantReason === "open" ? "open" : "blocked";
      if (wantReason === "no-calendar") assert.equal(result.reason, "no-calendar");
      checked += 1;
      if (got !== want) mismatches.push(`${arrive}->${depart}: site=${got} oracle=${wantReason}`);
    }
  }
  assert.ok(checked > 400, `checked only ${checked} pairs`);
  assert.deepEqual(mismatches, []);
});

test("a stay that overlaps a booked night is never reported open", () => {
  const rows = buildCalendar();
  for (let a = 0; a < DAYS; a += 1) {
    for (let b = a + 1; b <= a + 10 && b <= DAYS; b += 1) {
      const overlapsBooked = Array.from({ length: b - a }, (_, k) => a + k)
        .some((i) => (i >= 5 && i < 9) || (i >= 20 && i < 22));
      if (!overlapsBooked) continue;
      const result = evaluateStay(rows, addDays(START, a), addDays(START, b));
      assert.equal(result.bookable, false, `${addDays(START, a)}->${addDays(START, b)} reported open over a booked night`);
    }
  }
});
