"use strict";

// Finds pool-heat prices other than the one approved sentence, which says the
// nightly rate and stay cap apply to heat arranged separately. Checkout shows
// its own price. Scans whole built files, so a new page needs no registration.
const fs = require("node:fs");
const path = require("node:path");
const { nightlyRate, separateStayCap } = require("../../src/_data/poolHeatPolicy.json");
const poolHeat = require("../../src/_data/poolHeat");

const SCANNED_EXTENSIONS = new Set([".html", ".json", ".txt", ".xml", ".md"]);
const INLINE_TAG = /<\/?(?:a|abbr|b|em|i|mark|small|span|strong|sub|sup|u)\b[^>]*>/gi;
const APPROVED_PRICE = poolHeat["separate-rate"].replace(/\.$/, "");
const SEPARATE = /\bseparate arrangements?\b|\barranged separately\b/i;
const MONEY = /\$\s?(\d[\d,]*(?:\.\d+)?)|\bUSD\s?(\d+)|\b(\d+|[a-z]+(?:-[a-z]+)?)\s+(?:US\s+)?dollars?\b/gi;
const PER_TIME = /^[^$.!?]{0,20}?(?:\b|\/)(?:nights?|nightly|nt|days?|daily|stay)\b/i;
const LIMIT = /\b(?:cap(?:ped|s)?|max(?:imum)?|up to|more than|limit(?:ed)?)\b[^$]{0,15}$/i;
const HEAT = /(?<!\b(?:summer|midday|afternoon|florida)\s)\bheat(?:ing|ers?)?\b|\bwarm(?:ing|ed)?\s+pool/i;
const HEAT_OR_HEATED = /\bheat(?:ed|ing|ers?)?\b|\bwarm(?:ing|ed)?\s+pool/i;
const POLICY_AMOUNTS = new Set([String(nightlyRate), String(separateStayCap)]);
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
  return Object.values(value).flatMap(stringLeaves);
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
  const markup = body.replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, (block, tag, content) => {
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
      .replaceAll(APPROVED_PRICE, " ").split(/[.!?](?=\s|["'<]|$)/))
    .map((sentence) => sentence.trim())
    .filter((sentence) => /\w/.test(sentence));
}

// The price may follow its subject: a question, a table cell, a line wrap.
function isHeatPrice(sentence, previous) {
  for (const match of sentence.matchAll(MONEY)) {
    const before = sentence.slice(0, match.index);
    const after = sentence.slice(match.index + match[0].length);
    if (!PER_TIME.test(after) && !LIMIT.test(before)) continue;
    if (HEAT.test(sentence) || HEAT.test(previous)) return true;
    if (POLICY_AMOUNTS.has(match[1] || match[2]) && HEAT_OR_HEATED.test(sentence)) return true;
  }
  return false;
}

function findPoolHeatClaimErrors(body, extension = ".html") {
  const errors = new Set();
  for (const blocks of publicPassages(body, extension)) {
    let previous = "";
    for (const sentence of sentencesOf(blocks)) {
      if (RETIRED.test(sentence)) errors.add(`retired checkout wording: ${sentence}`);
      if (/individual nights cannot be selected/i.test(sentence) && !SEPARATE.test(sentence)) {
        errors.add(`night limit without "separate arrangements": ${sentence}`);
      }
      if (isHeatPrice(sentence, previous)) errors.add(`price without "arranged separately": ${sentence}`);
      previous = sentence;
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
    const errors = findPoolHeatClaimErrors(fs.readFileSync(file, "utf8"), extension);
    if (errors.length > 0) failures.push({ file: path.relative(siteRoot, file), errors });
  }
  return { scanned, failures };
}

module.exports = { findPoolHeatClaimErrors, scanBuiltPoolHeatClaims };
