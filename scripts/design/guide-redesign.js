"use strict";

// A guide whose design changes moves to the current design whole (docs/design/guides.md
// -> The whole page moves). Two questions, asked by scripts/enforcement/guide-redesign.test.js:
//   1. Did this branch add design to a guide? (designAdded)
//   2. What of the retired look does the built page still ship? (oldLook)
// Words, links, titles and descriptions are not design, so a wording fix never counts.

const fs = require("node:fs");
const path = require("node:path");
const { loadDesign } = require("./design-check");

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z_-])/gi;
const OLD_FONT = /\b(?:Poppins|Playfair)\b/gi;
const PARTIAL = /partials\/[\w-]+\.njk/g;

const longHex = (hex) => {
  const h = hex.toLowerCase();
  return h.length < 7 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h.slice(0, 7);
};
const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

// Everything in a guide's source that decides how it looks, as a set of short strings.
function designParts(source) {
  const parts = new Set();
  const front = (source.match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
  const layout = (front.match(/^layout:\s*(\S+)/m) || source.match(/\{%-?\s*extends\s+["']([^"']+)/) || [])[1];
  if (layout) parts.add(`layout ${layout}`);
  // Front-matter switches that turn a look, map or figure on.
  for (const m of front.matchAll(/^(guide(?:Look|PhotoDay|PlaceLook|Figure)):\s*(\S*)/gm)) parts.add(`switch ${m[1]} ${m[2]}`.trim());
  for (const m of source.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi)) parts.add(`sheet ${(m[0].match(/href=["']([^"'?]+)/) || [])[1]}`);
  for (const m of source.matchAll(PARTIAL)) parts.add(`partial ${m[0]}`);
  for (const m of source.matchAll(/\sclass=["']([^"']*)["']/gi)) {
    for (const name of m[1].replace(/\{[{%][\s\S]*?[%}]\}/g, " ").split(/\s+/).filter(Boolean)) parts.add(`class ${name}`);
  }
  for (const m of source.matchAll(/\sstyle=["']([^"']*)["']/gi)) parts.add(`style ${m[1].replace(/\s+/g, "")}`);
  for (const m of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const rule of noComments(m[1]).matchAll(/([^{}]+)\{([^{}]*)\}/g)) parts.add(`rule ${rule[0].replace(/\s+/g, "")}`);
  }
  return parts;
}

// Design in `after` that `before` did not have. Removing design is not a redesign.
function designAdded(before, after) {
  const had = designParts(before);
  return [...designParts(after)].filter((part) => !had.has(part));
}

// Retired colors and fonts that a built page carries, in its own markup and in every sheet it links.
function oldLook(html, readSheet, legacyHex = loadDesign().legacyHex) {
  const sources = [];
  // data-font-fallbacks is the metric table every built page carries (scripts/fonts/fallbacks.js); it draws nothing by itself.
  const page = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<style data-font-fallbacks>[\s\S]*?<\/style>/g, "");
  const inline = [
    ...[...page.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]),
    ...[...page.matchAll(/\s(?:style|fill|stroke)=(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] || m[2] || ""),
    ...[...page.matchAll(/<link\b[^>]*fonts\.googleapis[^>]*>/gi)].map((m) => m[0]),
  ];
  sources.push(["the page itself", inline.join("\n")]);
  for (const m of page.matchAll(/<link\b[^>]*href=["'](\/css\/[^"'?]+)[^>]*>/gi)) sources.push([m[1], readSheet(m[1])]);
  const found = [];
  for (const [where, css] of sources) {
    const text = noComments(css);
    const hits = new Set([
      ...(text.match(HEX) || []).map(longHex).filter((hex) => legacyHex.has(hex)),
      ...(text.match(OLD_FONT) || []),
    ]);
    if (hits.size) found.push(`${where}: ${[...hits].sort().join(", ")}`);
  }
  return found;
}

// A guide permalink or CSS link must resolve inside the built site.
function readBuilt(siteDir, url) {
  const root = fs.realpathSync(siteDir);
  const file = path.join(root, url);
  if (!file.startsWith(root + path.sep)) throw new Error("Outside built site");
  if (!fs.existsSync(file)) return null;
  const real = fs.realpathSync(file);
  if (!real.startsWith(root + path.sep)) throw new Error("Outside built site");
  return fs.readFileSync(real, "utf8");
}

// The page a guide source builds to, read from its permalink or its file name.
function builtPage(rel, source, siteDir) {
  const permalink = (source.match(/^permalink:\s*["']?([^"'\s]+)/m) || [])[1];
  const route = rel.replace(/^src\//, "").replace(/\.(html|njk)$/, "").replace(/\/index$/, "");
  const url = permalink || "/" + route + "/";
  return readBuilt(siteDir, url.endsWith(".html") ? url : url + "/index.html");
}

module.exports = { readBuilt, builtPage, designAdded, designParts, oldLook };
