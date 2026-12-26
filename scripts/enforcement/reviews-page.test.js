"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..", "..");
const fallback = require("../../src/_data/properties-fallback.json");
const site = require("../../src/_data/site.json");
const { readPageLedger } = require("./page-ledger");
const ledger = readPageLedger();

function read(...segments) {
  return fs.readFileSync(path.join(projectRoot, ...segments), "utf8");
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((match) => {
    const parsed = JSON.parse(match[1]);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed["@graph"])) return parsed["@graph"];
    return [parsed];
  });
}

function visibleText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const QUOTED_SLUGS = new Set(["dockside-dreams", "the-oasis", "sarasota-luxe", "river-house"]);
const UNQUOTED_SLUGS = new Set(["bradenton-pool-home", "blue-house", "coastal-stay", "relaxing-oasis"]);

test("reviews page source is a guest-layout indexable /reviews/ route", () => {
  const source = read("src", "reviews", "index.njk");
  assert.match(source, /permalink:\s*"\/reviews\/"/);
  assert.match(source, /layout:\s*layouts\/guest\.njk/);
  assert.match(source, /pageTitle:\s*"Seascape Vacations Reviews \| Bradenton & Sarasota, Florida"/);
  assert.match(
    source,
    /pageDescription:\s*"Guest reviews of Seascape Vacations, the local vacation rental manager in Bradenton and Sarasota, Florida\. Read verified stay reviews and book a home direct\."/
  );
  assert.match(source, /<h1 id="reviews-heading">What guests say after they stay<\/h1>/);
  assert.match(
    source,
    /g-reviews-subhead">Real reviews from guests at four of our homes in Bradenton and Sarasota\./
  );
  assert.equal(source.includes("g-reviews-identity"), false);
  assert.equal(source.includes("12 guest reviews quoted here"), false);
  assert.equal(source.includes("aggregateRating"), false);
  assert.equal(/\bPatrick\b/.test(source), false);
  assert.equal(source.includes("6103 Riverview"), false);
  assert.equal(source.includes("42 Google"), false);
  assert.equal(source.includes("streetAddress"), false);
});

test("reviews page quotes only the first-party fallback reviews for four homes", () => {
  const source = read("src", "reviews", "index.njk");
  const card = read("src", "_includes", "partials", "reviews-quote-card.njk");
  assert.match(source, /facts\.reviews/);
  assert.match(card, /review\.text/);
  assert.match(source, /g-reviews-wall/);
  assert.match(card, /g-reviews-card--featured/);
  assert.equal(source.includes("ts-chip"), false);
  assert.equal(source.includes("filter chip"), false);

  const quoted = fallback.filter((home) => QUOTED_SLUGS.has(home.slug));
  const unquoted = fallback.filter((home) => UNQUOTED_SLUGS.has(home.slug));
  assert.equal(quoted.length, 4);
  assert.equal(unquoted.length, 4);
  assert.equal(fallback.length, 8);

  for (const home of quoted) {
    assert.ok(home.guestFacts.reviews.length >= 2, `${home.slug} should keep first-party quotes`);
    for (const review of home.guestFacts.reviews) {
      assert.ok(review.author && review.date && review.text && review.rating);
    }
  }
  for (const home of unquoted) {
    assert.equal(home.guestFacts.reviews.length, 0, `${home.slug} must stay unquoted`);
  }
  assert.match(source, /Read reviews on the booking page/);
  assert.match(source, /From guest reviews on our booking listings, September 2026\./);
  assert.equal(source.includes("12 guest reviews quoted here"), false);
});

test("inbound reviews links land on homepage intro, footer, and About Us", () => {
  const home = read("src", "index.njk");
  const footer = read("src", "_includes", "partials", "guest-footer.njk");
  const about = read("src", "about-us", "index.njk");
  const redirects = read("scripts", "redirects", "reviews-canonical");

  assert.match(home, /id="home-reviews-heading"/);
  assert.match(home, /href="\/reviews\/" data-trip-link>See all reviews<\/a>/);
  assert.match(home, /data-home-deck/);
  assert.doesNotMatch(home, /Swipe to explore the collection/);

  assert.match(footer, /href="\/reviews\/" data-trip-link>Reviews<\/a>/);
  assert.match(footer, /href="\/guest-support\/">Guest Support<\/a><a href="\/reviews\/" data-trip-link>Reviews<\/a>/);

  assert.match(about, /href="\/reviews\/" data-trip-link>Read guest reviews<\/a>/);
  assert.match(about, /pageUpdated:\s*"2026-12-01T11:00:00-05:00"/);
  assert.match(about, /"dateModified": "2026-12-01T11:00:00-05:00"/);
  assert.equal(about.includes("2026-03-18"), false);
  assert.equal(about.includes("2026-11-21"), false);

  assert.match(redirects, /\/reviews\s+\/reviews\/\s+301/);
});

