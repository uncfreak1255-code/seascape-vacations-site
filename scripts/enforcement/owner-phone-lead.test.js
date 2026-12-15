const test = require("node:test");
const assert = require("node:assert/strict");
const { sendOwnerLeadConfirmationEmails } = require("../../netlify/functions/_owner-lead-confirmation");
const { assertOwnerLeadMailAllowed, buildRateBucketKey, hourBucket } = require("../../netlify/functions/_owner-lead-abuse");
const {
  GRAPH_ENV, INTERNAL_EMAIL, OWNER_LEAD_CONTACTS_KEY,
  installOfflineGuards, memoryStore, phonePayload, graphStub, fixture, recipients
} = require("./owner-phone-lead-fixture");

installOfflineGuards(test);

for (const [label, contactFields] of [
  ["no-JavaScript combined contact", { phone_or_email: "941-555-0142" }],
  ["explicit phone contact", { phone_or_email: "", phone: "941-555-0142", email: "" }]
]) {
  test(`${label}: capture and notify internally once without owner email or PII in metrics`, async () => {
    const f = fixture();
    const payload = phonePayload(contactFields);
    const first = await f.invoke(payload);
    const second = await f.invoke(payload);
    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);
    assert.deepEqual(recipients(f.graph), [[INTERNAL_EMAIL]]);
    assert.equal(f.notifications.length, 1);
    assert.equal(f.results.length, 1);
    assert.equal(f.results[0].sent, true);
    assert.equal(f.results[0].ownerSent, false);
    assert.equal(f.results[0].internalSent, true);
    const contact = await f.contact();
    assert.equal(contact.phone, "941-555-0142");
    assert.equal(contact.email, "");
    assert.equal(contact.confirmationOwnerSent, false);
    assert.equal(contact.confirmationInternalSent, true);
    assert.equal(contact.firstTouch.ref, "testabcd");
    assert.equal(contact.firstTouch.utm_source, "google");
    const delivery = await f.delivery();
    assert.equal(delivery.ownerSent, false);
    assert.equal(delivery.internalSent, true);
    assert.equal(delivery.ownerStatus, "skipped");
    assert.equal(delivery.deliveryStatus, "sent");
    const metric = await f.metric();
    assert.equal(metric.totalSubmissions, 1);
    assert.equal(metric.receipts.length, 1);
    assert.equal(metric.receipts[0].sourcePageSlug, "property-management");
    assert.equal(metric.receipts[0].market, "florida-gulf-coast");
    assert.doesNotMatch(JSON.stringify(metric), /941-555-0142|Synthetic Owner|123 Synthetic Test Street/);
    assert.doesNotMatch(f.graph.messages[0].body.content, /owner was sent a confirmation/i);
    assert.match(f.graph.messages[0].body.content, /941-555-0142/);
    assert.equal(f.graph.messages[0].replyTo[0].emailAddress.address, INTERNAL_EMAIL);
  });
}

test("invalid email alongside a valid phone never becomes owner recipient or reply-to", async () => {
  const graph = graphStub();
  const result = await sendOwnerLeadConfirmationEmails({
    submissionId: "synthetic-invalid-email", name: "Synthetic Owner",
    email: "not-an-email", phone: "941-555-0142"
  }, graph.fetch, GRAPH_ENV);
  assert.equal(result.sent, true);
  assert.equal(result.ownerSent, false);
  assert.equal(result.internalSent, true);
  assert.deepEqual(recipients(graph), [[INTERNAL_EMAIL]]);
  assert.equal(graph.messages[0].replyTo[0].emailAddress.address, INTERNAL_EMAIL);
});

test("email submissions retain owner acknowledgement then internal notification", async () => {
  const f = fixture();
  await f.invoke(phonePayload({ phone_or_email: "owner@example.com" }));
  await f.invoke(phonePayload({ phone_or_email: "owner@example.com" }));
  assert.deepEqual(recipients(f.graph), [["owner@example.com"], [INTERNAL_EMAIL]]);
  assert.equal(f.results[0].ownerSent, true);
  assert.equal(f.results[0].internalSent, true);
  assert.equal((await f.contact()).confirmationOwnerSent, true);
  assert.equal((await f.metric()).totalSubmissions, 1);
});

