"use strict";

const { addDays, evaluateStay } = require("../booking/stay-availability");

class PricingError extends Error {}

function check(condition, reason) {
  if (!condition) throw new PricingError(reason);
}

// Prefer a week to exercise discounts. Don't assume that all homes have the same open dates.
function selectStay(days, today, maxNights) {
  const calendar = days.map(day => ({
    date: day.date, isAvailable: day.open === true, minimumStay: day.minimumStay, maximumStay: day.maximumStay,
    closedOnArrival: day.checkIn !== true, closedOnDeparture: day.checkOut !== true
  }));
  const lengths = Array.from({length: Math.min(maxNights, 60)}, (_, i) => i + 1);
  lengths.sort((a, b) => Math.abs(a - 7) - Math.abs(b - 7));
  for (const nights of lengths) {
    for (const day of days) {
      if (!day.open || !day.checkIn || day.date <= today || day.minimumStay > nights) continue;
      const depart = addDays(day.date, nights);
      if (evaluateStay(calendar, day.date, depart).bookable) return {arrive: day.date, depart, nights};
    }
  }
  throw new PricingError("no verifiable available stay");
}

const usd = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
const money = cents => usd.format(cents / 100);
const date = stamp => new Date(stamp + "T00:00:00Z").toLocaleDateString("en-US", {
  timeZone:"UTC", month:"short", day:"numeric", year:"numeric"
});

function cents(text) {
  check(/^-?\$(?:\d+|\d{1,3}(?:,\d{3})+)\.\d{2}$/.test(text), "invalid checkout amount");
  return Number(text.replace(/[$,.]/g, ""));
}

// Read only the itemized section. Optional extras above it and instalments below it are not charges.
function checkoutPrice(text, {arrive, depart, nights}) {
  const lines = text.split("\n").map(line => line.trim().replace(/\s+/g, " ")).filter(Boolean);
  const trip = lines.indexOf("Trip details");
  const start = lines.indexOf("Price details", trip + 1);
  const end = lines.indexOf("Total", start + 1);
  const selection = lines.slice(trip + 1, start);
  check(trip >= 0 && start > trip && end > start, "missing checkout breakdown");
  check(selection.includes(date(arrive) + " - " + date(depart)) && selection.includes("4 guests"),
    "checkout dates or guest count changed");
  const rent = lines[start + 1]?.match(/^\$[\d,.]+ [x×] (\d+) nights?$/i);
  check(Number(rent?.[1]) === nights, "checkout night count changed");
  // Nightly averages are rounded. Use the actual stay line, never nightly price times nights.
  let before = cents(lines[start + 2]);
  let taxes = 0;
  const seen = new Set();
  for (let i = start + 3; i < end; i += 2) {
    const label = lines[i].toLowerCase();
    check(!seen.has(label), "duplicate checkout charge");
    seen.add(label);
    const amount = cents(lines[i + 1]);
    if (["lodging tax", "sales tax"].includes(label)) taxes += amount;
    else if ((label.endsWith(" discount") && amount <= 0) || (label.endsWith(" fee") && amount >= 0)) before += amount;
    else throw new PricingError("unrecognized checkout charge");
  }
  const total = cents(lines[end + 1]);
  check(seen.has("cleaning fee") && taxes > 0 && before > 0 && before + taxes === total,
    "checkout lines do not reconcile");
  return {before, total};
}

function comparePrice({before, total}, {heading, phone, note}) {
  const expected = money(before) + " before taxes";
  for (const [where, text] of [["desktop", heading], ["phone", phone]]) {
    const displayed = text.replace(/\s+/g, " ").match(/\$[\d,.]+ before taxes/)?.[0];
    check(displayed === expected, where + " expected " + expected + ", observed " + (displayed || "no subtotal"));
  }
  // The total moved from the note into the heading, at the size of the first price.
  const shown = (heading + " " + note).replace(/\s+/g, " ").match(/(\$[\d,.]+) (?:Total )?with taxes/)?.[1];
  check(shown === money(total), "expected " + money(total) + " with taxes, observed " + (shown || "no total"));
}

module.exports = { selectStay, checkoutPrice, comparePrice, money, check, PricingError };
