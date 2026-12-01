"use strict";

// Make smaller web renditions from the reviewed, property-specific originals.
// Run after changing photography in properties-fallback.json; no network or API keys.
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const properties = require("../src/_data/properties-fallback.json");

async function main() {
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
    // The first photo fills phone-width cards at 2x to 3x density; a 1200px
    // rendition keeps those from falling back to the 1400-1920px original.
    const lead = path.join(__dirname, "..", property.photography.photos[0].src);
    const mid = await sharp(lead).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    await fs.writeFile(lead.replace(/\.webp$/, "-1200.webp"), mid);
    console.log(`${property.slug}: ${property.photography.photos.length} smaller photo renditions`);
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
