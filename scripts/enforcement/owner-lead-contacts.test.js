const test = require("node:test");
const assert = require("node:assert/strict");

const {
  OWNER_LEAD_CONTACT_STORE_NAME,
  OWNER_LEAD_CONTACTS_KEY,
  buildOwnerLeadContact,
  mergeOwnerLeadContacts,
  getOwnerLeadContactBlobsConfig
} = require("../../netlify/functions/_owner-lead-contacts");
const {
  OWNER_LEAD_FORM_NAME,
  buildOwnerLeadReceipt,
  formatOwnerLeadSummary,
  mergeOwnerLeadMetrics
} = require("../../netlify/functions/_owner-lead-metrics");
const { handleSubmissionCreated } = require("../../netlify/functions/submission-created");
const {
  buildNotificationContent,
  notifyOwnerLead,
  sanitizeNotificationText
} = require("../../netlify/functions/_owner-lead-notify");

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
    market: "florida-gulf-coast",
    lead_type: "owner-revenue-teardown",
    ...overrides
  }
});

function patchConsoleMethod(methodName) {
  const original = console[methodName];
  const calls = [];
  console[methodName] = (...args) => {
    calls.push(args);
  };

  return {
    calls,
    restore() {
      console[methodName] = original;
    }
  };
}

function createContactStore(initialContacts = null) {
  const values = new Map();
  if (initialContacts != null) {
    values.set(
      OWNER_LEAD_CONTACTS_KEY,
      typeof initialContacts === "string" ? initialContacts : JSON.stringify(initialContacts)
    );
  }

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
    },
    _values: values
  };
}

test("owner lead contact captures full contact details on an owner form submit", () => {
  const contact = buildOwnerLeadContact(ownerSubmitPayload());

  assert.equal(contact.submissionId, "submission-1");
  assert.equal(contact.createdAt, "2026-06-13T12:00:00.000Z");
  assert.equal(contact.name, "Pat Owner");
  assert.equal(contact.email, "pat@example.com");
  assert.equal(contact.phone, "941-555-0100");
  assert.equal(contact.propertyAddress, "12 Sarasota Key");
  assert.equal(contact.listingUrl, "https://airbnb.com/h/123");
  assert.equal(contact.currentManager, "Self-managed");
  assert.equal(contact.sourcePageSlug, "owner-fee-revenue-leak-benchmark-2026");
  assert.equal(contact.market, "florida-gulf-coast");
});

test("one owner property field routes listing links and addresses to the existing contact fields", () => {
  const sourcePageSlug = "airbnb-management-services-sarasota";
  const samples = [
    ["https://www.airbnb.com/h/sample", "https://www.airbnb.com/h/sample"],
    ["vrbo.com/123", "https://vrbo.com/123"],
    ["123 Sample Avenue", ""],
  ];
  for (const [propertyAddress, listingUrl] of samples) {
    const contact = buildOwnerLeadContact(ownerSubmitPayload({
      property_address: propertyAddress,
      listing_url: "",
      source_page_slug: sourcePageSlug,
    }));
    assert.equal(contact.listingUrl, listingUrl);
    assert.equal(contact.propertyAddress, listingUrl ? "" : propertyAddress);
    assert.equal(contact.sourcePageSlug, sourcePageSlug);
  }
});

test("owner lead contact ignores non-owner forms", () => {
  assert.equal(
    buildOwnerLeadContact({ id: "x", form_name: "newsletter-signup", data: { email: "a@b.com" } }),
    null
  );
});

test("owner lead contact ignores non-submit funnel events (no PII for clicks/starts)", () => {
  assert.equal(
    buildOwnerLeadContact({
      id: "c1",
      form_name: OWNER_LEAD_FORM_NAME,
      data: { event_name: "owner_primary_cta_click", email: "a@b.com" }
    }),
    null
  );
});

test("owner lead contact ignores submits with no contact info", () => {
  assert.equal(
    buildOwnerLeadContact({
      id: "s1",
      form_name: OWNER_LEAD_FORM_NAME,
      data: { source_page_slug: "owner-fee-revenue-leak-benchmark-2026" }
    }),
    null
  );
});

