"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const catalog = require("../../src/_data/properties-fallback.json");
const { vacationer } = require("../../src/_data/seoPages.json");
const { applyStayFacts } = require("../../src/_data/stayFacts");

const page = vacationer.find((entry) => entry.slug === "bachelor-bachelorette-rentals-florida");

function capacityAnswer(properties) {
  return applyStayFacts(page, properties).faqs.find((faq) =>
    faq.question === "How many overnight guests can stay at each home?"
  ).answer;
}

function assertNamedCapacities(properties) {
  const oasis = properties.find((property) => property.slug === "the-oasis");
  const sarasota = properties.find((property) => property.slug === "sarasota-luxe");
  const answer = capacityAnswer(properties);
  assert.ok(answer.startsWith(
    `The Oasis sleeps ${oasis.guests} guests overnight. Sarasota Luxe sleeps ${sarasota.guests} guests overnight.`
  ), `each recommended home's overnight capacity must be explicit: ${answer}`);
  assert.doesNotMatch(answer, /Our homes sleep/i);
}

test("group stay FAQ names both homes without broadening the property-card list", () => {
  assert.ok(page, "party stay page must exist");
  assert.deepEqual(page.matchingProperties, ["the-oasis"]);
  const recommendation = page.faqs.find((faq) =>
    faq.question === "Which home fits our overnight group?"
  ).answer;
  assert.match(recommendation, /The Oasis/);
  assert.match(recommendation, /Sarasota Luxe/);
  assertNamedCapacities(catalog);
  assert.match(capacityAnswer(catalog), /Plan any party or event at a separate venue/);
});

test("group stay FAQ follows each home's catalog capacity independently", () => {
  for (const slug of ["the-oasis", "sarasota-luxe"]) {
    const changed = structuredClone(catalog);
    changed.find((property) => property.slug === slug).guests += 1;
    assertNamedCapacities(changed);
    assert.notEqual(capacityAnswer(changed), capacityAnswer(catalog));
  }
});
