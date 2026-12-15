// Deterministic simulation of owner-lead delivery: the real webhook handler and
// Graph mail code, with every storage call and mail send paused until a plain
// data schedule says which worker goes next and how that call ends.
const assert = require("node:assert/strict");
const { mock } = require("node:test");
const { handleSubmissionCreated } = require("../../netlify/functions/submission-created");
const { sendOwnerLeadConfirmationEmails } = require("../../netlify/functions/_owner-lead-confirmation");
const { GRAPH_ENV, INTERNAL_EMAIL, buildOwnerLeadDeliveryKey, memoryStore, phonePayload } = require("./owner-phone-lead-fixture");

const SUBMISSION_ID = "synthetic-phone-1";
const DELIVERY_KEY = buildOwnerLeadDeliveryKey(SUBMISSION_ID);
const START_MS = Date.parse("2026-12-14T12:00:00.000Z");
// Netlify's synchronous function limit. It is below the 120s claim lease, which
// is what stops a paused sender from outliving its own claim.
const FUNCTION_LIMIT_MS = 60000;
const MAX_CALLS_PER_DELIVERY = 100;

// Where a step stops a worker, and how the call waiting there may end.
// lost: it took effect but the caller saw an error. crash: the worker dies.
const READ = ["fail", "hold", "crash"];
const WRITE = ["fail", "lost", "hold", "crash"];
const SEND = ["reject400", "reject429", "reject503", "fail", "lost", "hold", "crash"];
const OUTCOMES = {
  "contacts.read": READ,
  "rate.read": READ,
  "rate.write": WRITE,
  "capture.write": WRITE,
  "delivery.read": READ,
  "claim.write": WRITE,
  token: ["reject429", "fail", "hold", "crash"],
  "send.owner": SEND,
  "send.internal": SEND,
  "stamp.write": WRITE,
  "result.write": WRITE,
  end: ["ok"]
};

function storeCallKind(worker, key, verb, value) {
  if (key.startsWith("owner_lead_mail_rate/")) return `rate.${verb}`;
  if (key !== DELIVERY_KEY) {
    if (verb === "read") return "contacts.read";
    return worker.sends.owner + worker.sends.internal ? "stamp.write" : "capture.write";
  }
  if (verb === "read") return "delivery.read";
  return JSON.parse(value).deliveryStatus === "sending" ? "claim.write" : "result.write";
}

