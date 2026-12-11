const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const ownerLanding = fs.readFileSync(
  path.join(projectRoot, "src", "property-management", "index.njk"),
  "utf8"
);
const ownerData = require(path.join(projectRoot, "src", "_data", "seoPages.json")).owner;

test("owner hub restores the fee page and keeps pricing framed as tailored", () => {
  const feePage = ownerData.find((entry) => entry.slug === "vacation-rental-management-fees-florida");

  assert.ok(feePage, "owner fee page should exist");
  assert.equal(
    ownerLanding.includes("/property-management/vacation-rental-management-fees-florida/"),
    true,
    "owner hub should link to the fee page"
  );
  assert.ok(Array.isArray(feePage.proofStats) && feePage.proofStats.length >= 3, "fee page should expose proof stats");
  assert.equal(
    feePage.proofStats.some((stat) => stat.label === "Management pricing" && stat.value === "Tailored"),
    true,
    "fee page should explain pricing as tailored"
  );
  assert.equal(
    feePage.geoIntro.includes("Seascape Vacations charges most homes a 20% management fee on net rent, not gross."),
    true,
    "fee page GEO intro states the approved 20% management fee"
  );
  assert.equal(
    feePage.geoIntro.includes("A separate admin fee of $85 a month pays for booking and accounting software."),
    true,
    "fee page GEO intro states the approved admin fee"
  );
  assert.equal(
    feePage.geoIntro.includes("Seascape charges a share of your home's net rent, with a lower rate for homes that earn more."),
    false,
    "fee page GEO intro no longer uses the November 20 no-number passage"
  );
  assert.equal(
    feePage.benefits.includes("Clear breakdown of management fee, marketplace booking costs, and direct-booking savings"),
    false,
    "fee page should not promise owner savings from direct booking"
  );
  assert.equal(
    feePage.benefits.includes("Clear breakdown of management fees, booking-platform costs, card processing, and included services"),
    true,
    "fee page should separate unlike charges and services"
  );
  assert.equal(
    feePage.faqs.some((faq) => /fee|charge/i.test(faq.q)),
    true,
    "fee page should answer fee-comparison questions directly"
  );
});
