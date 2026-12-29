const test = require("node:test");
const assert = require("node:assert/strict");
const { featureMap, discover, checkCoverage, checkReport } = require("./feature-map");
const { readPageLedger, auditPages, checkReadback } = require("./page-ledger");

test("a linked comparison must be final and cover the same page and equal windows", () => {
  const row = { route: "/guides/shelling-guide-florida/" };
  const evidence = require("../../docs/status/shelling-2026-11-30-readback.json");
  checkReadback(row, evidence);
  assert.throws(() => checkReadback({ route: "/" }, evidence), /matching final/);
  for (const change of [{ dataState: "early" }, { after: { start: "2026-10-28", end: "2026-10-30" } }]) {
    assert.throws(() => checkReadback(row, { ...evidence, gscReadback: { ...evidence.gscReadback, ...change } }), /matching final/);
  }
});

test("replay #994: the published homepage at 9376072e lacked baseline and deadline", () => {
  const historical = { route: "/", pr: 994, shipped: "2026-11-17" };
  const audit = rows => auditPages(rows, "2026-12-29");
  assert.throws(() => audit([historical]), /baseline and verdict deadline/);
  const corrected = { ...historical, baseline: "m-9bc33e40cfbb0377", verdictDue: "2026-12-21" };
  const shared = { ...corrected, route: "/shared/", shipped: null, live: historical.shipped };
  const pending = { ...shared, route: "/waiting/", live: null };
  assert.deepEqual(audit([corrected, shared, pending]), { due: ["/", "/shared/"], unpublished: ["/waiting/"] });
  assert.throws(() => audit([{ ...corrected, verdict: "keep" }]), /dated verdict/);
  audit(readPageLedger().pages);
});

test("replay #1391: the Sarasota interim result cannot clear the later final deadline", () => {
  const row = { route: "/guides/sarasota-area-guide/", baseline: "Position about 42",
    shipped: "2026-11-19", verdictDue: "2026-11-30", finalVerdictDue: "2026-12-21",
    verdict: "keep-no-lift", verdictDate: "2026-11-29", verdictNote: "Watch the 50 line at the final." };
  assert.deepEqual(auditPages([row], "2026-12-20").due, []);
  assert.deepEqual(auditPages([row], "2026-12-21").due, [row.route]);
  assert.deepEqual(auditPages([{ ...row, verdictDate: "2026-12-21" }], "2026-12-29").due, []);
});

test("feature map covers every discovered desktop and phone case exactly once", () => {
  const cases = featureMap();
  const pairs = discover();
  checkCoverage(cases, pairs);
  const stale = new Map(cases);
  stale.delete(pairs[0].title);
  stale.set("obsolete journey", "booking.md");
  assert.throws(() => checkCoverage(stale, pairs), /Unmapped/);
  assert.throws(() => checkCoverage(cases, pairs.slice(1)), /Missing from browser/);
  assert.throws(() => checkCoverage(cases, pairs.concat(pairs[0])), /duplicate/);
});

test("green runner status cannot hide a missing, skipped, retried or uncleared journey", () => {
  const pair = { id: "x", title: "signup", target: "mobile-chromium", titlePath: ["signup"] };
  const attempt = { cleanup: "complete" };
  const result = { id: "x", targetId: pair.target, titlePath: pair.titlePath, status: "passed", attempts: [attempt] };
  const verify = results => checkReport([pair], { status: "passed", exitCode: 0, results });
  verify([result]);
  assert.throws(() => verify([]), /Missing results/);
  assert.throws(() => verify([result, result]), /repeated/);
  for (const defect of [{ status: "skipped" }, { attempts: [attempt, attempt] },
    { attempts: [{ cleanup: "failed" }] }, { targetId: "desktop-chromium" }]) {
    assert.throws(() => verify([{ ...result, ...defect }]), /signup/);
  }
});
