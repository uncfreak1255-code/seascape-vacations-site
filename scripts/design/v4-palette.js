"use strict";

const yaml = require("js-yaml");

const RETIRED_HEX = new Set(
  [
    "#d6eb85",
    "#a4533e",
    "#c9a962",
    "#b8943a",
    "#e8d5a3",
    "#f5eed6",
    "#ebe4cc",
    "#faf7ee",
    "#173d42",
    "#f6f3eb",
    "#f0f3ee",
  ].map((hex) => hex.toLowerCase())
);

// Stylesheets that hold only a selected drawing, never text, buttons or panels.
const DRAWING_SHEETS = new Set(["src/css/island-day-map-scene.css"]);

function createV4Palette({ HEX_RE, ALWAYS_ALLOWED_HEX, normalizeHex, read }) {
  function systemHexes(content, group) {
    const fm = (String(content || "").match(/^---\n([\s\S]*?)\n---/) || [])[1];
    if (!fm) return [];
    const doc = yaml.load(fm) || {};
    const colors = (doc.system && doc.system[group]) || {};
    const hexes = [];
    for (const value of Object.values(colors)) {
      for (const match of String(value).match(HEX_RE) || []) hexes.push(match);
    }
    return hexes;
  }

  const sanctionedHexesFromDesignMd = (content) => systemHexes(content, "colors");

  // A drawing sheet may also use system.sky; every other file is held to system.colors.
  function allowlistFor(rel, allowlist) {
    if (!DRAWING_SHEETS.has(rel)) return allowlist;
    return new Set([...allowlist, ...systemHexes(read("DESIGN.md"), "sky").map(normalizeHex)]);
  }

  function paletteHexesFromSource(rel, source) {
    if (rel === "DESIGN.md") return sanctionedHexesFromDesignMd(source);
    return source.match(HEX_RE) || [];
  }

  function buildPaletteAllowlist() {
    const allowed = new Set([...ALWAYS_ALLOWED_HEX].map(normalizeHex));
    try {
      for (const hex of sanctionedHexesFromDesignMd(read("DESIGN.md"))) {
        allowed.add(normalizeHex(hex));
      }
    } catch {
      // Missing DESIGN.md leaves only always-allowed hexes (fail-closed).
    }
    return allowed;
  }

  function skipPaletteConsumer(rel) {
    return rel === "DESIGN.md" || (rel.startsWith("src/css/") && rel.endsWith(".css"));
  }

  return {
    RETIRED_HEX,
    allowlistFor,
    sanctionedHexesFromDesignMd,
    paletteHexesFromSource,
    buildPaletteAllowlist,
    skipPaletteConsumer,
  };
}

module.exports = { createV4Palette, RETIRED_HEX };