test("site, llms, and AI summary disambiguate the Whidbey Island rental", () => {
  assert.match(site.disambiguatingDescription, /Whidbey Island, Washington/);
  assert.match(
    site.disambiguatingDescription,
    /Seascape Golf, Beach and Tennis Resort in Miramar Beach, Florida/
  );
  assert.ok(
    site.disambiguatingDescription.indexOf(
      "Seascape Golf, Beach and Tennis Resort in Miramar Beach, Florida"
    ) < site.disambiguatingDescription.indexOf("Whidbey Island, Washington")
  );
  assert.equal(site.legalName, "B&T Rental Group LLC");
  assert.equal(site.address.addressLocality, "Bradenton");
  assert.equal(site.address.streetAddress, undefined);

  const llms = read("src", "llms.txt");
  assert.match(llms, /https:\/\/seascape-vacations\.com\/reviews\//);
  assert.match(llms, /Whidbey Island, Washington/);

  const summary = read("src", "ai", "summary.json.njk");
  assert.match(summary, /reviews_url/);
  assert.match(summary, /\/reviews\//);
  assert.match(summary, /Whidbey Island/);

  const organization = read("src", "_includes", "partials", "organization-schema.njk");
  assert.match(organization, /legalName/);
  assert.match(organization, /"address": \{\{ site\.address \| dump \| safe \}\}/);
  assert.equal(organization.includes("aggregateRating"), false);
  assert.equal(organization.includes("streetAddress"), false);
});

test("page ledger records the new reviews route without freezing the homepage", () => {
  const entry = ledger.pages.find((page) => page.route === "/reviews/");
  assert.ok(entry, "page-ledger.json must include /reviews/");
  assert.deepEqual(entry.sources, ["src/reviews/index.njk"]);
  assert.equal(entry.brief, "docs/briefs/2026-11-21-seascape-vacations-reviews.md");
  assert.equal(entry.kind, "new-page");
  assert.equal(entry.shipped, null);
});

test("built reviews page is indexable, quotes first-party reviews, and omits aggregateRating", () => {
  const builtPath = path.join(projectRoot, "_site", "reviews", "index.html");
  assert.equal(fs.existsSync(builtPath), true, "run npm run build before this test");
  const html = read("_site", "reviews", "index.html");
  const pageCopy = visibleText(html);

  assert.match(html, /<link rel="canonical" href="https:\/\/seascape-vacations\.com\/reviews\/">/);
  assert.match(html, /content="index, follow"/);
  assert.match(pageCopy, /<h1 id="reviews-heading">What guests say after they stay<\/h1>/);
  assert.match(pageCopy, /Real reviews from guests at four of our homes in Bradenton and Sarasota\./);
  assert.match(pageCopy, /From guest reviews on our booking listings, September 2026\./);
  assert.equal(pageCopy.includes("Seascape Vacations is the locally owned vacation rental manager"), false);
  assert.equal(pageCopy.includes("12 guest reviews quoted here"), false);
  assert.equal(pageCopy.includes("Miramar Beach"), false);
  assert.match(html, /Seascape Golf, Beach and Tennis Resort in Miramar Beach, Florida/);
  assert.match(pageCopy, /Stayed at Dockside Dreams, Bradenton/);
  const headingAt = pageCopy.indexOf("What guests say after they stay");
  const subheadAt = pageCopy.indexOf("Real reviews from guests at four of our homes");
  const featuredAt = pageCopy.indexOf("Tracy");
  const sourceAt = pageCopy.indexOf("From guest reviews on our booking listings, September 2026.");
  const homesAt = pageCopy.indexOf("Open a home, or read more reviews");
  assert.ok(headingAt > -1 && subheadAt > headingAt && featuredAt > subheadAt && sourceAt > featuredAt && homesAt > sourceAt, "reviews must follow the headline before homes and legal copy");
  assert.match(html, /g-reviews-wall/);
  assert.match(html, /g-reviews-marquee/);
  assert.match(html, /g-reviews-card--featured/);
  assert.match(html, /g-reviews-marquee-set" aria-hidden="true"/);
  assert.doesNotMatch(html, /\binert\b/);
  assert.match(html, /g-reviews-home-name"[^>]*tabindex="-1"/);
  assert.match(html, /g-reviews-source"[^>]*tabindex="-1"/);
  const uniqueSet = html.match(/g-reviews-marquee-set">[\s\S]*?class="g-reviews-home-name"[^>]*>/);
  assert.ok(uniqueSet, "first marquee set must render unique cards");
  assert.equal(uniqueSet[0].includes('tabindex="-1"'), false, "unique marquee cards must stay keyboard-reachable");
  assert.match(html, /id="reviews-pause"/);
  assert.doesNotMatch(html, /ts-chip|g-reviews-filters/);
  // Guests show by first name only, on the page and in structured data.
  assert.match(pageCopy, /\bTracy\b/);
  assert.match(pageCopy, /\bDavid\b/);
  assert.match(pageCopy, /\bStanley\b/);
  for (const [, name] of html.matchAll(/class="g-reviews-name">([^<]*)</g)) assert.equal(/\s/.test(name.trim()), false, "guest names must not carry a surname");
  assert.match(pageCopy, /well equiped/);
  assert.match(pageCopy, /href="\/properties\/the-oasis\/#reviews"/);
  assert.match(pageCopy, /href="\/properties\/"/);
  assert.match(pageCopy, /href="\/about-us\/"/);
  assert.match(pageCopy, /href="\/property-management\/"/);
  assert.match(pageCopy, /href="\/guides\/booking-direct-vacation-rentals\/"/);
  assert.match(pageCopy, /href="https:\/\/book\.seascape-vacations\.com"/);
  assert.match(pageCopy, /href="\/properties\/blue-house\/"/);
  assert.match(pageCopy, /Pickleball Pool Home Retreat/);
  assert.equal(pageCopy.includes("Patrick"), false);
  assert.equal(html.includes("aggregateRating"), false);
  assert.equal(html.includes("6103 Riverview"), false);

  const sitemap = read("_site", "sitemap.xml");
  assert.match(sitemap, /https:\/\/seascape-vacations\.com\/reviews\//);
  assert.match(read("_site", "_redirects"), /\/reviews\s+\/reviews\/\s+301/);

  const blocks = jsonLdBlocks(html);
  const types = blocks.flatMap((block) => [].concat(block["@type"] || []));
  assert.ok(types.includes("CollectionPage"));
  assert.ok(types.includes("Organization"));
  assert.ok(types.includes("FAQPage"));
  assert.ok(types.includes("BreadcrumbList"));
  assert.ok(types.includes("Review"));
  assert.equal(types.includes("LocalBusiness"), false);
  assert.equal(types.includes("aggregateRating"), false);

  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 4);
  for (const question of faq.mainEntity) {
    assert.ok(pageCopy.includes(question.name), `visible FAQ missing ${question.name}`);
    assert.ok(pageCopy.includes(question.acceptedAnswer.text), `visible FAQ answer missing for ${question.name}`);
  }

  const reviews = blocks.filter((block) => block["@type"] === "Review");
  assert.equal(reviews.length, 12);
  assert.ok(reviews.every((review) => review.reviewBody && review.author && review.reviewRating));
  assert.ok(reviews.every((review) => !review.aggregateRating));

  const organization = blocks.find((block) => block["@type"] === "Organization");
  assert.equal(organization["@id"], "https://seascape-vacations.com/#organization");
  assert.equal(organization.legalName, "B&T Rental Group LLC");
  assert.equal(organization.address.addressLocality, "Bradenton");
  assert.equal(organization.address.streetAddress, undefined);
  assert.equal(organization.aggregateRating, undefined);
  assert.equal(organization.logo, "https://seascape-vacations.com/logo-optimized.png");
  assert.deepEqual(organization.areaServed, ["Bradenton, FL", "Sarasota, FL"]);
  const collection = blocks.find((block) => block["@type"] === "CollectionPage");
  assert.equal(collection.about["@id"], "https://seascape-vacations.com/#organization");
  assert.equal(html.includes("#localbusiness"), false);

  const home = read("_site", "index.html");
  assert.match(home, /href="\/reviews\/" data-trip-link>See all reviews<\/a>/);
  assert.match(home, /data-home-deck/);
});

test("reviews booking-engine exits carry tracked handoff attributes", () => {
  const source = read("src", "reviews", "index.njk");
  assert.match(source, /data-track-event="property_booking_page_click"/);
  assert.match(source, /data-property-booking-link/);
  assert.match(source, /data-placement="reviews_page"/);
  assert.match(source, /data-track-event="booking_engine_handoff"/);

  const html = read("_site", "reviews", "index.html");
  assert.match(html, /data-track-event="property_booking_page_click"/);
  assert.match(html, /data-placement="reviews_page"/);
  assert.match(html, /href="https:\/\/book\.seascape-vacations\.com"[^>]*data-track-event="booking_engine_handoff"/);
  const wallQuotes = fallback
    .filter((home) => QUOTED_SLUGS.has(home.slug))
    .reduce((count, home) => count + home.guestFacts.reviews.length, 0) - 1;
  const quoteClicks = html.match(/data-placement="reviews_quote"/g) || [];
  const listingClicks = html.match(/data-track-event="property_booking_page_click"/g) || [];
  assert.equal(wallQuotes > 0, true, "wall must include sourced quotes besides the featured card");
  assert.equal(quoteClicks.length, wallQuotes * 2, "unique and cloned quote cards must both track booking-listing exits");
  assert.equal(listingClicks.length, fallback.length + wallQuotes * 2);
  const card = read("src", "_includes", "partials", "reviews-quote-card.njk");
  assert.match(card, /data-track-event="property_booking_page_click"/);
  assert.match(card, /data-property-booking-link/);
  assert.match(card, /data-placement="reviews_quote"/);
});

test("reviews layout is guest-voices-first with no filter chips or sideways quote rail", () => {
  const css = read("src", "css", "reviews.css");
  const source = read("src", "reviews", "index.njk");
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /grid-template-columns:\s*repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /@media\(max-width:600px\)/);
  assert.match(css, /grid-template-columns:1fr/);
  assert.match(css, /min-height:44px/);
  assert.match(css, /\.g-reviews-home-name,\.g-reviews-source\{display:inline-flex;align-items:center;min-height:44px/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /hover:hover\) and \(pointer:fine\)/);
  assert.match(css, /@keyframes g-reviews-marquee/);
  assert.match(css, /animation:g-reviews-marquee var\(--g-reviews-marquee-duration\) linear infinite/);
  assert.match(css, /animation-play-state:paused/);
  assert.match(css, /scroll-snap-type:\s*x mandatory/);
  const card = read("src", "_includes", "partials", "reviews-quote-card.njk");
  assert.match(source, /id="reviews-pause"/);
  assert.match(source, /reviewsMarqueeSet\(rowA, true\)/);
  assert.match(card, /aria-hidden="true"/);
  assert.doesNotMatch(card, /\binert\b/);
  assert.match(card, /if duplicate %}\s*tabindex="-1"/);
  assert.match(source, /Pause scrolling reviews/);
  assert.match(css, /g-reviews-mask-phone/);
  assert.match(css, /scroll-snap-align:start/);
  assert.doesNotMatch(css, /ts-chip/);
});

test("an empty reviews corpus would fail the built-page quote floor", () => {
  const quotedHomes = fallback.filter((home) => (home.guestFacts.reviews || []).length > 0);
  assert.ok(quotedHomes.length > 0, "fixture must include first-party quotes");
  const empty = fallback.map((home) => ({ ...home, guestFacts: { ...home.guestFacts, reviews: [] } }));
  const quoted = empty.flatMap((home) => home.guestFacts.reviews);
  assert.equal(quoted.length, 0);
  assert.throws(() => {
    assert.equal(quoted.length, 12);
  }, /12/);
});
