"use strict";

// A stay entry never types a heat price; it uses a {pool-heat:...} token.
// There is no baseline exception.
const { nightlyRate, separateStayCap } = require("./poolHeatPolicy.json");

const MONEY = /\$\s?\d|\d\s?\$|\b(?:USD|dollars?|bucks?)\b/i;
const HEAT = /\bheat(?:ed|ing|ers?)?\b|\bwarm\w*\s+(?:the\s+|your\s+)?pool|\bpool\s+warm|pool-heat:/i;
// The heat rate and cap as money, in digits or words: "$40", "40 USD", "forty bucks".
const AMOUNTS = `(?:${nightlyRate}|${separateStayCap})(?!\\d|,\\d|\\.\\d*[1-9])`;
const POLICY_AMOUNT = new RegExp(
  `(?:\\$|\\bUSD)\\s?${AMOUNTS}|` +
  `\\b(?:${nightlyRate}|${separateStayCap}|forty|two hundred (?:and )?eighty)(?:\\.00)?[\\s-]?(?:\\$(?!\\d)|(?:US |U\\.S\\. )?(?:USD|dollars?|bucks?)\\b)`,
  "i"
);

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

function isHeatPrice(text) {
  if (POLICY_AMOUNT.test(text)) return true;
  const sentences = text.replace(/<[^>]+>/g, " ").split(/[.!?]\s+/);
  return sentences.some((sentence, index) =>
    MONEY.test(sentence) && HEAT.test(`${sentences[index - 1] || ""} ${sentence}`));
}

function collectHandTypedHeatPrices(page) {
  return statements(page, true)
    .filter(isHeatPrice)
    .map((text) => ({ label: "pool-heat price", match: text, excerpt: text }));
}

module.exports = { collectHandTypedHeatPrices, POLICY_AMOUNT };
