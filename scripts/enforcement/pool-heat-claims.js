"use strict";

// The pool-heat rate and cap may appear only inside the one approved sentence,
// which says they apply to heat arranged separately. Checkout shows its own
// price. Outside the guides no other copy uses the two amounts, so no wording is
// interpreted; only a home's own card price is set aside. Guides quote local prices ($40 kayaks), so there the amount
// needs a heat context. Scans whole built files; a new page needs no listing.
const fs = require("node:fs");
const path = require("node:path");
const { separateStayCap } = require("../../src/_data/poolHeatPolicy.json");
const { POLICY_AMOUNT } = require("../../src/_data/stayHeatPrices");
const poolHeat = require("../../src/_data/poolHeat");

const SCANNED_EXTENSIONS = new Set([".html", ".json", ".txt", ".xml", ".md"]);
const INLINE_TAG = /<\/?(?:a|abbr|b|em|i|mark|small|span|strong|sub|sup|u)\b[^>]*>/gi;
const APPROVED_PRICE = poolHeat["separate-rate"].replace(/\.$/, "");
const SEPARATE = /\bseparate arrangements?\b|\barranged separately\b/i;
const MONEY = /\$\s?(\d[\d,]*(?:\.\d+)?)|\b(\d+)\s?\$(?!\d)|\bUSD\s?(\d+)|\b(\d+|[a-z]+(?:-[a-z]+)?)\s+(?:US\s+)?(?:USD|dollars?|bucks?)\b/i;
const STAY_CAP = new RegExp(`\\bcap(?:ped|s)?\\b[^$]{0,15}\\$\\s?${separateStayCap}\\b(?=[^.!?]*\\bstay\\b)`, "i");
const CONTEXT_PASSAGES = 3;
const HEAT = /(?<!\b(?:summer|midday|afternoon|florida)\s)\bheat(?:ing|ers?)?\b|\bwarm(?:ing|ed)?\s+(?:the\s+|your\s+)?pool|\bpool\s+warm/i;
const HEATED_POOL = /\bheated\b[^.!?]{0,20}\bpool|\bpools?\b[^.!?]{0,30}\bheated\b/i;
// A home's own nightly price, printed from property data on stay cards.
const HOME_PRICE = /<span class="property-price">From \$\d[\d,]*\/night<\/span>/g;
const RETIRED = /per selected night|no per-stay cap|not a checkout toggle|cannot turn it on in the booking form|whole-stay add-on|\b(?:choose|pick|select)\b[^.!?]{0,25}\bnights?\b[^.!?]*\b(?:checkout|heat(?:ed)?)\b|choose (?:the number of|how many) nights/i;

function decode(text) {
  return text
    .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&dollar;/g, "$")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

function stringLeaves(value) {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  const leaves = Object.values(value).flatMap(stringLeaves);
  // Structured data keeps the number apart from its currency.
  const price = value.price ?? value.priceSpecification?.price;
  return Number(price) > 0 ? [...leaves, `${value.name || ""} $${Number(price)}`.trim()] : leaves;
}

function jsonOrRaw(text) {
  try {
    return stringLeaves(JSON.parse(text));
  } catch {
    return [text];
  }
}

// Ordered passages: visible text, each attribute value (meta descriptions,
// labels) and each script body. All are public copy to a search or answer engine.
function publicPassages(body, extension) {
  if (extension === ".json") return [jsonOrRaw(body)];
  if (extension !== ".html") return [body.split(/\n/)];
  const passages = [];
  const markup = body.replace(HOME_PRICE, " ").replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, (block, tag, content) => {
    if (tag.toLowerCase() === "script") passages.push(jsonOrRaw(content).flatMap((text) => text.split(/\n/)));
    return "\n";
  });
  for (const match of markup.matchAll(/=\s*(?:"([^"]*)"|'([^']*)')/g)) passages.push([match[1] || match[2] || ""]);
  passages.push(markup.replace(/\s+/g, " ").replace(INLINE_TAG, " ").replace(/<[^>]+>/g, "\n").split(/\n/));
  return passages;
}

function sentencesOf(blocks) {
  return blocks
    .flatMap((block) => decode(block).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")
      .replaceAll(APPROVED_PRICE, " Pool heat arranged separately ").split(/[.!?](?=\s|["'<]|$)/))
    .map((sentence) => sentence.trim())
    .filter((sentence) => /\w/.test(sentence));
}

function isHeatPrice(sentence, earlier, isGuide) {
  if (STAY_CAP.test(sentence)) return true;
  const isPolicyAmount = POLICY_AMOUNT.test(sentence);
  if (isPolicyAmount && !isGuide) return true;
  if (!MONEY.test(sentence)) return false;
  // The subject may come first: a question, a table label, a wrapped line.
  return [...earlier, sentence].some((text) => HEAT.test(text) || (isPolicyAmount && HEATED_POOL.test(text)));
}

function findPoolHeatClaimErrors(body, extension = ".html", { isGuide = false } = {}) {
  const errors = new Set();
  for (const blocks of publicPassages(body, extension)) {
    let earlier = [];
    for (const sentence of sentencesOf(blocks)) {
      if (RETIRED.test(sentence)) errors.add(`retired checkout wording: ${sentence}`);
      if (/individual nights cannot be selected/i.test(sentence) && !SEPARATE.test(sentence)) {
        errors.add(`night limit without "separate arrangements": ${sentence}`);
      }
      if (isHeatPrice(sentence, earlier, isGuide)) errors.add(`pool-heat amount outside the approved "arranged separately" sentence: ${sentence}`);
      earlier = [...earlier, sentence].slice(-CONTEXT_PASSAGES);
    }
  }
  return [...errors];
}

function scanBuiltPoolHeatClaims(siteRoot) {
  const failures = [];
  let scanned = 0;
  for (const entry of fs.readdirSync(siteRoot, { recursive: true, withFileTypes: true })) {
    const extension = path.extname(entry.name).toLowerCase();
    if (!entry.isFile() || !SCANNED_EXTENSIONS.has(extension)) continue;
    const file = path.join(entry.parentPath, entry.name);
    scanned += 1;
    const relative = path.relative(siteRoot, file);
    const isGuide = relative.split(path.sep)[0] === "guides";
    const errors = findPoolHeatClaimErrors(fs.readFileSync(file, "utf8"), extension, { isGuide });
    if (errors.length > 0) failures.push({ file: relative, errors });
  }
  return { scanned, failures };
}

module.exports = { findPoolHeatClaimErrors, scanBuiltPoolHeatClaims };
