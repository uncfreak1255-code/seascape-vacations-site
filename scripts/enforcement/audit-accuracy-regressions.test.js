const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const site = path.resolve(__dirname, "../../_site");
function readRoute(route) {
  return fs.readFileSync(path.join(site, route, "index.html"), "utf8");
}

function schemaNodes(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, source]) => {
      const node = JSON.parse(source);
      return node["@graph"] || [node];
    });
}

test("summer stay advice sends guests indoors when they hear thunder", () => {
  const html = readRoute("stays/summer-vacation-rentals-florida-gulf-coast");
  assert.match(html, /Head indoors when you hear thunder/);
  assert.doesNotMatch(html, /pool when the brief afternoon storm|use the pool or stay in during the rain|afternoons for the pool/);
});

test("wedding stay page offers overnight lodging and sends receptions to a separate venue", () => {
  const html = readRoute("stays/beach-wedding-vacation-rentals-florida");
  assert.equal(/after-party|keep celebrating after the ceremony|celebration keeps going after the ceremony/i.test(html), false,
    "a stay page with a no-parties policy must not advertise an on-site celebration");
  assert.match(html, /Book a separate venue for the ceremony and reception/);
  assert.match(html, /<p class="faq-answer">Parties and events are not permitted/);
  const faq = schemaNodes(html).find((node) => node["@type"] === "FAQPage");
  assert.match(faq.mainEntity.find(({ name }) => name === "Can I host the reception at the rental?").acceptedAnswer.text,
    /^Parties and events are not permitted/);
});

test("stay pages omit unsourced rating, drive-time and availability defaults", () => {
  const html = readRoute("stays/summer-vacation-rentals-florida-gulf-coast");
  assert.match(html, /Compare full checkout totals/);
  const highlights = html.match(/<div class="trust-chips"[^>]*>([\s\S]*?)<\/div>/)?.[1];
  assert.ok(highlights, "booking highlights must remain visible");
  assert.doesNotMatch(highlights, /Rated 5\.0|10-15 minutes to beaches/);
  const list = schemaNodes(html).find((node) => node["@type"] === "ItemList");
  const offers = list.itemListElement.flatMap(({ item }) => item.offers || []);
  assert.ok(offers.length, "list must still expose existing price offers");
  assert.ok(offers.every((offer) => !Object.hasOwn(offer, "availability")));
});

test("guide schema keeps one Article, one breadcrumb and a visible FAQ", () => {
  const html = readRoute("guides/bradenton-insider-guide");
  const nodes = schemaNodes(html);
  for (const type of ["Article", "BreadcrumbList", "FAQPage"]) {
    assert.equal(nodes.filter((node) => node["@type"] === type).length, 1);
  }
  assert.doesNotMatch(html, /const schemaData/);

  const beach = schemaNodes(readRoute("guides/bradenton-beach-area-guide"));
  const canonical = "https://seascape-vacations.com/guides/bradenton-beach-area-guide/";
  assert.equal(beach.find((node) => node["@type"] === "TouristDestination").url, canonical);
  assert.equal(beach.find((node) => node["@type"] === "BreadcrumbList").itemListElement.at(-1).item, canonical);
});

test("compiled legacy page aliases precede the catch-all redirect", () => {
  const rules = fs.readFileSync(path.join(site, "_redirects"), "utf8")
    .split("\n")
    .map((line) => line.trim().split(/\s+/));
  const wildcard = rules.findIndex(([from]) => from === "/pages/*");
  for (const [from, to] of [["/pages/blog", "/guides/"], ["/pages/about-us", "/about-us/"]]) {
    const index = rules.findIndex(([source]) => source === from);
    assert.ok(index >= 0 && index < wildcard, `${from} must precede /pages/*`);
    assert.equal(rules[index][1], to);
  }
});
