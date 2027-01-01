const assert = require("node:assert/strict");
const { assertNoUnsourcedPriceAdvantages, unsourcedPriceAdvantages } = require("../sourced-claims");

function assertMixedRateExpiry() {
  const mixedClaims = [
    {
      slug: "planted-mixed-rates",
      quote: "better rates",
      source: "https://example.test/paired-checkout-capture",
      expires: "2026-12-31"
    }
  ];
  const mixed = [{ slug: "planted-mixed-rates", intro: "better rates and premium rates" }];
  const beforeExpiry = new Date("2026-12-30T12:00:00Z");
  assert.throws(
    () => assertNoUnsourcedPriceAdvantages(mixed, mixedClaims, beforeExpiry),
    /src\/_data\/sourcedClaims\.json is missing a sourced-claim row for premium rates on planted-mixed-rates/
  );
  assert.equal(
    unsourcedPriceAdvantages(mixed, mixedClaims, beforeExpiry).map((hit) => `${hit.match}@${hit.slug}`).join(","),
    "premium rates@planted-mixed-rates"
  );
  assert.deepEqual(
    unsourcedPriceAdvantages(mixed, mixedClaims, new Date("2027-01-01T12:00:00Z")).map((hit) => hit.match).sort(),
    ["better rates", "premium rates"]
  );
}

module.exports = { assertMixedRateExpiry };
