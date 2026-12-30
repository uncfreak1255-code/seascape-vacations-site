"use strict";

// Make smaller web renditions from the reviewed, property-specific originals.
// Run after changing photography in properties-fallback.json; no network or API keys.
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const properties = require("../src/_data/properties-fallback.json");

// The owner page shows each home's first photo, plus one Dockside photo, at small sizes.
async function writeOwnerPagePhotos() {
  const sources = new Set(["/images/homes/dockside-dreams/01.webp", ...properties.map((p) => p.photography.photos[0].src)]);
  for (const src of sources) {
    const input = path.join(__dirname, "..", src);
    const bytes = await sharp(input).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    await fs.writeFile(input.replace(/\.webp$/, "-480.webp"), bytes);
  }
  console.log(`owner page: ${sources.size} small photos`);
}

async function main() {
  await writeOwnerPagePhotos();
  if (process.argv.includes("--owner-page")) return;
  for (const property of properties) {
    for (const photo of property.photography.photos) {
      const prefix = `/images/homes/${property.slug}/`;
      if (!photo.src.startsWith(prefix) || !photo.src.endsWith(".webp")) {
        throw new Error(`Photo must belong to ${property.slug}: ${photo.src}`);
      }
      const input = path.join(__dirname, "..", photo.src);
      const output = input.replace(/\.webp$/, "-800.webp");
      const bytes = await sharp(input).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      await fs.writeFile(output, bytes);
    }
    console.log(`${property.slug}: ${property.photography.photos.length} smaller photo renditions`);
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
