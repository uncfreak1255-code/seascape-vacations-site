const CHECKOUT_POOL_HEAT_TARGETS = [
  { path: "/stays/heated-pool-vacation-rentals-bradenton/", status: 200 },
  { path: "/stays/vacation-rentals-near-img-academy/", status: 200 }
];

const CHECKOUT_RATE = "$40 per selected night, with no per-stay cap";
const MANUAL_RATE = "If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.";
const MANUAL_NIGHTS = "For heat arranged separately, a request before arrival covers the whole stay; a request after arrival covers all remaining nights.";
const STALE_CHECKOUT_COPY = [
  "not a checkout toggle", "cannot turn it on in the booking form",
  "You cannot pick individual nights.", "Whole-stay add-on"
];

function textOnly(html) {
  return String(html)
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function validateCheckoutPoolHeat(route, html, requireIncludes, requireExcludes) {
  if (!CHECKOUT_POOL_HEAT_TARGETS.some((target) => target.path === route)) return;
  const visible = textOnly(html);
  requireIncludes(route, visible, [
    "optional pool heat at checkout on our booking site", CHECKOUT_RATE,
    "Choose the number of nights at checkout", MANUAL_RATE, MANUAL_NIGHTS,
    "For these separate arrangements, individual nights cannot be selected.",
    "Approved long-stay flat rates still apply",
    "inclusions already confirmed in your reservation messages are honored",
    "There is no charge for pool heat at The Coastal.",
    "At Relaxing Oasis, pool heat comes with every stay at no extra charge."
  ]);
  requireExcludes(route, html, STALE_CHECKOUT_COPY);
  for (const sentence of visible.split(/[.!?]/).filter((part) => /capped at \$280\b/i.test(part))) {
    requireIncludes(`${route} manual cap qualification`, sentence, ["arrange pool heat separately"]);
  }

  if (route === CHECKOUT_POOL_HEAT_TARGETS[1].path) {
    requireIncludes(route, visible, ["The spa and the pool cannot warm at the same time.", "Pets are not permitted."]);
    return;
  }

  const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]));
  const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
  for (const question of ["How much does pool heat cost?", "Can I heat the pool for only some of the nights?"]) {
    const answer = faq?.mainEntity?.find((item) => item.name === question)?.acceptedAnswer?.text;
    if (typeof answer !== "string") throw new Error(`${route} is missing pool-heat FAQ schema: ${question}`);
    requireIncludes(`${route} FAQ schema: ${question}`, answer, [CHECKOUT_RATE, MANUAL_RATE, MANUAL_NIGHTS]);
    requireIncludes(`${route} visible FAQ parity`, visible, [textOnly(answer)]);
  }
}

module.exports = { CHECKOUT_POOL_HEAT_TARGETS, validateCheckoutPoolHeat };
