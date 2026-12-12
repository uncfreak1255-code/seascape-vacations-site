import { getStore } from "@netlify/blobs";
import quotes from "../../scripts/booking/dockside-quote.js";

export const config = {
  path: "/api/dockside-quote",
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ["ip", "domain"] }
};

export default async function docksideQuote(request) {
  const url = new URL(request.url);
  if (url.pathname !== config.path) return new Response(null, { status: 404 });
  let store;
  try {
    store = getStore({ name: "dockside-quote-budget", consistency: "strong" });
  } catch {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const result = await quotes.handler({
    httpMethod: request.method,
    queryStringParameters: Object.fromEntries(url.searchParams)
  }, store);
  return new Response(result.body, { status: result.statusCode, headers: result.headers });
}
