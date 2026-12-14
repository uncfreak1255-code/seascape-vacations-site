const test = require("node:test");
const assert = require("node:assert/strict");
const { OWNER_LEAD_CLAIM_LEASE_MS } = require("../../netlify/functions/_owner-lead-delivery");
const {
  INTERNAL_EMAIL, OWNER_LEAD_CONTACTS_KEY, buildOwnerLeadDeliveryKey,
  installOfflineGuards, phonePayload, graphStub, fixture, recipients
} = require("./owner-phone-lead-fixture");

installOfflineGuards(test);

for (const failure of ["token-transport", "token-429", "send-429"]) {
  test(`phone-only ${failure} retries only the unsent internal message`, async () => {
    const graph = graphStub({
      onToken: async attempt => {
        if (attempt !== 1) return;
        if (failure === "token-transport") throw new Error("synthetic token outage");
        if (failure === "token-429") return { ok: false, status: 429 };
      },
      onSend: async (_message, attempt) => failure === "send-429" && attempt === 1
        ? { ok: false, status: 429 } : { ok: true, status: 202 }
    });
    const f = fixture({ graph });
    const first = await f.invoke();
    assert.equal(first.statusCode, 503);
    assert.equal(f.results[0].ownerSent, false);
    assert.equal((await f.invoke()).statusCode, 200);
    const completedAttempts = failure === "send-429" ? 2 : 1;
    assert.deepEqual(recipients(graph), Array.from({ length: completedAttempts }, () => [INTERNAL_EMAIL]));
    assert.equal((await f.contact()).confirmationOwnerSent, false);
    assert.equal((await f.delivery()).deliveryStatus, "sent");
    assert.equal((await f.metric()).totalSubmissions, 1);
    assert.equal((await f.invoke()).statusCode, 200);
    assert.equal(graph.messages.length, completedAttempts);
  });
}

for (const failure of ["transport", "http-500"]) {
  test(`ambiguous internal ${failure} stays frozen without a resend`, async () => {
    const graph = graphStub({ onSend: async () => {
      if (failure === "transport") throw new Error("synthetic send timeout");
      return { ok: false, status: 500 };
    } });
    const f = fixture({ graph });
    assert.equal((await f.invoke()).statusCode, 200);
    assert.equal(f.results[0].ambiguous, true);
    assert.equal((await f.delivery()).deliveryStatus, "unknown");
    assert.equal((await f.invoke()).statusCode, 200);
    assert.equal(graph.messages.length, 1);
    assert.equal((await f.delivery()).ownerSent, false);
    assert.equal((await f.delivery()).internalSent, false);
  });
}

for (const captureFailsOnRetry of [false, true]) {
  test(`accepted internal stamp repairs failed delivery persistence${captureFailsOnRetry ? " even when recapture fails" : ""}`, async () => {
    const f = fixture();
    const originalSet = f.contacts.set.bind(f.contacts);
    const deliveryKey = buildOwnerLeadDeliveryKey("synthetic-phone-1");
    let writes = 0;
    let failWrites = true;
    f.contacts.set = async (key, value, options) => {
      if (key === deliveryKey && ++writes > 1 && failWrites) throw new Error("synthetic delivery outage");
      return originalSet(key, value, options);
    };
    const first = await f.invoke();
    assert.equal(first.statusCode, 503);
    assert.equal(JSON.parse(first.body).confirmation.reason, "delivery_state_write_failed");
    assert.equal((await f.contact()).confirmationOwnerSent, false);
    assert.equal((await f.contact()).confirmationInternalSent, true);
    assert.equal(f.graph.messages.length, 1);
    failWrites = false;
    if (captureFailsOnRetry) {
      const originalMetadata = f.contacts.getWithMetadata.bind(f.contacts);
      f.contacts.getWithMetadata = async (key, options) => {
        if (key === OWNER_LEAD_CONTACTS_KEY) throw new Error("synthetic recapture outage");
        return originalMetadata(key, options);
      };
    }
    assert.equal((await f.invoke()).statusCode, 200);
    assert.equal(f.graph.messages.length, 1, "accepted internal message must not be repeated");
    const delivery = await f.delivery();
    assert.equal(delivery.ownerSent, false);
    assert.equal(delivery.internalSent, true);
    assert.equal(delivery.deliveryStatus, "sent");
  });
}

test("failed capture never invokes Graph", async () => {
  const contacts = {
    async get() { throw new Error("synthetic contact outage"); },
    async getWithMetadata() { throw new Error("synthetic contact outage"); },
    async set() { throw new Error("unexpected contact write"); }
  };
  const f = fixture({ contacts });
  const response = await f.invoke();
  assert.equal(response.statusCode, 503);
  assert.equal(f.graph.calls.length, 0);
  assert.equal(f.notifications[0].type, "owner_lead_capture_failed");
  assert.equal(f.notifications[0].contact.phone, "941-555-0142");
});