test("owner lead contacts dedupe by submission id", () => {
  const contact = buildOwnerLeadContact(ownerSubmitPayload());
  const first = mergeOwnerLeadContacts(null, contact);
  const deduped = mergeOwnerLeadContacts(first, contact);

  assert.equal(first.contacts.length, 1);
  assert.equal(deduped.contacts.length, 1);
  assert.equal(deduped.totalContacts, 1);
});

test("submission-created writes full contact to the contact store and keeps PII out of the metrics store", async () => {
  let metricsBlob = null;
  const metricsStore = { async get() { return metricsBlob; }, async set(_k, v) { metricsBlob = v; } };
  const contactStore = createContactStore();
  const notifications = [];
  const notify = async (message) => { notifications.push(message); };

  const event = { body: JSON.stringify({ payload: ownerSubmitPayload({ utm_source: "letter", utm_campaign: "batch2", ref: "abc234" }) }) };
  const response = await handleSubmissionCreated(
    event,
    undefined,
    metricsStore,
    contactStore,
    notify,
    async () => ({ sent: false, reason: "test_skip" })
  );

  // The cross-repo metrics blob and public summary must NEVER carry PII or letter ref.
  assert.equal(metricsBlob.includes("pat@example.com"), false);
  assert.equal(metricsBlob.includes("Pat Owner"), false);
  assert.equal(metricsBlob.includes("941-555-0100"), false);
  assert.equal(metricsBlob.includes("abc234"), false);
  assert.equal(metricsBlob.includes('"ref"'), false);

  const summary = formatOwnerLeadSummary(mergeOwnerLeadMetrics(null, buildOwnerLeadReceipt(ownerSubmitPayload({ ref: "abc234" }))));
  assert.equal(JSON.stringify(summary).includes("abc234"), false);
  assert.equal(JSON.stringify(summary).includes('"ref"'), false);

  // The separate restricted contact store carries the full lead and letter ref.
  const parsedContacts = contactStore.readContacts();
  assert.equal(parsedContacts.contacts[0].submissionId, "submission-1");
  assert.equal(parsedContacts.contacts[0].email, "pat@example.com");
  assert.equal(parsedContacts.contacts[0].phone, "941-555-0100");
  assert.equal(parsedContacts.contacts[0].firstTouch.ref, "abc234");
  assert.equal(parsedContacts.contacts[0].firstTouch.utm_source, "letter");
  assert.equal(parsedContacts.contacts[0].firstTouch.utm_campaign, "batch2");

  // Success chat ping must never leak PII or letter ref.
  assert.equal(buildNotificationContent({ stored: true, submissionId: "submission-1", contact: parsedContacts.contacts[0] }).includes("abc234"), false);

  // A notification fired for the captured lead.
  assert.equal(notifications.length, 1);
  assert.equal(notifications[0].stored, true);
  assert.equal(notifications[0].contact.email, "pat@example.com");
  assert.equal(response.statusCode, 200);
});

test("submission-created notifies with the raw lead when the contact store write fails", async () => {
  const metricsStore = { async get() { return null; }, async set() {} };
  const failingContactStore = {
    async get() { return null; },
    async set() { throw new Error("contact blob write failed"); }
  };
  const notifications = [];
  const notify = async (message) => { notifications.push(message); };
  const errorLogs = patchConsoleMethod("error");

  try {
    const payload = { ...ownerSubmitPayload(), id: "submission-x" };
    const event = { body: JSON.stringify({ payload }) };
    const response = await handleSubmissionCreated(
      event,
      undefined,
      metricsStore,
      failingContactStore,
      notify,
      async () => ({ sent: false, reason: "test_skip" })
    );

    // The lead must NOT be silently dropped on a persistence failure.
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].stored, false);
    assert.ok(notifications[0].rawPayload, "raw payload included so the lead still reaches a human");
    assert.equal(notifications[0].contact.email, "pat@example.com");
    assert.equal(response.statusCode, 200);
    assert.deepEqual(errorLogs.calls, [[
      "owner_lead_contact_capture_failed",
      {
        submissionId: "submission-x",
        message: "contact blob write failed"
      }
    ]]);
  } finally {
    errorLogs.restore();
  }
});

