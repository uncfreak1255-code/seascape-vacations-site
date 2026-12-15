"use strict";

// A stay entry never types a heat price; it uses a {pool-heat:...} token.
// There is no baseline exception.
const { nightlyRate, separateStayCap } = require("./poolHeatPolicy.json");

const MONEY = /\$\s?\d|\d\s?\$|\bUSD\s?\d|\b(?:dollars?|bucks?)\b/i;
const HEAT = /\bheat(?:ed|ing|ers?)?\b|pool-heat:/i;
const POLICY_AMOUNT = new RegExp(`\\$\\s?(?:${nightlyRate}|${separateStayCap})(?!\\d)`);

// Small objects (a question and its answer, a label and its value) read as one
// statement. The page object itself does not: its fields are separate passages.
function statements(value, isPage) {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  const children = Object.values(value);
  const own = children.filter((child) => typeof child === "string");
  const grouped = isPage || Array.isArray(value) ? own : [own.join(" ")];
  return [...grouped, ...children.filter((child) => typeof child !== "string").flatMap((child) => statements(child, false))];
}

function collectHandTypedHeatPrices(page) {
  return statements(page, true)
    .filter((text) => POLICY_AMOUNT.test(text) || (MONEY.test(text) && HEAT.test(text)))
    .map((text) => ({ label: "pool-heat price", match: text, excerpt: text }));
}

module.exports = { collectHandTypedHeatPrices };
