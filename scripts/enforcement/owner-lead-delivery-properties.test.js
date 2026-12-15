// Generated delivery schedules run through the real webhook handler. The model
// checks every rule on each storage write and send; a schedule passes when none
// breaks. A failure prints the seed, the shrunk schedule and its call trace: to
// replay it, pass that schedule to runSchedule in owner-lead-delivery-replays.
const fc = require("fast-check");
const test = require("node:test");
const { installOfflineGuards } = require("./owner-phone-lead-fixture");
const { OUTCOMES, runSchedule } = require("./owner-lead-delivery-model");

installOfflineGuards(test);

// Fixed so CI is repeatable. Set OWNER_LEAD_SEED or OWNER_LEAD_RUNS to explore.
const SEED = Number(process.env.OWNER_LEAD_SEED || 20261214);
const RUNS = Number(process.env.OWNER_LEAD_RUNS || 3000);

const worker = fc.nat({ max: 2 });
const stepAt = (at, outcomes) => fc.record({
  type: fc.constant("step"), worker, at: fc.constant(at), outcome: fc.constantFrom(...outcomes)
});
const redeliver = fc.constant({ type: "deliver" });

const anyEvent = fc.oneof(
  { weight: 1, arbitrary: redeliver },
  { weight: 1, arbitrary: fc.record({ type: fc.constant("advance"), seconds: fc.constantFrom(5, 61, 121) }) },
  { weight: 4, arbitrary: fc.oneof(...Object.entries(OUTCOMES).map(([at, outcomes]) => stepAt(at, outcomes))) }
);

// Overlapping deliveries whose sends fail cleanly and whose result writes are
// retried: the only way one worker can meet another worker's newer claim.
const overlapEvent = fc.oneof(
  { weight: 3, arbitrary: redeliver },
  { weight: 2, arbitrary: stepAt("token", ["fail", "hold"]) },
  { weight: 1, arbitrary: stepAt("send.internal", ["reject429", "hold"]) },
  { weight: 2, arbitrary: stepAt("result.write", ["lost", "fail"]) },
  { weight: 2, arbitrary: stepAt("end", ["ok"]) }
);

function holdsForEvery(event, maxLength) {
  const schedule = fc.record({ emailLead: fc.boolean(), events: fc.array(event, { maxLength, size: "max" }) });
  return fc.assert(fc.asyncProperty(schedule, async input => { await runSchedule(input); }), { seed: SEED, numRuns: RUNS });
}

test("no generated schedule breaks a delivery rule", () => holdsForEvery(anyEvent, 12));

test("no generated overlap of retried deliveries breaks a delivery rule", () => holdsForEvery(overlapEvent, 12));
