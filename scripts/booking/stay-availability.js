const { addDays, calendarFlagIsSet, isDateStamp, nightCount } = require("./calendar-day");
const { catalogListings } = require("./listing-catalog");
const LISTINGS = Object.freeze(catalogListings(require("../../src/_data/properties-fallback.json")));

const MAX_NIGHTS = 60;

function isOpenDay(day) {
  if (!day) return false;
  const available = calendarFlagIsSet(day.isAvailable);
  if (!available) return false;
  return !day.status || day.status === "available";
}

function evaluateStay(days, arrive, depart) {
  const nights = nightCount(arrive, depart);
  if (!Number.isFinite(nights) || nights < 1) {
    return { bookable: false, reason: "invalid-dates", minimumStay: null };
  }

  const byDate = new Map((Array.isArray(days) ? days : []).map((day) => [day.date, day]));
  // Check coverage before interpreting a blocked night. A partial response is
  // not evidence that the whole stay is booked.
  for (let offset = 0; offset < nights; offset += 1) {
    if (!byDate.has(addDays(arrive, offset))) {
      return { bookable: false, reason: "no-calendar", minimumStay: null };
    }
  }
  if (!byDate.has(depart)) {
    return { bookable: false, reason: "no-calendar", minimumStay: null };
  }
  const arrival = byDate.get(arrive);

  const minimumStay = Number(arrival.minimumStay) || null;
  if (!isOpenDay(arrival)) return { bookable: false, reason: "booked", minimumStay };
  if (calendarFlagIsSet(arrival.closedOnArrival)) return { bookable: false, reason: "closed-arrival", minimumStay };

  for (let offset = 0; offset < nights; offset += 1) {
    const night = byDate.get(addDays(arrive, offset));
    if (!isOpenDay(night)) {
      return { bookable: false, reason: "booked", minimumStay };
    }
  }

  if (minimumStay && minimumStay > nights) {
    return { bookable: false, reason: "minimum-stay", minimumStay };
  }

  const departure = byDate.get(depart);
  if (calendarFlagIsSet(departure.closedOnDeparture)) {
    return { bookable: false, reason: "closed-departure", minimumStay };
  }

  return { bookable: true, reason: null, minimumStay };
}

function validateRange(arrive, depart) {
  if (!isDateStamp(arrive) || !isDateStamp(depart) || depart <= arrive) {
    return { ok: false, error: "invalid-dates" };
  }

  const nights = nightCount(arrive, depart);
  if (nights > MAX_NIGHTS) return { ok: false, error: "range-too-long" };
  return { ok: true, nights };
}

function summarizeStay(calendarsBySlug, arrive, depart) {
  return LISTINGS.map((listing) => {
    const result = evaluateStay(calendarsBySlug[listing.slug] || [], arrive, depart);
    return {
      slug: listing.slug,
      bookable: result.bookable,
      reason: result.reason,
      minimumStay: result.minimumStay
    };
  });
}

module.exports = {
  LISTINGS,
  MAX_NIGHTS,
  addDays,
  evaluateStay,
  nightCount,
  summarizeStay,
  validateRange
};
