const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve"
];
const NUMBER = "(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d+)";

// Token for seoPages proofStats that should render the live catalog length.
// Eleventy resolves it when loading seoPages so the oversized owner template
// does not grow. Do not hardcode the digit in those proofStats.
const CATALOG_HOME_COUNT_TOKEN = "catalogHomeCount";

// Labels that state the size of the whole operating set / portfolio in proof
// ledgers. Subset facts (hot-tub homes, city splits) stay out of this list.
const PORTFOLIO_PROOF_STAT_LABEL = /\bactive homes in the operating set\b/i;

// Phrases that state the size of the whole portfolio. Subset counts such as
// "six homes with a hot tub" or "the five established homes" are facts about
// specific homes and are not matched.
const TOTAL_COUNT_PATTERNS = [
  new RegExp(
    `\\b(?:manages?|all|of our|of the|one of)\\s+${NUMBER}\\s+(?:[\\w-]+\\s+){0,2}(?:homes|houses)\\b`,
    "i"
  ),
  new RegExp(`\\bour own\\s+${NUMBER}\\s+homes\\b`, "i"),
  new RegExp(
    `\\bmanage[sd]?\\s+${NUMBER}(?:\\s+[\\w-]+){0,4}\\s+(?:homes|houses|properties)\\b`,
    "i"
  ),
  new RegExp(`\\b${NUMBER}[- ]home operator\\b`, "i"),
  new RegExp(`\\b${NUMBER}\\s+homes\\.\\s+One local team`, "i"),
  new RegExp(`\\bone of ${NUMBER}, not one of`, "i")
];

function numberWord(count) {
  if (!Number.isInteger(count) || WORDS[count] == null) {
    throw new Error(`numberWord needs an integer from 0 to 12, got ${count}`);
  }
  return WORDS[count];
}

const AN_COUNT_WORDS = new Set(["eight", "eleven"]);

function indefiniteArticle(word) {
  return AN_COUNT_WORDS.has(word) ? "an" : "a";
}

function homeOperator(word) {
  return `${indefiniteArticle(word)} ${word}-home operator`;
}

function catalogHomeCountWord(catalog = require("../../src/_data/properties-fallback.json")) {
  return numberWord(catalog.length);
}

function catalogHomeCountHeading(catalog) {
  const word = catalogHomeCountWord(catalog);
  return `${word[0].toUpperCase()}${word.slice(1)} homes. One local team.`;
}

function catalogHomeCount(catalog = require("../../src/_data/properties-fallback.json")) {
  return Array.isArray(catalog) ? catalog.length : 0;
}

// Count phrases hide inside links and other tags. Scan the reader-visible
// text, not the raw markup, or "We manage <a>eight vacation homes</a>" slips through.
function readerVisibleCountText(source) {
  return String(source || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    // Keep block boundaries so a heading ending in "Manage" cannot glue to the
    // next paragraph's "Two of our Bradenton properties".
    .replace(/<\/(?:p|h[1-6]|li|div|section|article|td|th|tr|blockquote|figcaption)>/gi, ". ")
    .replace(/<br\s*\/?>/gi, ". ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findHardcodedPortfolioCounts(source) {
  const text = readerVisibleCountText(source);
  const hits = [];
  for (const pattern of TOTAL_COUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match) hits.push(match[0]);
  }
  return [...new Set(hits)];
}

// proofStats may store catalogHomeCount instead of a digit so the rendered
// ledger tracks the live catalog. Non-token values pass through unchanged.
function resolveProofStatValue(value, catalog) {
  if (value !== CATALOG_HOME_COUNT_TOKEN) {
    return value;
  }
  const list = Array.isArray(catalog) ? catalog : require("../../src/_data/properties-fallback.json");
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error("catalogHomeCount needs a non-empty properties catalog");
  }
  return String(list.length);
}

// Clone seoPages so requiring the JSON later still sees the source token.
function resolveSeoPagesProofStats(seoPages, catalog) {
  const clone = structuredClone(seoPages);
  for (const pages of Object.values(clone || {})) {
    if (!Array.isArray(pages)) continue;
    for (const page of pages) {
      if (!Array.isArray(page.proofStats)) continue;
      for (const stat of page.proofStats) {
        if (stat && typeof stat.value === "string") {
          stat.value = resolveProofStatValue(stat.value, catalog);
        }
      }
    }
  }
  return clone;
}

module.exports = {
  NUMBER,
  WORDS,
  CATALOG_HOME_COUNT_TOKEN,
  PORTFOLIO_PROOF_STAT_LABEL,
  TOTAL_COUNT_PATTERNS,
  numberWord,
  indefiniteArticle,
  homeOperator,
  catalogHomeCount,
  catalogHomeCountWord,
  catalogHomeCountHeading,
  readerVisibleCountText,
  findHardcodedPortfolioCounts,
  resolveProofStatValue,
  resolveSeoPagesProofStats
};
