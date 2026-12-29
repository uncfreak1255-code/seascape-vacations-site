const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const routes = [
  "beach-house-rentals-florida-gulf-coast",
  "bradenton-vacation-rentals",
  "easter-vacation-rentals-florida-gulf-coast",
];

test("stays use the matching local hero photo and retain the original social image", () => {
  const property = require("../../src/_data/properties-fallback.json")
    .find((entry) => entry.slug === "dockside-dreams");
  const source = new URL(property.image);
  const matches = property.photography.photos.filter((entry) => entry.sourceUrl === source.origin + source.pathname);
  assert.equal(matches.length, 1, "the original hero must have exactly one matching local photo");
  const [photo] = matches;
  assert.ok(fs.existsSync(path.resolve("." + photo.src)));

  for (const route of routes) {
    const html = fs.readFileSync(path.join("_site", "stays", route, "index.html"), "utf8");
    const preload = html.match(/<link\s+rel="preload"\s+as="image"\s+href="([^"]+)"/);
    assert.equal(preload?.[1], photo.src, route + " preload");
    assert.ok(html.includes("--hero-image: url('" + photo.src + "')"), route + " background");
    const social = html.match(/<meta property="og:image" content="([^"]+)"/);
    assert.equal(new URL(social[1]).pathname, source.pathname, route + " social photo");
  }
});