test("owner lead contact blobs config reads explicit fallback credentials", () => {
  process.env.OWNER_LEAD_CONTACT_BLOBS_SITE_ID = "site-123";
  process.env.OWNER_LEAD_CONTACT_BLOBS_TOKEN = "token-abc";

  assert.deepEqual(getOwnerLeadContactBlobsConfig(), {
    name: OWNER_LEAD_CONTACT_STORE_NAME,
    siteID: "site-123",
    token: "token-abc"
  });

  delete process.env.OWNER_LEAD_CONTACT_BLOBS_SITE_ID;
  delete process.env.OWNER_LEAD_CONTACT_BLOBS_TOKEN;
});

// Regression: metrics-store resolution must not be able to drop the lead.
// If the metrics store cannot be resolved, contact capture + notify must already
// have run, and the handler must degrade gracefully instead of throwing.
test("submission-created captures the lead and notifies even when the metrics store cannot be resolved", async () => {
  const contactStore = createContactStore();
  const invalidMetricsStore = {}; // no get/set -> resolveWritableStore falls through to connectLambda(event) and throws
  const notifications = [];
  const notify = async (message) => { notifications.push(message); };
  const errorLogs = patchConsoleMethod("error");

  try {
    const payload = { ...ownerSubmitPayload(), id: "submission-resolve-fail" };
    const event = { body: JSON.stringify({ payload }) };
    const response = await handleSubmissionCreated(
      event,
      undefined,
      invalidMetricsStore,
      contactStore,
      notify,
      async () => ({ sent: false, reason: "test_skip" })
    );

    assert.equal(contactStore.readContacts().contacts[0].email, "pat@example.com");
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].stored, true);
    assert.equal(response.statusCode, 200);
    assert.equal(JSON.parse(response.body).reason, "metrics_write_failed");
    assert.equal(errorLogs.calls.length, 1);
    assert.equal(errorLogs.calls[0][0], "owner_lead_metrics_write_failed");
    assert.equal(errorLogs.calls[0][1].sourcePageSlug, "owner-fee-revenue-leak-benchmark-2026");
    assert.equal(errorLogs.calls[0][1].submissionId, "submission-resolve-fail");
    assert.match(errorLogs.calls[0][1].message, /type string|store\.get|undefined/);
  } finally {
    errorLogs.restore();
  }
});

test("submission-created logs when notify throws after a lead is captured", async () => {
  let metricsBlob = null;
  const metricsStore = { async get() { return metricsBlob; }, async set(_k, v) { metricsBlob = v; } };
  const contactStore = createContactStore();
  const errorLogs = patchConsoleMethod("error");

  try {
    const response = await handleSubmissionCreated(
      { body: JSON.stringify({ payload: { ...ownerSubmitPayload(), id: "submission-notify-throws" } }) },
      undefined,
      metricsStore,
      contactStore,
      async () => {
        throw new Error("notify transport blew up");
      },
      async () => ({ sent: false, reason: "test_skip" })
    );

    assert.equal(response.statusCode, 200);
    assert.deepEqual(errorLogs.calls, [[
      "owner_lead_notify_threw",
      {
        message: "notify transport blew up"
      }
    ]]);
  } finally {
    errorLogs.restore();
  }
});

