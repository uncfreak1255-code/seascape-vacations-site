const test = require("node:test");
const assert = require("node:assert/strict");

const { buildOwnerLeadContact } = require("../../netlify/functions/_owner-lead-contacts");
const { OWNER_LEAD_FORM_NAME } = require("../../netlify/functions/_owner-lead-metrics");

const ownerSubmitPayload = (overrides = {}) => ({
  id: "submission-1",
  created_at: "2026-06-13T12:00:00.000Z",
  form_name: OWNER_LEAD_FORM_NAME,
  data: {
    name: "Pat Owner",
    email: "pat@example.com",
    phone: "941-555-0100",
    property_address: "12 Sarasota Key",
    listing_url: "https://airbnb.com/h/123",
    current_manager: "Self-managed",
    source_page_slug: "owner-fee-revenue-leak-benchmark-2026",
    ...overrides
  }
});

test("phone_or_email fallback routes email vs phone only when email and phone are empty", () => {
  const emailFallback = buildOwnerLeadContact(ownerSubmitPayload({
    email: "",
    phone: "",
    phone_or_email: "owner-fallback@example.com"
  }));
  assert.equal(emailFallback.email, "owner-fallback@example.com");
  assert.equal(emailFallback.phone, "");

  const phoneFallback = buildOwnerLeadContact(ownerSubmitPayload({
    email: "",
    phone: "",
    phone_or_email: "(941) 555-0199"
  }));
  assert.equal(phoneFallback.email, "");
  assert.equal(phoneFallback.phone, "(941) 555-0199");

  const explicitPreserved = buildOwnerLeadContact(ownerSubmitPayload({
    email: "explicit@example.com",
    phone: "",
    phone_or_email: "(941) 555-0199"
  }));
  assert.equal(explicitPreserved.email, "explicit@example.com");
  assert.equal(explicitPreserved.phone, "");

  const explicitWithBlankCombined = buildOwnerLeadContact(ownerSubmitPayload({
    email: "explicit@example.com",
    phone: "",
    phone_or_email: ""
  }));
  assert.equal(explicitWithBlankCombined.email, "explicit@example.com");

  const phoneOnlyContact = buildOwnerLeadContact({
    id: "submission-phone-only",
    created_at: "2026-06-13T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      name: "",
      email: "",
      phone: "",
      phone_or_email: "(941) 555-0188"
    }
  });
  assert.equal(phoneOnlyContact.phone, "(941) 555-0188");
  assert.equal(phoneOnlyContact.email, "");
});

test("malformed combined contact does not create an unreachable owner lead", () => {
  for (const phoneOrEmail of ["not-a-contact", ""]) {
    const invalid = buildOwnerLeadContact(ownerSubmitPayload({
      email: "",
      phone: "",
      phone_or_email: phoneOrEmail
    }));
    assert.equal(invalid, null);
  }
});
