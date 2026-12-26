const assert = require("node:assert/strict");
const { handleSubmissionCreated } = require("../../netlify/functions/submission-created");
const { sendOwnerLeadConfirmationEmails } = require("../../netlify/functions/_owner-lead-confirmation");
const { OWNER_LEAD_CONTACTS_KEY } = require("../../netlify/functions/_owner-lead-contacts");
const { OWNER_LEAD_FORM_NAME, OWNER_LEAD_METRICS_KEY } = require("../../netlify/functions/_owner-lead-metrics");
const { buildOwnerLeadDeliveryKey } = require("../../netlify/functions/_owner-lead-delivery");

const GRAPH_ENV = Object.freeze({
  MS_GRAPH_TENANT_ID: "synthetic-tenant",
  MS_GRAPH_CLIENT_ID: "synthetic-client",
  MS_GRAPH_CLIENT_SECRET: "synthetic-secret"
});
const INTERNAL_EMAIL = "info@seascape-vacations.com";

function installOfflineGuards(test) {
  let originalFetch;
  let unexpectedFetches;
  let originalRates;
  const rateNames = ["OWNER_LEAD_MAIL_RATE_LIMIT_PER_EMAIL_HOUR", "OWNER_LEAD_MAIL_RATE_LIMIT_GLOBAL_HOUR"];
  test.beforeEach(() => {
    originalFetch = global.fetch;
    unexpectedFetches = 0;
    global.fetch = async () => {
      unexpectedFetches += 1;
      throw new Error("Unexpected network access in synthetic owner-lead test");
    };
    originalRates = rateNames.map(name => process.env[name]);
    delete process.env[rateNames[0]];
    delete process.env[rateNames[1]];
  });
  test.afterEach(() => {
    global.fetch = originalFetch;
    rateNames.forEach((name, index) => {
      if (originalRates[index] === undefined) delete process.env[name];
      else process.env[name] = originalRates[index];
    });
    assert.equal(unexpectedFetches, 0, "all network transports must be injected");
  });
}

function memoryStore() {
  const values = new Map();
  const versions = new Map();
  return {
    values,
    async get(key, options = {}) {
      if (!values.has(key)) return null;
      return options.type === "json" ? JSON.parse(values.get(key)) : values.get(key);
    },
    async getWithMetadata(key, options = {}) {
      if (!values.has(key)) return null;
      return {
        data: options.type === "json" ? JSON.parse(values.get(key)) : values.get(key),
        etag: String(versions.get(key))
      };
    },
    async set(key, value, options = {}) {
      if (options.onlyIfNew && values.has(key)) return { modified: false };
      if (options.onlyIfMatch && options.onlyIfMatch !== String(versions.get(key))) return { modified: false };
      values.set(key, typeof value === "string" ? value : JSON.stringify(value));
      versions.set(key, (versions.get(key) || 0) + 1);
      return { modified: true, etag: String(versions.get(key)) };
    }
  };
}

function phonePayload(data = {}, extra = {}) {
  return {
    id: "synthetic-phone-1",
    created_at: "2026-12-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      name: "Synthetic Owner",
      phone_or_email: "941-555-0142",
      property_address: "123 Synthetic Test Street",
      event_name: "owner_form_submit",
      source_page_slug: "property-management",
      market: "florida-gulf-coast",
      referrer: "https://www.google.com/search?q=synthetic",
      utm_source: "google",
      utm_medium: "organic",
      utm_campaign: "synthetic",
      ref: "testabcd",
      ...data
    },
    ...extra
  };
}

function graphStub({ onToken, onSend } = {}) {
  const messages = [];
  const calls = [];
  let tokenCount = 0;
  return {
    messages,
    calls,
    async fetch(url, options) {
      calls.push({ url: String(url), method: options.method });
      if (String(url).endsWith("/oauth2/v2.0/token")) {
        tokenCount += 1;
        if (onToken) {
          const response = await onToken(tokenCount);
          if (response) return response;
        }
        return { ok: true, status: 200, async json() { return { access_token: "synthetic-token" }; } };
      }
      assert.match(String(url), /\/users\/info%40seascape-vacations\.com\/sendMail$/);
      const message = JSON.parse(options.body).message;
      messages.push(message);
      return onSend ? await onSend(message, messages.length) : { ok: true, status: 202 };
    }
  };
}

function fixture({ graph = graphStub(), env = GRAPH_ENV, contacts = memoryStore(), metrics = memoryStore() } = {}) {
  const notifications = [];
  const results = [];
  const sender = async (contact, delivery) => {
    const captured = await contacts.get(OWNER_LEAD_CONTACTS_KEY, { type: "json" });
    assert.ok(captured.contacts.some(row => row.submissionId === contact.submissionId), "capture precedes Graph");
    const result = await sendOwnerLeadConfirmationEmails(contact, graph.fetch, env, delivery);
    results.push(result);
    return result;
  };
  return {
    contacts, metrics, graph, notifications, results,
    invoke(payload = phonePayload(), send = sender) {
      return handleSubmissionCreated(
        { body: JSON.stringify({ payload }) }, undefined, metrics, contacts,
        async message => { notifications.push(message); }, send
      );
    },
    contact() { return contacts.get(OWNER_LEAD_CONTACTS_KEY, { type: "json" }).then(data => data?.contacts[0]); },
    delivery(id = "synthetic-phone-1") { return contacts.get(buildOwnerLeadDeliveryKey(id), { type: "json" }); },
    metric() { return metrics.get(OWNER_LEAD_METRICS_KEY, { type: "json" }); }
  };
}

function recipients(graph) {
  return graph.messages.map(message => message.toRecipients.map(row => row.emailAddress.address));
}

module.exports = {
  GRAPH_ENV, INTERNAL_EMAIL, OWNER_LEAD_CONTACTS_KEY, OWNER_LEAD_METRICS_KEY,
  buildOwnerLeadDeliveryKey, installOfflineGuards, memoryStore, phonePayload,
  graphStub, fixture, recipients
};
