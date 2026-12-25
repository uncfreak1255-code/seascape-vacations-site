const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { readPageLedger } = require("./page-ledger");

const projectRoot = path.resolve(__dirname, "..", "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(projectRoot, rel), "utf8"));

const DIRECTIONS = ["up", "flat", "down"];
const BANDS = ["none", "small", "large"];
const REQUIRED = ["route", "metric", "direction", "band", "baselineRef", "why"];

function assertPredictions(ledger, doc) {
  if (!doc || !Array.isArray(doc.predictions)) {
    throw new Error("page-ledger-predictions.json predictions array is required");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(doc.written || "")) {
    throw new Error("page-ledger-predictions.json needs a written date");
  }
  const routes = new Set(ledger.pages.map((page) => page.route));
  const seen = new Set();
  for (const p of doc.predictions) {
    for (const field of REQUIRED) {
      if (typeof p[field] !== "string" || !p[field].trim()) {
        throw new Error(`prediction ${p.route || "?"} is missing ${field}`);
      }
    }
    if (!routes.has(p.route)) throw new Error(`prediction ${p.route} has no page-ledger entry`);
    if (seen.has(p.route)) throw new Error(`prediction ${p.route} is listed twice`);
    seen.add(p.route);
    for (const rule of [p, p.secondary].filter(Boolean)) {
      if (!DIRECTIONS.includes(rule.direction)) throw new Error(`prediction ${p.route} has direction ${rule.direction}`);
      if (!BANDS.includes(rule.band)) throw new Error(`prediction ${p.route} has band ${rule.band}`);
    }
    if (typeof p.earlyReadSeen !== "boolean") throw new Error(`prediction ${p.route} needs earlyReadSeen`);
  }
}

test("page-ledger names its predictions file and every prediction is well formed", () => {
  const ledger = readPageLedger();
  assert.equal(ledger.predictionsFile, "docs/status/page-ledger-predictions.json");
  assertPredictions(ledger, read(ledger.predictionsFile));
});

test("predictions fail closed on an unknown route, a bad band or a missing field", () => {
  const ledger = { pages: [{ route: "/a/" }] };
  const good = { route: "/a/", metric: "gsc-clicks", direction: "up", band: "small", baselineRef: "m-1", why: "x", earlyReadSeen: false };
  assert.doesNotThrow(() => assertPredictions(ledger, { written: "2026-12-10", predictions: [good] }));
  assert.throws(() => assertPredictions(ledger, { written: "2026-12-10", predictions: [{ ...good, route: "/b/" }] }), /no page-ledger entry/);
  assert.throws(() => assertPredictions(ledger, { written: "2026-12-10", predictions: [{ ...good, band: "huge" }] }), /band huge/);
  assert.throws(() => assertPredictions(ledger, { written: "2026-12-10", predictions: [{ ...good, why: "" }] }), /missing why/);
  assert.throws(() => assertPredictions(ledger, { written: "2026-12-10", predictions: [good, good] }), /listed twice/);
  assert.throws(() => assertPredictions(ledger, { predictions: [good] }), /written date/);
});

module.exports = { assertPredictions };