test("concurrent phone-only webhooks do not duplicate the internal notification", async () => {
  let enteredSend;
  const entered = new Promise(resolve => { enteredSend = resolve; });
  let finishSend;
  const finish = new Promise(resolve => { finishSend = resolve; });
  const graph = graphStub({ onSend: async () => {
    enteredSend();
    await finish;
    return { ok: true, status: 202 };
  } });
  const f = fixture({ graph });
  const first = f.invoke();
  // Race against completion too, so the broken email-only handler fails promptly.
  await Promise.race([entered, first]);
  try {
    assert.equal(graph.messages.length, 1);
    const overlapping = await f.invoke();
    assert.equal(overlapping.statusCode, 503);
    assert.equal(JSON.parse(overlapping.body).confirmation.reason, "in_flight");
    assert.equal(graph.messages.length, 1);
  } finally { finishSend(); }
  assert.equal((await first).statusCode, 200);
  assert.equal((await f.invoke()).statusCode, 200);
  assert.equal(graph.messages.length, 1);
  assert.equal((await f.contact()).confirmationOwnerSent, false);
});

test("phone-only rate reservations share the global cap without a fake email bucket", async () => {
  const store = memoryStore();
  const env = { OWNER_LEAD_MAIL_RATE_LIMIT_PER_EMAIL_HOUR: "1", OWNER_LEAD_MAIL_RATE_LIMIT_GLOBAL_HOUR: "2" };
  assert.equal((await assertOwnerLeadMailAllowed(store, "", env, { submissionId: "unqualified" })).allowed, false);
  const options = { submissionId: "synthetic-a", internalOnly: true };
  assert.equal((await assertOwnerLeadMailAllowed(store, "", env, options)).allowed, true);
  assert.equal((await assertOwnerLeadMailAllowed(store, "", env, options)).reserved, true);
  assert.equal((await assertOwnerLeadMailAllowed(store, "", env, { submissionId: "synthetic-b", internalOnly: true })).allowed, true);
  const limited = await assertOwnerLeadMailAllowed(store, "", env, { submissionId: "synthetic-c", internalOnly: true });
  assert.equal(limited.allowed, false);
  assert.equal(limited.scope, "global");
  const bucket = await store.get(buildRateBucketKey(hourBucket()), { type: "json" });
  assert.equal(bucket.globalCount, 2);
  assert.deepEqual(bucket.emailCounts, {});
  assert.equal(Object.keys(bucket.submissions).length, 2);
});

test("concurrent internal-only rate reservations cannot exceed the global cap", async () => {
  const store = memoryStore();
  const env = { OWNER_LEAD_MAIL_RATE_LIMIT_GLOBAL_HOUR: "1" };
  const results = await Promise.all(["synthetic-a", "synthetic-b"].map(submissionId =>
    assertOwnerLeadMailAllowed(store, "", env, { submissionId, internalOnly: true })
  ));
  assert.equal(results.filter(result => result.allowed).length, 1);
  assert.equal(results.find(result => !result.allowed).scope, "global");
});

test("malformed and blank contacts, guest forms, and telemetry cannot trigger Graph", async () => {
  for (const payload of [
    phonePayload({ phone_or_email: "not a contact" }),
    phonePayload({ phone_or_email: "" }),
    phonePayload({ phone_or_email: "941-555-0142", event_name: "owner_form_start" }),
    phonePayload({}, { form_name: "email_capture" })
  ]) {
    const f = fixture();
    await f.invoke(payload);
    assert.equal(f.graph.calls.length, 0);
    assert.equal(f.notifications.length, 0);
    assert.equal(await f.contacts.get(OWNER_LEAD_CONTACTS_KEY), null);
  }
});

test("a metrics outage does not stop phone lead capture or internal delivery", async () => {
  const metrics = { async get() { throw new Error("synthetic metrics outage"); }, async set() { throw new Error("unexpected write"); } };
  const f = fixture({ metrics });
  const response = await f.invoke();
  assert.equal(response.statusCode, 200);
  assert.equal(JSON.parse(response.body).stored, false);
  assert.equal((await f.contact()).phone, "941-555-0142");
  assert.deepEqual(recipients(f.graph), [[INTERNAL_EMAIL]]);
});

test("missing Graph configuration keeps the lead and reports no fabricated delivery", async () => {
  const f = fixture({ env: {} });
  const response = await f.invoke();
  assert.equal(response.statusCode, 200);
  assert.equal(f.graph.calls.length, 0);
  assert.equal(f.notifications.length, 1);
  assert.equal((await f.contact()).phone, "941-555-0142");
  assert.equal(JSON.parse(response.body).confirmation.sent, false);
  assert.match(JSON.parse(response.body).confirmation.reason, /^missing_env:/);
  const delivery = await f.delivery();
  assert.equal(delivery.ownerSent, false);
  assert.equal(delivery.internalSent, false);
  assert.notEqual(delivery.deliveryStatus, "sent");
});
