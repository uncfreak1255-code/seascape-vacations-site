const assert = require("node:assert/strict");
const test = require("node:test");
const ownerLanding = require("node:fs").readFileSync(
  require("node:path").join(__dirname, "../../src/property-management/index.njk"), "utf8"
);

test("owner hub introduces the team and work, then homes, fees and review", () => {
  const sections = ['owner-hub-why.njk', 'id="what-we-do"', 'id="homes"', 'owner-fee-section.njk', 'id="review"'];
  let previous = -1;
  for (const section of sections) {
    const index = ownerLanding.indexOf(section);
    assert.ok(index > previous, section + " missing or out of order");
    assert.equal(index, ownerLanding.lastIndexOf(section));
    previous = index;
  }
});

test("owner offer identifies who reads the request", () => {
  // The offer leads. Fees follow the portfolio.
  assert.match(ownerLanding, /homeCountWord.*two owners run it themselves/);
  assert.equal(ownerLanding.includes("Send us your listing. We send back a one-page review."), true);
  assert.equal(ownerLanding.includes("owner-fee-section.njk"), true);
  assert.match(ownerLanding, /Sawyer or Patrick reads your request/);
});