// Regression: Netlify form webhooks are at-least-once. A re-delivered submission
// must not produce a second "new lead" notification.
test("submission-created does not re-notify when an already-captured submission is re-delivered", async () => {
  let metricsBlob = null;
  const contactStore = createContactStore();
  const metricsStore = { async get() { return metricsBlob; }, async set(_k, v) { metricsBlob = v; } };
  const notifications = [];
  const notify = async (message) => { notifications.push(message); };

  const event = { body: JSON.stringify({ payload: { ...ownerSubmitPayload(), id: "submission-redeliver" } }) };
  const skipConfirm = async () => ({ sent: false, reason: "test_skip" });
  await handleSubmissionCreated(event, undefined, metricsStore, contactStore, notify, skipConfirm);
  await handleSubmissionCreated(event, undefined, metricsStore, contactStore, notify, skipConfirm);

  assert.equal(contactStore.readContacts().contacts.length, 1);
  assert.equal(notifications.length, 1);
});

test("contact mutations refuse etag-less writes when metadata is supported", async () => {
  const {
    mutateOwnerLeadContacts,
    stampOwnerLeadConfirmationOnContact
  } = require("../../netlify/functions/_owner-lead-contacts");

  const values = new Map();
  const etags = new Map();
  let etagCounter = 1;
  const store = {
    async getWithMetadata(key, options = {}) {
      throw new Error("metadata unavailable");
    },
    async get(key, options = {}) {
      if (!values.has(key)) return null;
      const value = values.get(key);
      return options.type === "json"
        ? (typeof value === "string" ? JSON.parse(value) : value)
        : value;
    },
    async set(key, value, options = {}) {
      const exists = values.has(key);
      if (options.onlyIfNew && exists) return { modified: false };
      if (options.onlyIfMatch && etags.get(key) !== options.onlyIfMatch) return { modified: false };
      values.set(key, value);
      const etag = `etag-${etagCounter++}`;
      etags.set(key, etag);
      return { modified: true, etag };
    }
  };

  // Seed via a temporary metadata-capable write so the blob exists.
  const seedStore = {
    ...store,
    async getWithMetadata(key, options = {}) {
      if (!values.has(key)) return null;
      const data = await store.get(key, options);
      return { data, etag: etags.get(key) };
    }
  };
  await mutateOwnerLeadContacts(seedStore, () => ({
    totalContacts: 1,
    contacts: [{
      submissionId: "stamp-race",
      email: "pat@example.com",
      confirmationOwnerSent: true,
      confirmationInternalSent: true
    }],
    updatedAt: "2026-08-16T00:00:00.000Z"
  }));

  await assert.rejects(
    () => stampOwnerLeadConfirmationOnContact(store, "stamp-race", {
      ownerSent: true,
      internalSent: true
    }),
    /metadata unavailable|owner_lead_contacts/
  );

  const preserved = await store.get(OWNER_LEAD_CONTACTS_KEY, { type: "json" });
  assert.equal(preserved.contacts[0].confirmationOwnerSent, true);
  assert.equal(preserved.contacts[0].confirmationInternalSent, true);
});

// Regression: the freshly captured contact must never be evicted by the cap,
// even when its createdAt is older than the retained records.
test("merge never evicts the freshly captured contact even at the cap", () => {
  let metrics = null;
  for (let i = 0; i < 500; i++) {
    metrics = mergeOwnerLeadContacts(metrics, {
      submissionId: `old-${i}`,
      createdAt: `2027-01-01T00:00:${String(i % 60).padStart(2, "0")}.000Z`,
      email: `old${i}@example.com`
    });
  }
  const fresh = buildOwnerLeadContact({
    id: "REAL-NEW",
    created_at: "2026-06-13T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: { email: "reallead@example.com" }
  });
  const after = mergeOwnerLeadContacts(metrics, fresh);

  assert.equal(fresh.submissionId, "REAL-NEW");
  assert.ok(after.contacts.some((c) => c.submissionId === "REAL-NEW"), "fresh lead must survive eviction");
  assert.equal(after.contacts.length, 500);
});

// PII hygiene: the success notification must not leak contact details; the
// failure notification may carry recovery detail (the store has no copy then).
test("notification content omits PII on success and signals manual follow-up on failure", () => {
  const success = buildNotificationContent({ stored: true, submissionId: "s1", contact: { email: "pat@example.com" } });
  assert.equal(success.includes("pat@example.com"), false);

  const failure = buildNotificationContent({ stored: false, submissionId: "s1", contact: { email: "pat@example.com" }, error: "boom" });
  assert.equal(failure.toLowerCase().includes("manual"), true);
});

