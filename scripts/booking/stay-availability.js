const LISTINGS = Object.freeze([
  { slug: "dockside-dreams", id: "206016" },
  { slug: "the-oasis", id: "189511" },
  { slug: "sarasota-luxe", id: "135881" },
  { slug: "river-house", id: "135880" },
  { slug: "bradenton-pool-home", id: "487798" },
  { slug: "blue-house", id: "589288" },
  { slug: "coastal-stay", id: "599394" },
  { slug: "relaxing-oasis", id: "607228" }
]);

const DATE_STAMP = /^\d{4}-\d{2}-\d{2}$/;
const MAX_NIGHTS = 60;

function parseStamp(value) {
  if (!DATE_STAMP.test(value || "")) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

function addDays(stamp, days) {
  return new Date(Date.parse(`${stamp}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
}

function nightCount(arrive, depart) {
  return Math.round((Date.parse(`${depart}T00:00:00Z`) - Date.parse(`${arrive}T00:00:00Z`)) / 86400000);
}

function isOpenDay(day) {
  if (!day) return false;
  const available = isClosed(day.isAvailable);
  if (!available) return false;
  return !day.status || day.status === "available";
}

function isClosed(value) {
  return value === 1 || value === true || value === "1" || (typeof value === "string" && value.toLowerCase() === "true");
}

function normalizeMaximumStay(value) {
  if (typeof value === "string" && !/^\d+$/.test(value)) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const nights = Number(value);
  return Number.isSafeInteger(nights) && nights > 0 ? nights : null;
}

function stayLimits(day) {
  const minimumStay = Number(day.minimumStay) || null;
  const maximumStay = normalizeMaximumStay(day.maximumStay);
  return maximumStay ? { minimumStay, maximumStay } : { minimumStay };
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

  const limits = stayLimits(arrival);
  if (!isOpenDay(arrival)) return { bookable: false, reason: "booked", ...limits };
  if (isClosed(arrival.closedOnArrival)) return { bookable: false, reason: "closed-arrival", ...limits };

  for (let offset = 0; offset < nights; offset += 1) {
    const night = byDate.get(addDays(arrive, offset));
    if (!isOpenDay(night)) {
      return { bookable: false, reason: "booked", ...limits };
    }
  }

  if (limits.minimumStay > nights) {
    return { bookable: false, reason: "minimum-stay", ...limits };
  }

  const departure = byDate.get(depart);
  if (isClosed(departure.closedOnDeparture)) {
    return { bookable: false, reason: "closed-departure", ...limits };
  }

  if (limits.maximumStay && nights > limits.maximumStay) {
    return { bookable: false, reason: "maximum-stay", ...limits };
  }

  return { bookable: true, reason: null, ...limits };
}

// One home's nights for the dates calendar, with the same rules evaluateStay uses. The calendar
// only greys out days; the stay check and the booking page still decide.
function homeCalendar(days) {
  return (Array.isArray(days) ? days : [])
    .filter((day) => day && parseStamp(day.date))
    .map((day) => ({
      date: day.date,
      open: isOpenDay(day),
      checkIn: !isClosed(day.closedOnArrival),
      checkOut: !isClosed(day.closedOnDeparture),
      ...stayLimits(day)
    }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function validateRange(arrive, depart) {
  if (!parseStamp(arrive) || !parseStamp(depart) || depart <= arrive) {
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
      minimumStay: result.minimumStay,
      ...(result.maximumStay ? { maximumStay: result.maximumStay } : {})
    };
  });
}

module.exports = {
  LISTINGS,
  MAX_NIGHTS,
  addDays,
  evaluateStay,
  homeCalendar,
  nightCount,
  normalizeMaximumStay,
  summarizeStay,
  validateRange
};
