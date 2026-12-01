"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fallback = require("../../src/_data/properties-fallback.json");
const pages = require("../../src/_data/seoPages.json");
const { applyStayFacts } = require("../../src/_data/stayFacts");

const collections = [
  { slug: "anna-maria-island-homes-with-pool", city: "Bradenton", homes: ["the-oasis", "dockside-dreams", "river-house"] },
  { slug: "sarasota-vacation-rentals-with-pool", city: "Sarasota", homes: ["sarasota-luxe"] }
];

function assertDatePanel(intro, slug, guests) {
  for (const [paragraph] of intro.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)) {
    for (const [tag] of paragraph.matchAll(/<a\b[^>]*>/gi)) {
      const attributes = Object.fromEntries(Array.from(
        tag.matchAll(/\s([\w-]+)\s*=\s*(["'])(.*?)\2/g),
        ([, name, , value]) => [name, value]
      ));
      if (attributes.href !== `/properties/${slug}/#booking`) continue;
      assert.equal(attributes["data-track-event"], "stay_view_property_click", slug);
      assert.equal(attributes["data-page-slug"], slug);
      assert.equal(attributes["data-placement"], "stay_intro", slug);
      assert.match(paragraph, new RegExp(`sleeps ${guests}\\b`), slug);
      return;
    }
  }
  assert.fail(`provide a date-panel link for ${slug}`);
}

for (const { slug, city, homes } of collections) {
  test(`${slug} connects verified private-pool homes to their tracked date panels`, () => {
    const page = pages.vacationer.find(item => item.slug === slug);
    assert.ok(page, slug);
    for (const homeSlug of homes) {
      const home = fallback.find(item => item.slug === homeSlug);
      assert.equal(home?.city, city, homeSlug);
      assert.ok(home.amenities.includes("pool"), homeSlug);
      assert.match(`${home.guestFacts.tagline} ${home.guestFacts.summary}`, /private pool/i);
      // Changing just this home's capacity catches bindings to a different home.
      const guests = home.guests + 31;
      const catalog = fallback.map(item => item.slug === homeSlug ? { ...item, guests } : item);
      const intro = applyStayFacts(page, catalog).geoIntro;
      assertDatePanel(intro, homeSlug, guests);
      if (city === "Sarasota") {
        assert.ok(home.amenities.includes("downtown"), homeSlug);
        assert.match(intro, /private pool/i);
        assert.match(intro, /require a drive/i);
      }
    }
  });
}

test("the historical Sarasota intro without a date-panel link fails the contract", () => {
  const oldIntro = "<p>Sarasota Luxe is a downtown Sarasota home with a private pool and screened lanai.</p>";
  assert.throws(() => assertDatePanel(oldIntro, "sarasota-luxe", 97), /date-panel link/);
});
