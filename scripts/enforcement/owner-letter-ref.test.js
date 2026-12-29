const { withTestMetricsCas } = require("./fixtures/metrics-cas-store");
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  OWNER_LEAD_CONTACTS_KEY,
  buildOwnerLeadContact
} = require("../../netlify/functions/_owner-lead-contacts");
const {
  OWNER_LEAD_FORM_NAME,
  buildOwnerLeadReceipt,
  formatOwnerLeadSummary,
  mergeOwnerLeadMetrics
} = require("../../netlify/functions/_owner-lead-metrics");
const {
  buildOwnerConfirmationEmail,
  buildInternalOwnerLeadNotifyEmail
} = require("../../netlify/functions/_owner-lead-confirmation");
const { buildNotificationContent } = require("../../netlify/functions/_owner-lead-notify");
const { handleSubmissionCreated } = require("../../netlify/functions/submission-created");

function ownerSubmitPayload(overrides = {}) {
  return {
    id: "submission-letter-1",
    created_at: "2026-11-29T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      name: "Pat Owner",
      email: "pat@example.com",
      phone: "941-555-0100",
      property_address: "12 Sarasota Key",
      listing_url: "https://airbnb.com/h/123",
      current_manager: "Self-managed",
      source_page_slug: "property-management",
      market: "florida-gulf-coast",
      lead_type: OWNER_LEAD_FORM_NAME,
      utm_source: "letter",
      utm_campaign: "batch2",
      ref: "abc234",
      ...overrides
    }
  };
}

function createContactStore() {
  const values = new Map();
  return {
    async get(key, options = {}) {
      if (!values.has(key)) return null;
      const value = values.get(key);
      if (options.type === "json") {
        return typeof value === "string" ? JSON.parse(value) : value;
      }
      return typeof value === "string" ? value : JSON.stringify(value);
    },
    async set(key, value) {
      values.set(key, value);
    },
    readContacts() {
      const raw = values.get(OWNER_LEAD_CONTACTS_KEY);
      if (raw == null) return null;
      return typeof raw === "string" ? JSON.parse(raw) : raw;
    }
  };
}

test("internal notify email prints Letter code from firstTouch.ref and owner ack excludes it", () => {
  const contact = buildOwnerLeadContact(ownerSubmitPayload());
  const internal = buildInternalOwnerLeadNotifyEmail(contact);
  assert.equal(internal.to, "info@seascape-vacations.com");
  assert.match(internal.text, /Letter code: abc234/);

  const withoutRef = buildInternalOwnerLeadNotifyEmail(buildOwnerLeadContact(ownerSubmitPayload({ ref: "" })));
  assert.match(withoutRef.text, /Letter code: \(none\)/);

  const junkRef = buildInternalOwnerLeadNotifyEmail({
    ...contact,
    firstTouch: { ...contact.firstTouch, ref: "owner@example.com\nBcc:evil" }
  });
  assert.match(junkRef.text, /Letter code: \(none\)/);
  assert.equal(junkRef.text.includes("Bcc:evil"), false);

  const ownerAck = buildOwnerConfirmationEmail(contact);
  assert.equal(ownerAck.text.includes("abc234"), false);
  assert.equal(ownerAck.text.includes("Letter code"), false);
});

test("submission-created keeps firstTouch.ref in contacts and sanitized metrics, never in success pings", async () => {
  let metricsBlob = null;
  const metricsStore = withTestMetricsCas({ async get() { return metricsBlob; }, async set(_k, v) { metricsBlob = v; } });
  const contactStore = createContactStore();
  const payload = ownerSubmitPayload();

  const response = await handleSubmissionCreated(
    { body: JSON.stringify({ payload }) },
    undefined,
    metricsStore,
    contactStore,
    async () => {},
    async () => ({ sent: false, reason: "test_skip" })
  );

  assert.equal(response.statusCode, 200);
  assert.ok(metricsBlob);
  const parsedMetrics = JSON.parse(metricsBlob);
  assert.equal(parsedMetrics.receipts[0].ref, "abc234");
  assert.equal(parsedMetrics.receipts[0].utmSource, "letter");
  assert.equal(parsedMetrics.receipts[0].utmCampaign, "batch2");
  assert.equal("email" in parsedMetrics.receipts[0], false);
  assert.equal("heardAboutPrompt" in parsedMetrics.receipts[0], false);

  const summary = formatOwnerLeadSummary(mergeOwnerLeadMetrics(null, buildOwnerLeadReceipt(payload)));
  assert.equal(summary.receipts[0].ref, "abc234");
  assert.equal(summary.receipts[0].utmSource, "letter");

  const stored = contactStore.readContacts().contacts[0];
  assert.equal(stored.firstTouch.ref, "abc234");
  assert.equal(stored.firstTouch.utm_source, "letter");
  assert.equal(stored.firstTouch.utm_campaign, "batch2");

  const ping = buildNotificationContent({ stored: true, submissionId: stored.submissionId, contact: stored });
  assert.equal(ping.includes("abc234"), false);
});