function createModel({ emailLead }) {
  const backing = memoryStore();
  const workers = [];
  const trace = [];
  const legs = { owner: newLeg(), internal: newLeg() };
  let claimant = null;
  let disturbed = false;
  let violation = null;

  // The handler catches errors from its calls, so a broken invariant is kept
  // here and raised by settle(), outside the code under test.
  function invariant(check) {
    try {
      check();
    } catch (error) {
      violation ??= error;
      throw error;
    }
  }

  function newLeg() {
    return { accepted: 0, calls: 0, ambiguous: false };
  }

  function storedDelivery() {
    const raw = backing.values.get(DELIVERY_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function checkDeliveryWrite(worker, before, after) {
    if (after.deliveryStatus === "sending") claimant = worker.id;
    for (const [flag, leg] of [["ownerSent", legs.owner], ["internalSent", legs.internal]]) {
      assert.ok(!before?.[flag] || after[flag], `${flag} was cleared after it was recorded`);
      assert.ok(!after[flag] || leg.accepted > 0, `${flag} recorded without an accepted send`);
    }
    if (before?.deliveryStatus === "sent") assert.equal(after.deliveryStatus, "sent", "sent is terminal");
    if (before?.deliveryStatus === "unknown") {
      assert.ok(["unknown", "sent"].includes(after.deliveryStatus), `unknown reopened as ${after.deliveryStatus}`);
    }
  }

  function checkSend(worker, name, leg) {
    assert.ok(emailLead || name === "internal", "a phone-only lead has no owner email to send");
    assert.equal(leg.accepted, 0, `${name} message sent again after it was accepted`);
    assert.equal(leg.ambiguous, false, `${name} message resent after an ambiguous outcome`);
    assert.equal(storedDelivery()?.deliveryStatus, "sending", `${name} message sent without a stored claim`);
    assert.equal(claimant, worker.id, `${name} message sent by a worker that does not hold the claim`);
    assert.equal(worker.sends[name], 0, `one delivery sent the ${name} message twice`);
  }

  function pause(worker, kind, apply) {
    worker.calls += 1;
    invariant(() => assert.ok(worker.calls <= MAX_CALLS_PER_DELIVERY, "one delivery made unbounded calls"));
    return new Promise((resolve, reject) => { worker.pending = { kind, apply, resolve, reject }; });
  }

  function workerStore(worker) {
    const call = (verb, method) => (key, ...args) => pause(worker, storeCallKind(worker, key, verb, args[0]), async () => {
      const before = key === DELIVERY_KEY && verb === "write" ? storedDelivery() : null;
      const result = await backing[method](key, ...args);
      if (key === DELIVERY_KEY && result?.modified) invariant(() => checkDeliveryWrite(worker, before, storedDelivery()));
      return result;
    });
    return { get: call("read", "get"), getWithMetadata: call("read", "getWithMetadata"), set: call("write", "set") };
  }

  function workerFetch(worker) {
    return (url, options) => {
      if (String(url).endsWith("/oauth2/v2.0/token")) {
        return pause(worker, "token", async () => ({ ok: true, status: 200, json: async () => ({ access_token: "synthetic" }) }));
      }
      const to = JSON.parse(options.body).message.toRecipients[0].emailAddress.address;
      const name = to === INTERNAL_EMAIL ? "internal" : "owner";
      const leg = legs[name];
      invariant(() => checkSend(worker, name, leg));
      leg.calls += 1;
      worker.sends[name] += 1;
      const pending = pause(worker, `send.${name}`, async () => { leg.accepted += 1; return { ok: true, status: 202 }; });
      worker.pending.leg = leg;
      return pending;
    };
  }

  // Only one worker is ever released at a time, so draining the microtask queue
  // brings it to its next paused call or to its response.
  async function settle(worker) {
    await new Promise(resolve => setImmediate(resolve));
    if (violation) throw violation;
    if (worker.error) throw worker.error;
    assert.ok(worker.done || worker.pending, "worker stalled outside a modelled call");
  }

  async function deliver() {
    const worker = { id: workers.length, startedAt: Date.now(), calls: 0, sends: { owner: 0, internal: 0 }, pending: null, done: false };
    workers.push(worker);
    const body = JSON.stringify({ payload: phonePayload(emailLead ? { phone_or_email: "", email: "owner@example.com" } : {}) });
    const store = workerStore(worker);
    handleSubmissionCreated({ body }, undefined, memoryStore(), store, async () => {},
      (contact, state) => sendOwnerLeadConfirmationEmails(contact, workerFetch(worker), GRAPH_ENV, state)
    ).then(
      response => { worker.done = true; worker.response = response; },
      error => { worker.done = true; worker.error = error; }
    );
    await settle(worker);
    return worker;
  }

  async function release(worker, outcome) {
    const { kind, apply, resolve, reject, leg } = worker.pending;
    worker.pending = null;
    trace.push(`worker ${worker.id}: ${kind} -> ${outcome}`);
    if (!["ok", "reject429", "reject400"].includes(outcome)) disturbed = true;
    if (leg && ["reject503", "fail", "lost", "crash"].includes(outcome)) leg.ambiguous = true;
    if (outcome === "crash") {
      // The request was already on the wire, so a killed sender may have sent.
      if (leg) await apply();
      worker.done = true;
      return;
    }
    if (outcome === "ok") resolve(await apply());
    else if (outcome.startsWith("reject")) resolve({ ok: false, status: Number(outcome.slice(6)) });
    else {
      if (outcome === "lost") await apply();
      reject(new Error(`synthetic ${outcome}`));
    }
    await settle(worker);
  }

  async function run(worker, until) {
    while (!worker.done && worker.pending.kind !== until) await release(worker, "ok");
  }

  async function advance(ms) {
    mock.timers.setTime(Date.now() + ms);
    trace.push(`clock +${ms / 1000}s`);
    for (const worker of workers) {
      if (!worker.done && Date.now() - worker.startedAt > FUNCTION_LIMIT_MS) await release(worker, "crash");
    }
  }

  async function apply(event) {
    if (event.type === "deliver") await deliver();
    else if (event.type === "advance") await advance(event.seconds * 1000);
    else {
      const live = workers.filter(worker => !worker.done);
      if (!live.length) return;
      const worker = live[event.worker % live.length];
      await run(worker, event.at);
      if (!worker.done && event.outcome !== "hold") await release(worker, event.outcome);
    }
  }

  // Storage and mail recover, leases lapse, and the webhook is redelivered.
  async function recover() {
    for (const worker of workers) await run(worker, "end");
    for (let delivery = 0; delivery < 2; delivery += 1) {
      await advance(121000);
      await run(await deliver(), "end");
    }
    const deliveryStatus = storedDelivery()?.deliveryStatus;
    const complete = legs.internal.accepted === 1 && (!emailLead || legs.owner.accepted === 1);
    if (deliveryStatus === "sent") assert.ok(complete, "sent recorded with a message missing");
    if (!disturbed) assert.ok(complete && deliveryStatus === "sent", `clean retries ended ${deliveryStatus}, not sent`);
  }

  return { apply, recover, trace, legs, storedDelivery };
}

async function runSchedule({ emailLead, events }) {
  mock.timers.enable({ apis: ["Date"], now: START_MS });
  const silenced = mock.method(console, "error", () => {});
  const model = createModel({ emailLead });
  try {
    await model.apply({ type: "deliver" });
    for (const event of events) await model.apply(event);
    await model.recover();
    return model;
  } catch (error) {
    const calls = `\nDelivery calls:\n  ${model.trace.join("\n  ")}`;
    error.message += calls;
    error.stack += calls; // test runners print the stack, which froze the old message
    throw error;
  } finally {
    silenced.mock.restore();
    mock.timers.reset();
  }
}

module.exports = { OUTCOMES, runSchedule };
