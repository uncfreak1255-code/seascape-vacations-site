const { validateRange } = require("./stay-availability");
const { listingIdBySlug } = require("../enforcement/listing-id-owned");
const properties = require("../../src/_data/properties-fallback.json");
const homesBySlug = new Map(properties.map(home => [home.slug, home]));
const listingIds = listingIdBySlug(properties);
const eastern = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"
});

function reply(statusCode, data = {}) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(data) };
}

// Keep a total-only quote when the itemization cannot explain every cent.
function stayPrice(total, components) {
  const fallback = { total };
  if (!Array.isArray(components)) return fallback;
  const cents = Math.round(total * 100);
  let sum = 0, tax = 0, hasRent = false;
  for (const row of components) {
    if (row?.isIncludedInTotalPrice === 0) continue;
    const rent = row?.type === "accommodation" || row?.type === "price";
    if (row?.isIncludedInTotalPrice !== 1 || row.isDeleted === 1 ||
        !Number.isFinite(row.total) || (!rent && !["fee", "discount", "tax"].includes(row.type))) return fallback;
    const amount = Math.round(row.total * 100);
    sum += amount;
    if (rent && amount > 0) hasRent = true;
    if (row.type === "tax") tax += amount;
  }
  if (!hasRent || sum !== cents || tax <= 0 || tax >= cents) return fallback;
  return { total, beforeTax: (cents - tax) / 100 };
}

async function quote(event, request) {
  if (event.httpMethod !== "GET") return reply(405);
  const params = event.queryStringParameters || {};
  const { arrive, depart, guests } = params;
  const homeSlug = params.home || "dockside-dreams";
  const home = homesBySlug.get(homeSlug);
  const maxGuests = Math.min(home?.guests || 0, home?.guestFacts?.confirmGuestsAbove || home?.guests || 0);
  const expectedKeys = params.home ? ["arrive", "depart", "guests", "home"] : ["arrive", "depart", "guests"];
  if (Object.keys(params).length !== expectedKeys.length ||
      Object.keys(params).some(key => !expectedKeys.includes(key)) || !home ||
      !/^\d+$/.test(String(listingIds[homeSlug] || "")) || !validateRange(arrive, depart).ok ||
      arrive < eastern.format(new Date()) || !/^[1-9]\d*$/.test(guests) || Number(guests) > maxGuests) return reply(400);
  const listing = `/v1/listings/${listingIds[homeSlug]}`;
  try {
    const { bookingEngineMarkup: markup } = await request(listing);
    if (!Number.isFinite(markup) || markup <= 0) return reply(503);
    const { totalPrice: total, components } = await request(listing + "/calendar/priceDetails", {
      startingDate: arrive, endingDate: depart, numberOfGuests: Number(guests), version: 2, markup
    });
    if (!Number.isFinite(total) || total <= 0) return reply(503);
    return reply(200, stayPrice(total, components));
  } catch {
    return reply(503);
  }
}

// One site-wide record, never keyed by guest or trip. Allow at most 20 starts in
// 15s, including 5s of headroom for a calculation after the listing lookup.
async function changeBudget(store, now, pauseUntil = 0) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await store.getWithMetadata("traffic", {type:"json"});
    if (current && !current.etag) return false;
    const data = current ? current.data : {starts:[], paused:0};
    if (!Array.isArray(data.starts) || !data.starts.every(Number.isFinite) ||
        !Number.isFinite(data.paused)) return false;
    const recent = data.starts.filter(t => now - t < 15000);
    if (!pauseUntil) {
      if (data.paused > now || recent.length >= 20) return false;
      recent.push(now);
    }
    const condition = current ? {onlyIfMatch:current.etag} : {onlyIfNew:true};
    const result = await store.setJSON("traffic", {
      starts:recent, paused:Math.max(data.paused, pauseUntil)
    }, condition);
    if (result.modified) return true;
  }
  return false;
}
exports.changeBudget = changeBudget;

const cachedMarkup = new Map();
let running = Promise.resolve();
let outstanding = 0;
let starts = [];
let nextRequest = 0;
exports.handler = async (event, store) => {
  // Bound demand per warm instance. Checkout never depends on a quote.
  const token = process.env.HOSTAWAY_ACCESS_TOKEN;
  const now = Date.now();
  starts = starts.filter(t => now - t < 10000);
  if (!token || outstanding >= 2 || now < nextRequest || starts.length >= 12) return reply(503);
  outstanding++;
  starts.push(now);
  const signal = AbortSignal.timeout(5000);
  // Queue one immediate trip edit behind the first calculation without duplicating the listing read.
  const previous = running;
  let release;
  running = new Promise(resolve => { release = resolve; });
  try {
    await previous;
    if (signal.aborted || Date.now() < nextRequest) return reply(503);
    return await quote(event, async (path, body) => {
      if (!body && !await changeBudget(store, Date.now())) throw Error("Quote budget unavailable");
      signal.throwIfAborted();
      if (!body && cachedMarkup.get(path)?.expires > Date.now()) {
        return { bookingEngineMarkup: cachedMarkup.get(path).value };
      }
      const response = await fetch("https://api.hostaway.com" + path, {
        method: body ? "POST" : "GET", redirect: "error", signal,
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (response.status === 429) {
        const retry = response.headers.get("retry-after");
        const until = /^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry);
        nextRequest = Math.max(Date.now() + 10000, Number.isFinite(until) ? until : 0);
        await changeBudget(store, Date.now(), nextRequest);
      }
      if (!response.ok) throw Error("Quote unavailable");
      const { result } = await response.json();
      const value = result?.bookingEngineMarkup;
      if (!body && Number.isFinite(value) && value > 0) {
        cachedMarkup.set(path, { value, expires: Date.now() + 60000 });
      }
      return result;
    });
  } finally {
    outstanding--;
    release();
  }
};
exports.quote = quote;
