"use strict";

// Finds pool-heat prices that omit how the heat is bought. The nightly rate and
// the stay cap apply only to heat arranged separately with us; checkout shows
// its own price. Scans whole built files, so a new page needs no registration.
const fs = require("node:fs");
const path = require("node:path");
const { nightlyRate, separateStayCap } = require("../../src/_data/poolHeatPolicy.json");

const SCANNED_EXTENSIONS = new Set([".html", ".json", ".txt", ".xml", ".md"]);
const INLINE_TAG = /<\/?(?:a|abbr|b|em|i|mark|small|span|strong|sub|sup|u)\b[^>]*>/gi;
const SEPARATE = /\barrang\w*\b[^.!?]*\bseparately\b|\bseparately arranged\b|\bseparate arrangements?\b/i;
const CAP = new RegExp(`\\$\\s?${separateStayCap}\\b`);
const RATE = new RegExp(`\\$\\s?${nightlyRate}(?:\\.00)?\\s*(?:\\/|per|a|each|for each)\\s*(?:selected\\s+)?(?:night|day)\\b`, "i");
const HEAT_OR_CAP = /\bheat(?:ed|ing)?\b|\bcap(?:ped|s)?\b/i;
const RETIRED = /per selected night|choose (?:the number of|how many) nights|no per-stay cap|not a checkout toggle|cannot turn it on in the booking form|whole-stay add-on/i;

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

// Visible text, attribute values (meta descriptions, labels, data attributes)
// and script bodies are all public copy to a search or answer engine.
function publicTexts(body, extension) {
  if (extension === ".json") return jsonOrRaw(body).flatMap((text) => publicTexts(text, ".html"));
  if (extension !== ".html") return body.split(/\n/);
  const texts = [];
  const markup = body.replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, (match, tag, content) => {
    if (tag.toLowerCase() === "script") {
      texts.push(...jsonOrRaw(content).flatMap((text) => text.replace(/<[^>]+>/g, " ").split(/\n/)));
    }
    return "\n";
  });
  for (const match of markup.matchAll(/=\s*(?:"([^"]*)"|'([^']*)')/g)) texts.push(match[1] || match[2] || "");
  texts.push(...markup
    .replace(/\s+/g, " ")
    .replace(INLINE_TAG, " ")
    .replace(/<[^>]+>/g, "\n")
    .split(/\n/));
  return texts;
}

function findPoolHeatClaimErrors(body, extension = ".html") {
  const errors = new Set();
  for (const text of publicTexts(body, extension)) {
    for (const part of decode(text).split(/[.!?](?=\s|["'<]|$)/)) {
      const sentence = part.replace(/\s+/g, " ").trim();
      if (RETIRED.test(sentence)) errors.add(`retired checkout wording: ${sentence}`);
      if (/individual nights cannot be selected/i.test(sentence) && !SEPARATE.test(sentence)) {
        errors.add(`night limit without "separate arrangements": ${sentence}`);
      }
      const priced = HEAT_OR_CAP.test(sentence) && (CAP.test(sentence) || RATE.test(sentence));
      if (priced && !SEPARATE.test(sentence)) errors.add(`price without "arranged separately": ${sentence}`);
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
