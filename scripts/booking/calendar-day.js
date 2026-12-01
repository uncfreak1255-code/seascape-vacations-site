const DAY_MS = 86400000;
const BUSINESS_TIME_ZONE = "America/New_York";

function dateFromStamp(stamp) {
  return new Date(`${stamp}T00:00:00Z`);
}

function isDateStamp(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = dateFromStamp(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function addDays(stamp, days) {
  return new Date(dateFromStamp(stamp).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

function nightCount(arrive, depart) {
  return Math.round((dateFromStamp(depart) - dateFromStamp(arrive)) / DAY_MS);
}

function calendarFlagIsSet(value) {
  return value === 1 || value === true || value === "1" || (typeof value === "string" && value.toLowerCase() === "true");
}

function businessDateStamp(value = Date.now(), timeZone = BUSINESS_TIME_ZONE) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

module.exports = { BUSINESS_TIME_ZONE, addDays, businessDateStamp, calendarFlagIsSet, dateFromStamp, isDateStamp, nightCount };
