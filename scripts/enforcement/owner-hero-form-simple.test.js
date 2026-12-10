const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const ownerLandingPath = path.join(projectRoot, "src", "property-management", "index.njk");

test("property-management hero owner form stays a 1-step 3-field request with direct call/text option", () => {
  const ownerLanding = fs.readFileSync(ownerLandingPath, "utf8");
  const ownerFields = fs.readFileSync(path.join(projectRoot, "src", "_includes", "partials", "owner-hero-fields.njk"), "utf8");
  assert.equal(ownerLanding.includes('{% include "partials/owner-hero-fields.njk" %}'), true);
  assert.equal(ownerFields.includes('name="property_address" autocomplete="street-address"'), true);
  assert.equal(ownerFields.includes('name="name" autocomplete="name"'), true);
  assert.equal(ownerFields.includes('name="phone_or_email" autocomplete="on" inputmode="text"'), true);
  assert.equal(ownerFields.includes("<span>Listing link or street address</span>"), true);
  assert.equal(ownerFields.includes("<span>Name</span>"), true);
  assert.equal(ownerFields.includes("<span>Phone or Email</span>"), true);
  assert.equal(ownerLanding.includes('<input type="hidden" name="email" value="">'), true);
  assert.equal(ownerLanding.includes('<input type="hidden" name="phone" value="">'), true);
  assert.equal(ownerLanding.includes("data-form-step="), false, "hero form should be 1-step without multi-step panels");
  assert.equal(ownerLanding.includes("partials/owner-form-steps.njk"), false, "hero form should not render step progress dots");
  assert.equal(ownerLanding.includes('name="submitter_authority"'), false, "hero form should stay 3-field without an authority checkbox");
  assert.equal(ownerLanding.includes('name="owner_statement"'), false, "hero form should stay 3-field without a statement upload");
  assert.match(
    ownerLanding,
    /<button class="g-button" type="submit" data-track-event="owner_primary_cta_click" data-page-slug="property-management" data-placement="hero-review-form">Get my review<\/button>/,
    "hero form submit button must preserve owner_primary_cta_click and hero-review-form placement"
  );
  assert.match(
    ownerLanding,
    /<a class="g-owner-hero-phone" href="tel:\+19417048545" data-track-event="owner_phone_click" data-page-slug="property-management" data-placement="hero-call-text">Prefer to call or text\? \(941\) 704-8545<\/a>/,
    "hero card must offer a visible direct call/text option"
  );
});
