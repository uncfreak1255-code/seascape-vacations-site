"use strict";

// Every pool-heat passage on the site, composed from poolHeatPolicy.json.
// Stay entries use {pool-heat:<name>}; templates use poolHeat.<name>.
const policy = require("./poolHeatPolicy.json");

const AMOUNTS = { rate: `$${policy.nightlyRate}`, cap: `$${policy.separateStayCap}` };

function say(...names) {
  return names.map((name) => {
    if (!policy.sentences[name]) throw new Error(`poolHeat: unknown sentence "${name}"`);
    return policy.sentences[name].replace(/\{(\w+)\}/g, (match, amount) => {
      if (!AMOUNTS[amount]) throw new Error(`poolHeat: unknown amount ${match} in "${name}"`);
      return AMOUNTS[amount];
    });
  }).join(" ");
}

const FREE_HOMES = ["coastal", "relaxingOasis"];
const SEPARATE_TERMS = [
  "separateNights", "separateNoNightChoice", "honored",
  "separateConfirm", "separateReview", "activation", "weather"
];

module.exports = {
  // One paid home: no mention of the free homes.
  property: say("checkout", "checkoutPrice", "separateRate", ...SEPARATE_TERMS),
  // Pages that cover several homes.
  policy: say("checkout", "checkoutPrice", "separateRate", ...FREE_HOMES, ...SEPARATE_TERMS),
  // Shorter form for intros and highlights, next to a FAQ that has the rest.
  summary: say("checkout", "checkoutPrice", "separateRate", ...FREE_HOMES, "separateNights", "honored", "separateConfirm"),
  checkout: say("checkout", "checkoutPrice"),
  "separate-rate": say("separateRate"),
  "separate-nights": say("separateNights"),
  "separate-no-night-choice": say("separateNoNightChoice"),
  "separate-terms": say(...SEPARATE_TERMS),
  "free-homes": say(...FREE_HOMES),
  coastal: say("coastal", "coastalAutomatic"),
  "coastal-automatic": say("coastalAutomatic"),
  "relaxing-oasis": say("relaxingOasis"),
  bookingNote: say("checkout", "separateExtras"),
  aiAnswer: [
    "Seascape manages private-pool Bradenton homes where the pool can be heated.",
    say("checkout", "checkoutPrice"),
    say("separateRate").replace(/\.$/, ", except at The Coastal and Relaxing Oasis, where there is no charge."),
    say("coastalAutomatic", "weather")
  ].join(" ")
};
