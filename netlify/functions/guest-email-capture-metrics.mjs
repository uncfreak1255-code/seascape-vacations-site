import * as blobs from "@netlify/blobs";
import reader from "../lib/signup-metrics.js";

// Netlify's native Functions API supplies the uncached Blobs endpoint.
export default async function signupMetrics(request, context) {
  const result = await reader.handleGuestEmailCaptureMetricsRequest({
    httpMethod: request.method,
    headers: { authorization: request.headers.get("authorization") },
    queryStringParameters: { token: new URL(request.url).searchParams.get("token") }
  }, context, undefined, blobs);
  return new Response(result.body, {
    status: result.statusCode,
    headers: { ...result.headers, "Cache-Control": "no-store" }
  });
}