test("notification content strips mention and markdown control characters from failure text", () => {
  const failure = buildNotificationContent({
    stored: false,
    submissionId: "<@123>",
    contact: { email: "@everyone@example.com" },
    error: "**boom** <@&123> `oops`"
  });

  assert.equal(failure.includes("@everyone"), false);
  assert.equal(failure.includes("<@"), false);
  assert.equal(failure.includes("**"), false);
  assert.equal(failure.includes("`"), false);
  assert.match(failure, /\[at\]everyone\[at\]example.com/);
});

test("sanitizeNotificationText normalizes empty and long text for chat content", () => {
  assert.equal(sanitizeNotificationText(""), "unknown");
  assert.equal(sanitizeNotificationText(null), "unknown");
  assert.equal(sanitizeNotificationText("a".repeat(250)).length, 200);
});

test("owner lead notify is a safe no-op when no webhook is configured", async () => {
  delete process.env.OWNER_LEAD_NOTIFY_WEBHOOK_URL;
  const result = await notifyOwnerLead({ stored: true, submissionId: "s1", contact: {} });
  assert.deepEqual(result, { notified: false, reason: "not_configured" });
});

test("notify webhook body omits PII on success and carries the lead only on failure", async () => {
  process.env.OWNER_LEAD_NOTIFY_WEBHOOK_URL = "https://example.test/hook";
  const originalFetch = global.fetch;
  const bodies = [];
  global.fetch = async (_url, options) => {
    bodies.push(JSON.parse(options.body));
    return { ok: true, status: 204 };
  };

  try {
    await notifyOwnerLead({ stored: true, submissionId: "s1", contact: { email: "pat@example.com", phone: "x" } });
    await notifyOwnerLead({ stored: false, submissionId: "s2", contact: { email: "fail@example.com" }, rawPayload: { a: 1 } });
  } finally {
    global.fetch = originalFetch;
    delete process.env.OWNER_LEAD_NOTIFY_WEBHOOK_URL;
  }

  assert.equal("contact" in bodies[0], false);
  assert.equal("rawPayload" in bodies[0], false);
  assert.deepEqual(bodies[0].allowed_mentions, { parse: [] });
  assert.equal(JSON.stringify(bodies[0]).includes("pat@example.com"), false);
  assert.equal(bodies[1].contact.email, "fail@example.com");
  assert.ok(bodies[1].rawPayload);
  assert.deepEqual(bodies[1].allowed_mentions, { parse: [] });
});

test("owner lead notify logs failed webhook responses and thrown requests", async () => {
  process.env.OWNER_LEAD_NOTIFY_WEBHOOK_URL = "https://example.test/hook";
  const originalFetch = global.fetch;
  const errorLogs = patchConsoleMethod("error");
  let callCount = 0;
  global.fetch = async () => {
    callCount += 1;
    if (callCount === 1) {
      return { ok: false, status: 429 };
    }
    throw new Error("webhook network down");
  };

  try {
    const failedResponse = await notifyOwnerLead({ stored: true, submissionId: "s1", contact: {} });
    const thrownResponse = await notifyOwnerLead({ stored: true, submissionId: "s2", contact: {} });

    assert.deepEqual(failedResponse, { notified: false, status: 429 });
    assert.deepEqual(thrownResponse, { notified: false, reason: "request_failed" });
    assert.deepEqual(errorLogs.calls, [
      [
        "owner_lead_notify_request_failed",
        {
          status: 429,
          message: "Webhook request failed with status 429"
        }
      ],
      [
        "owner_lead_notify_request_failed",
        {
          message: "webhook network down"
        }
      ]
    ]);
  } finally {
    errorLogs.restore();
    global.fetch = originalFetch;
    delete process.env.OWNER_LEAD_NOTIFY_WEBHOOK_URL;
  }
});
