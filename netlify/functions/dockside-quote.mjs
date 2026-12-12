import quotes from "../../scripts/booking/dockside-quote.js";

export const config = {
  path: "/api/dockside-quote",
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ["ip", "domain"] }
};

export default async function docksideQuote(request) {
  const url = new URL(request.url);
  if (url.pathname !== config.path) return new Response(null, { status: 404 });
  const result = await quotes.handler({
    httpMethod: request.method,
    queryStringParameters: Object.fromEntries(url.searchParams)
  });
  return new Response(result.body, { status: result.statusCode, headers: result.headers });
}
