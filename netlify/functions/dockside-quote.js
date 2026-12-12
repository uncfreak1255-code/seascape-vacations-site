const { validateRange } = require("../../scripts/booking/stay-availability");

const listing = "/v1/listings/206016";
const eastern = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"
});

function reply(statusCode, data = {}) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(data) };
}

async function quote(event, request) {
  if (event.httpMethod !== "GET") return reply(405);
  const params = event.queryStringParameters || {};
  const { arrive, depart, guests } = params;
  if (Object.keys(params).length !== 3 || !validateRange(arrive, depart).ok ||
      arrive < eastern.format(new Date()) || !/^([1-9]|1[0-2])$/.test(guests)) return reply(400);
  try {
    const { bookingEngineMarkup: markup } = await request(listing);
    if (!Number.isFinite(markup) || markup <= 0) return reply(503);
    const { totalPrice: total } = await request(listing + "/calendar/priceDetails", {
      startingDate: arrive, endingDate: depart, numberOfGuests: Number(guests), version: 2, markup
    });
    if (!Number.isFinite(total) || total <= 0) return reply(503);
    return reply(200, { total });
  } catch {
    return reply(503);
  }
}

let busy = false;
let nextRequest = 0;
exports.handler = async (event) => {
  // Bound demand per warm instance. Checkout never depends on a quote.
  const token = process.env.HOSTAWAY_ACCESS_TOKEN;
  if (!token || busy || Date.now() < nextRequest) return reply(503);
  busy = true;
  const signal = AbortSignal.timeout(5000);
  try {
    return await quote(event, async (path, body) => {
      nextRequest = Date.now() + 500;
      const response = await fetch("https://api.hostaway.com" + path, {
        method: body ? "POST" : "GET", redirect: "error", signal,
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!response.ok) throw Error("Quote unavailable");
      return (await response.json()).result;
    });
  } finally {
    busy = false;
  }
};
exports.quote = quote;