for (const stateName of ["live", "expired", "unknown"]) {
  test(`${stateName} phone-only claim with no accepted-send evidence never replays Graph`, async () => {
    const f = fixture();
    await f.contacts.set(buildOwnerLeadDeliveryKey("synthetic-phone-1"), JSON.stringify({
      ownerSent: false, internalSent: false, ownerStatus: "skipped",
      internalStatus: "sending", remainingAttempt: false,
      deliveryStatus: stateName === "unknown" ? "unknown" : "sending",
      updatedAt: new Date(Date.now() - (stateName === "expired" ? OWNER_LEAD_CLAIM_LEASE_MS + 1000 : 0)).toISOString()
    }));
    const response = await f.invoke();
    assert.equal(response.statusCode, stateName === "live" ? 503 : 200);
    assert.equal(f.graph.calls.length, 0);
    assert.equal((await f.delivery()).deliveryStatus, stateName === "live" ? "sending" : "unknown");
    assert.equal((await f.delivery()).ownerSent, false);
    assert.equal((await f.delivery()).internalSent, false);
  });
}

test("lost contact stamp and delivery writes retain the claim and freeze after its lease", async () => {
  const f = fixture();
  const originalSet = f.contacts.set.bind(f.contacts);
  const deliveryKey = buildOwnerLeadDeliveryKey("synthetic-phone-1");
  let writes = 0;
  let failWrites = true;
  f.contacts.set = async (key, value, options) => {
    if (failWrites && key === deliveryKey && ++writes > 1) throw new Error("synthetic delivery outage");
    if (failWrites && key === OWNER_LEAD_CONTACTS_KEY && JSON.parse(value).contacts.some(row => row.confirmationInternalSent)) {
      throw new Error("synthetic stamp outage");
    }
    return originalSet(key, value, options);
  };
  assert.equal((await f.invoke()).statusCode, 503);
  assert.equal((await f.invoke()).statusCode, 503);
  assert.equal(f.graph.messages.length, 1);
  const inFlight = await f.delivery();
  failWrites = false;
  await originalSet(deliveryKey, JSON.stringify({
    ...inFlight,
    updatedAt: new Date(Date.now() - OWNER_LEAD_CLAIM_LEASE_MS - 1000).toISOString()
  }));
  assert.equal((await f.invoke()).statusCode, 200);
  assert.equal((await f.delivery()).deliveryStatus, "unknown");
  assert.equal(f.graph.messages.length, 1);
});

test("unreadable sent-stamp evidence blocks a new internal send", async () => {
  const f = fixture();
  const originalGet = f.contacts.get.bind(f.contacts);
  f.contacts.get = async (key, options) => {
    if (key === OWNER_LEAD_CONTACTS_KEY) throw new Error("synthetic stamp read outage");
    return originalGet(key, options);
  };
  const response = await f.invoke();
  assert.equal(response.statusCode, 503);
  assert.equal(JSON.parse(response.body).confirmation.reason, "confirmation_stamp_unavailable");
  assert.equal(f.graph.calls.length, 0);
});

test("complete internal delivery blob needs no stamp read or second send", async () => {
  const f = fixture();
  await f.invoke();
  assert.equal(f.graph.messages.length, 1);
  const originalGet = f.contacts.get.bind(f.contacts);
  f.contacts.get = async (key, options) => {
    if (key === OWNER_LEAD_CONTACTS_KEY) throw new Error("synthetic stamp read outage");
    return originalGet(key, options);
  };
  assert.equal((await f.invoke()).statusCode, 200);
  assert.equal(f.graph.messages.length, 1);
});

test("legacy injected sent=true result cannot fabricate a phone-only owner email", async () => {
  const f = fixture();
  let sends = 0;
  const sender = async () => { sends += 1; return { sent: true, reason: "sent" }; };
  assert.equal((await f.invoke(phonePayload(), sender)).statusCode, 200);
  assert.equal((await f.invoke(phonePayload(), sender)).statusCode, 200);
  assert.equal(sends, 1);
  assert.equal((await f.contact()).confirmationOwnerSent, false);
  assert.equal((await f.delivery()).ownerSent, false);
  assert.equal((await f.delivery()).internalSent, true);
});

test("email partial-delivery retries preserve the already accepted owner message", async () => {
  const graph = graphStub({ onSend: async (_message, attempt) => attempt === 2
    ? { ok: false, status: 429 } : { ok: true, status: 202 }
  });
  const f = fixture({ graph });
  const payload = phonePayload({ phone_or_email: "owner@example.com" });
  assert.equal((await f.invoke(payload)).statusCode, 503);
  assert.equal((await f.invoke(payload)).statusCode, 200);
  assert.deepEqual(recipients(graph), [["owner@example.com"], [INTERNAL_EMAIL], [INTERNAL_EMAIL]]);
  assert.equal((await f.contact()).confirmationOwnerSent, true);
  assert.equal((await f.delivery()).internalSent, true);
});
