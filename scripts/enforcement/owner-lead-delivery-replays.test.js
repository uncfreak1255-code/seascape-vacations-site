// Replays of delivery sequences that once sent the same message twice. Each
// runs the real webhook handler; the model checks every invariant on every call.
const assert = require("node:assert/strict");
const test = require("node:test");
const { claimOwnerLeadDelivery, writeOwnerLeadDeliveryState } = require("../../netlify/functions/_owner-lead-delivery");
const { buildOwnerLeadDeliveryKey, installOfflineGuards, memoryStore } = require("./owner-phone-lead-fixture");
const { runSchedule } = require("./owner-lead-delivery-model");

installOfflineGuards(test);

const redeliver = { type: "deliver" };
const leaseLapses = { type: "advance", seconds: 121 };
const step = (worker, at, outcome) => ({ type: "step", worker, at, outcome });

test("an unclear internal send is not repeated when the worker dies after the contact stamp", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [step(0, "send.internal", "lost"), step(0, "result.write", "crash")]
  });
  assert.deepEqual([model.legs.owner.calls, model.legs.internal.calls], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "unknown");
});

test("an unclear internal send is not repeated when every delivery-state write fails", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [step(0, "send.internal", "lost"), ...Array(10).fill(step(0, "result.write", "fail"))]
  });
  assert.deepEqual([model.legs.owner.calls, model.legs.internal.calls], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "unknown");
});

test("a retried result write cannot release another worker's claim", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [
      step(0, "token", "fail"),
      redeliver,
      step(0, "result.write", "lost"),
      step(1, "token", "hold"),
      step(0, "end", "ok"),
      redeliver,
      step(1, "end", "ok"),
      step(0, "end", "ok")
    ]
  });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("the fallback release cannot reopen another worker's claim", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [
      step(0, "send.internal", "reject429"),
      ...Array(4).fill(step(0, "result.write", "fail")),
      step(0, "result.write", "lost"),
      redeliver,
      step(1, "token", "hold"),
      step(0, "end", "ok"),
      redeliver,
      step(1, "end", "ok"),
      step(0, "end", "ok")
    ]
  });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("a rejected internal send recorded only on the contact is still retried once the lease lapses", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [step(0, "send.internal", "reject429"), step(0, "result.write", "crash"), leaseLapses, redeliver]
  });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("a claim stored despite a write error still sends each message once (#1259)", async () => {
  const model = await runSchedule({ emailLead: true, events: [step(0, "claim.write", "lost")] });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.deepEqual([model.legs.owner.calls, model.legs.internal.calls], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("a last claim write stored despite an error still sends each message once (#1259)", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [...Array(4).fill(step(0, "claim.write", "fail")), step(0, "claim.write", "lost")]
  });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.deepEqual([model.legs.owner.calls, model.legs.internal.calls], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("a claim stored despite an error is still found when the last reread fails (#1259)", async () => {
  const model = await runSchedule({
    emailLead: true,
    events: [...Array(3).fill(step(0, "claim.write", "fail")), step(0, "claim.write", "lost"), step(0, "delivery.read", "fail")]
  });
  assert.deepEqual([model.legs.owner.accepted, model.legs.internal.accepted], [1, 1]);
  assert.deepEqual([model.legs.owner.calls, model.legs.internal.calls], [1, 1]);
  assert.equal(model.storedDelivery().deliveryStatus, "sent");
});

test("a live claim held by another worker is still refused", async () => {
  const store = memoryStore();
  const first = await claimOwnerLeadDelivery(store, "held");
  assert.equal(first.claimed, true);
  const second = await claimOwnerLeadDelivery(store, "held");
  assert.equal(second.claimed, false);
  assert.equal(second.reason, "in_flight");
});

test("an expired claim stored before claim ids existed is reclaimed and completes", async () => {
  const store = memoryStore();
  await store.set(buildOwnerLeadDeliveryKey("legacy"), JSON.stringify({
    ownerSent: true,
    internalSent: false,
    ownerStatus: "sent",
    internalStatus: "sending",
    remainingAttempt: false,
    deliveryStatus: "sending",
    updatedAt: "2026-12-01T12:00:00.000Z"
  }));
  const claim = await claimOwnerLeadDelivery(store, "legacy");
  assert.equal(claim.claimed, true);
  const written = await writeOwnerLeadDeliveryState(store, "legacy", {
    sent: true, ownerSent: true, internalSent: true, claimId: claim.state.claimId
  });
  assert.equal(written.state.deliveryStatus, "sent");
});
