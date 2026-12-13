const { paidHomes } = require("../../src/_data/poolHeatPolicy.json");

const CHECKOUT_POOL_HEAT_TARGETS = [
  { path: "/stays/heated-pool-vacation-rentals-bradenton/", status: 200 },
  { path: "/stays/vacation-rentals-near-img-academy/", status: 200 }
];
const PAID_PROPERTY_ROUTES = Object.keys(paidHomes).map((slug) => `/properties/${slug}/`);

const CHECKOUT_OPTION = "If pool heat appears at checkout on our booking site, it is optional.";
const CHECKOUT_PRICE_CUE = "Check the price shown before you pay.";
const MANUAL_RATE = "If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.";
const MANUAL_NIGHTS = "For heat arranged separately, a request before arrival covers the whole stay; a request after arrival covers all remaining nights.";
const STALE_CHECKOUT_COPY = [
  "not a checkout toggle", "cannot turn it on in the booking form",
  "you cannot pick individual nights.", "whole-stay add-on",
  "per selected night", "choose the number of nights", "choose how many nights", "no per-stay cap"
];

function textOnly(html) {
  return String(html)
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function validatePaidPropertyPoolHeat(route, html, requireIncludes, requireExcludes) {
  const rules = html.match(/<ul\b[^>]*class=["'][^"']*\bg-know-rules\b[^"']*["'][^>]*>([\s\S]*?)<\/ul>/i)?.[1];
  const cost = html.match(/<p\b[^>]*class=["'][^"']*\bg-know-cost\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i)?.[1];
  if (!rules || !cost) throw new Error(`${route} is missing property rules or booking cost copy`);
  const policy = textOnly(rules);
  requireIncludes(`${route} house rules`, policy, [
    CHECKOUT_OPTION, CHECKOUT_PRICE_CUE, MANUAL_RATE, MANUAL_NIGHTS,
    "For these separate arrangements, individual nights cannot be selected.",
    "Approved long-stay flat rates still apply",
    "inclusions already confirmed in your reservation messages are honored",
    "For heat arranged separately, contact us to confirm the nights, total charge, payment instructions and heating start time.",
    "For late-day requests or mid-stay requests on an approved long-stay rate, we confirm the billable nights and price individually before payment.",
    "A request alone does not turn on the heat.", "Water temperature depends on the weather."
  ]);
  requireIncludes(`${route} booking cost copy`, textOnly(cost), [
    CHECKOUT_OPTION,
    "For heat arranged separately and other optional extras, confirm the terms with us before you book."
  ]);
  requireExcludes(route, html, [
    "Optional extras, such as pool heat, need confirmation",
    "Pool heat is optional at $40 per night, capped at $280 per stay.",
    "There is no charge for pool heat at The Coastal.",
    "Pool heat is included with every stay at Relaxing Oasis"
  ]);
  for (const sentence of textOnly(html).split(/[.!?]/)) {
    if (/capped at \$280\b/i.test(sentence)) {
      requireIncludes(`${route} manual cap qualification`, sentence, ["arrange pool heat separately"]);
    }
    if (/individual nights cannot be selected/i.test(sentence)) {
      requireIncludes(`${route} manual night qualification`, sentence, ["separate arrangements"]);
    }
  }
  const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]));
  const answer = schemas.find((schema) => schema["@type"] === "FAQPage")?.mainEntity
    ?.find((item) => item.name === "Is pool heating included?")?.acceptedAnswer?.text;
  if (typeof answer !== "string") throw new Error(`${route} is missing pool-heat FAQ schema`);
  requireIncludes(`${route} FAQ schema`, answer, [CHECKOUT_OPTION, CHECKOUT_PRICE_CUE, MANUAL_RATE, MANUAL_NIGHTS]);
  requireIncludes(`${route} visible FAQ parity`, policy, [textOnly(answer)]);
}

function validateCheckoutPoolHeat(route, html, requireIncludes, requireExcludes) {
  const paidProperty = PAID_PROPERTY_ROUTES.includes(route);
  if (!paidProperty && !CHECKOUT_POOL_HEAT_TARGETS.some((target) => target.path === route)) return;
  requireExcludes(route, html.toLowerCase(), STALE_CHECKOUT_COPY);
  if (paidProperty) return validatePaidPropertyPoolHeat(route, html, requireIncludes, requireExcludes);
  const visible = textOnly(html);
  requireIncludes(route, visible, [
    CHECKOUT_OPTION, CHECKOUT_PRICE_CUE, MANUAL_RATE, MANUAL_NIGHTS,
    "For these separate arrangements, individual nights cannot be selected.",
    "Approved long-stay flat rates still apply",
    "inclusions already confirmed in your reservation messages are honored",
    "There is no charge for pool heat at The Coastal.",
    "At Relaxing Oasis, pool heat comes with every stay at no extra charge."
  ]);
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
    requireIncludes(`${route} FAQ schema: ${question}`, answer, [CHECKOUT_OPTION, CHECKOUT_PRICE_CUE, MANUAL_RATE, MANUAL_NIGHTS]);
    requireIncludes(`${route} visible FAQ parity`, visible, [textOnly(answer)]);
  }
}

module.exports = { CHECKOUT_POOL_HEAT_TARGETS, PAID_PROPERTY_ROUTES, validateCheckoutPoolHeat };
