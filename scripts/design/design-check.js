#!/usr/bin/env node
"use strict";

// Checks named files against the v4 design law before they are shown to anyone:
// a prototype, an artifact, an email or a new page built inside or outside the
// repo. Unlike design-lint, it reads the whole file (SVG fills, inline styles and
// <style> blocks alike) and it checks only the files you name.
//
//   npm run design:check -- path/to/file.html [more files]
//   npm run design:check -- --guide path/to/guide.html   (also allows system.sky, docs/design/guides.md)
//
// Flags:
//   color     a hex outside DESIGN.md system.colors (legacy hexes are named as such)
//   eyebrow   a CSS rule with uppercase text and letter-spacing (retired eyebrow)
// Exit 0 when every file passes, 1 when any finding, 2 on a usage error.

const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");
const { createV4Palette, RETIRED_HEX } = require("./v4-palette");

const root = path.resolve(__dirname, "..", "..");
const HEX_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
const ALWAYS_ALLOWED_HEX = new Set(["#fff", "#ffffff", "#000", "#000000"]);
const RULE_RE = /([^{}]*)\{([^{}]*)\}/g;

function normalizeHex(hex) {
  const lower = hex.toLowerCase();
  if (lower.length === 4 || lower.length === 5) {
    return `#${lower[1]}${lower[1]}${lower[2]}${lower[2]}${lower[3]}${lower[3]}`;
  }
  if (lower.length === 9) return lower.slice(0, 7);
  return lower;
}

function loadDesign(designSource, { guide = false } = {}) {
  const read = (rel) => (rel === "DESIGN.md" && designSource !== undefined
    ? designSource
    : fs.readFileSync(path.join(root, rel), "utf8"));
  const palette = createV4Palette({ HEX_RE, ALWAYS_ALLOWED_HEX, normalizeHex, read });
  const allowed = palette.buildPaletteAllowlist();
  const fm = (read("DESIGN.md").match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
  const system = (yaml.load(fm) || {}).system || {};
  const legacy = system.legacy || {};
  if (guide) {
    for (const value of Object.values(system.sky || {})) {
      for (const hex of String(value).match(HEX_RE) || []) allowed.add(normalizeHex(hex));
    }
  }
  const legacyHex = new Set(RETIRED_HEX);
  for (const value of Object.values(legacy)) {
    for (const hex of String(value).match(HEX_RE) || []) legacyHex.add(normalizeHex(hex));
  }
  return { allowed, legacyHex };
}

function lineOf(text, index) {
  return text.slice(0, index).split("\n").length;
}

function checkSource(text, design) {
  const findings = [];
  for (const match of text.matchAll(HEX_RE)) {
    // Skip URL fragments and entity-like ids such as href="#abc".
    const before = text.slice(Math.max(0, match.index - 6), match.index);
    if (/(?:href=["']?|url\(|&)$/i.test(before)) continue;
    const hex = normalizeHex(match[0]);
    if (design.allowed.has(hex)) continue;
    findings.push({
      check: "color",
      line: lineOf(text, match.index),
      value: match[0],
      message: design.legacyHex.has(hex)
        ? `${match[0]} is a pre-v4 legacy color; use DESIGN.md system.colors`
        : `${match[0]} is not in DESIGN.md system.colors`,
    });
  }
  const css = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  for (const rule of css.matchAll(RULE_RE)) {
    const body = rule[2];
    if (/text-transform\s*:\s*uppercase/i.test(body) && /letter-spacing\s*:\s*(?!0(?:[a-z%]*)?\s*[;}]|normal)/i.test(`${body};`)) {
      findings.push({
        check: "eyebrow",
        line: lineOf(css, rule.index + rule[1].length),
        value: rule[1].trim().split("\n").pop().trim(),
        message: "uppercase tracked text is retired on new surfaces (DESIGN.md)",
      });
    }
  }
  return findings;
}

function run(args, { designSource, log = console.log } = {}) {
  const guide = args.includes("--guide");
  const files = args.filter((a) => a !== "--guide");
  if (!files.length) {
    log("Usage: npm run design:check -- [--guide] <file> [more files]");
    return 2;
  }
  const design = loadDesign(designSource, { guide });
  let total = 0;
  for (const file of files) {
    const findings = checkSource(fs.readFileSync(file, "utf8"), design);
    total += findings.length;
    if (!findings.length) {
      log(`ok  ${file}`);
      continue;
    }
    for (const f of findings) log(`${file}:${f.line}  ${f.check}  ${f.message}`);
  }
  if (total) log(`${total} finding${total === 1 ? "" : "s"}. Colors: DESIGN.md system.colors on origin/main.`);
  return total ? 1 : 0;
}

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2));
}

module.exports = { checkSource, loadDesign, run };
