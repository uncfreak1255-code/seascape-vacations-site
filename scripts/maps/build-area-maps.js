#!/usr/bin/env node
"use strict";

// One-shot generator for static neighborhood maps (OpenStreetMap tiles).
// Commit the WebP outputs under images/maps/; pages never fetch tiles at runtime.
// Centers come from src/_data/propertyLocations.js and stay offset from house coords.
// Circles are outline-only (no fill) so street detail stays readable.

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const locations = require("../../src/_data/propertyLocations");

const UA = "SeascapeVacationsSite/1.0 (static area maps; contact info@seascape-vacations.com)";
const OUT = path.join(__dirname, "..", "..", "images", "maps");
const DEFAULT_ZOOM = 13;
const DEFAULT_RADIUS_M = 1609;
const CIRCLE_STROKE = "rgba(31,106,224,1)";
const CIRCLE_STROKE_WIDTH = 3;

function px(lat, lon, z) {
  const n = 256 * 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  return { x, y };
}

function neighborhoodCircleSvg({ w, h, radiusPx, stroke = CIRCLE_STROKE, strokeWidth = CIRCLE_STROKE_WIDTH }) {
  return (
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
    `<circle cx="${w / 2}" cy="${h / 2}" r="${radiusPx}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}"/>` +
    `</svg>`
  );
}

async function fetchTile(z, tx, ty) {
  const res = await fetch(`https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`, {
    headers: { "User-Agent": UA }
  });
  if (!res.ok) throw new Error(`tile ${z}/${tx}/${ty} ${res.status}`);
  return sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().png().toBuffer();
}

async function render(slug, { lat, lng }, { radiusM = DEFAULT_RADIUS_M, z = DEFAULT_ZOOM, w = 700, h = 520 } = {}) {
  const { x: cx, y: cy } = px(lat, lng, z);
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const tx0 = Math.floor(x0 / 256);
  const ty0 = Math.floor(y0 / 256);
  const tx1 = Math.floor((x0 + w) / 256);
  const ty1 = Math.floor((y0 + h) / 256);
  const bigW = (tx1 - tx0 + 1) * 256;
  const bigH = (ty1 - ty0 + 1) * 256;
  const tiles = [];
  for (let tx = tx0; tx <= tx1; tx += 1) {
    for (let ty = ty0; ty <= ty1; ty += 1) {
      tiles.push({
        input: await fetchTile(z, tx, ty),
        left: (tx - tx0) * 256,
        top: (ty - ty0) * 256
      });
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
  }
  const big = await sharp({
    create: { width: bigW, height: bigH, channels: 3, background: { r: 232, g: 232, b: 232 } }
  })
    .composite(tiles)
    .png()
    .toBuffer();
  const left = Math.max(0, Math.min(bigW - w, Math.round(x0 - tx0 * 256)));
  const top = Math.max(0, Math.min(bigH - h, Math.round(y0 - ty0 * 256)));
  let im = await sharp(big).extract({ left, top, width: w, height: h }).png().toBuffer();
  const wash = Buffer.from(
    `<svg width="${w}" height="${h}"><rect width="100%" height="100%" fill="white" fill-opacity="0.14"/></svg>`
  );
  im = await sharp(im).composite([{ input: wash, blend: "over" }]).png().toBuffer();
  const mpp = (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** z;
  const rp = radiusM / mpp;
  const circle = Buffer.from(neighborhoodCircleSvg({ w, h, radiusPx: rp }));
  const composed = await sharp(im).composite([{ input: circle, blend: "over" }]).png().toBuffer();
  let quality = 78;
  let webp;
  for (;;) {
    webp = await sharp(composed).webp({ quality }).toBuffer();
    if (webp.length <= 110000 || quality <= 55) break;
    quality -= 4;
  }
  fs.mkdirSync(OUT, { recursive: true });
  const out = path.join(OUT, `${slug}.webp`);
  fs.writeFileSync(out, webp);
  console.log(slug, webp.length, `q${quality}`, `z${z}`);
}

async function main(argv = process.argv.slice(2)) {
  // Optional slugs (node scripts/maps/build-area-maps.js relaxing-oasis) redraw only those maps.
  const only = argv;
  for (const [slug, row] of Object.entries(locations)) {
    if (only.length && !only.includes(slug)) continue;
    await render(slug, row.center, {
      radiusM: row.radiusM || DEFAULT_RADIUS_M,
      z: row.zoom || DEFAULT_ZOOM,
      w: row.mapWidth || 700,
      h: row.mapHeight || 520
    });
  }
}

module.exports = {
  CIRCLE_STROKE,
  CIRCLE_STROKE_WIDTH,
  DEFAULT_RADIUS_M,
  DEFAULT_ZOOM,
  neighborhoodCircleSvg,
  px,
  render,
  main
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
