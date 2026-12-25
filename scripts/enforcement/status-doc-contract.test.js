const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { MAX_BYTES } = require("./check-staged-file-size");
const { uncitedAnalyticsLines } = require("./sync-next-batch-from-analytics-receipt");

const projectRoot = path.resolve(__dirname, "..", "..");
const allowedStatuses = [
  "blocked by freshness",
  "fresh but below threshold",
  "open next batch"
];

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), "utf8");
}

function matchAll(text, pattern) {
  return [...text.matchAll(pattern)];
}

test("next-batch declares exactly one allowed reread status and one concrete next move", () => {
  const nextBatch = read(path.join("docs", "status", "next-batch.md"));

  const statusMatches = matchAll(nextBatch, /^- Reread status:\s*`([^`]+)`\.\s*$/gm);
  assert.equal(statusMatches.length, 1, "next-batch should declare exactly one reread status");
  assert.ok(
    allowedStatuses.includes(statusMatches[0][1]),
    `reread status must be one of: ${allowedStatuses.join(", ")}`
  );

  const nextMoveMatches = matchAll(nextBatch, /^- Concrete next move:\s*(.+)$/gm);
  assert.equal(nextMoveMatches.length, 1, "next-batch should declare exactly one concrete next move");
  assert.match(nextMoveMatches[0][1], /\S/, "concrete next move should not be empty");
});

test("next-batch documents the only allowed reread statuses", () => {
  const nextBatch = read(path.join("docs", "status", "next-batch.md"));

  for (const status of allowedStatuses) {
    assert.equal(
      nextBatch.includes(`- \`${status}\``),
      true,
      `next-batch should document the allowed status "${status}"`
    );
  }
});

test("next-batch contract points updates through the analytics receipt sync script", () => {
  const nextBatch = read(path.join("docs", "status", "next-batch.md"));
  const syncScript = read(path.join("scripts", "enforcement", "sync-next-batch-from-analytics-receipt.js"));

  assert.equal(
    nextBatch.includes("sync-next-batch-from-analytics-receipt.js"),
    true,
    "next-batch should name the receipt sync script instead of inviting hand-written status updates"
  );
  assert.equal(
    syncScript.includes("receipt_type next_batch_decision"),
    true,
    "sync script should validate next_batch_decision receipts"
  );
});

test("the current analytics read is cited or explicitly marked historical and unverified", () => {
  const nextBatch = read("docs/status/next-batch.md");
  const activeRead = nextBatch.match(/## Latest Execution Read\n([\s\S]*?)\n## Likely Priorities/);
  assert.ok(activeRead, "next-batch should contain the active execution read");
  const cited = /^- Evidence for this read: \[Analytics receipt\]\(https:\/\/github\.com\/uncfreak1255-code\/seascape-analytics\/blob\/[a-f0-9]{40}\/docs\/status\/[A-Za-z0-9_.-]+\.json\)/m.test(activeRead[1]);
  // Preserve only the unchanged pre-existing unverified block; any later edit
  // must replace it with a sourced read instead of adding unsupported claims.
  const legacy = createHash("sha256").update(activeRead[1]).digest("hex") ===
    "827a5c38c2a8835525929b4c59c0f5ff4ab12da6b285f80303c8cbd2c8f2e146";
  assert.ok(cited || legacy, "a new analytics read needs a commit-pinned receipt");
  if (cited) assert.deepEqual(uncitedAnalyticsLines(activeRead[1]), [], "active analytics claims and tables must cite their receipt");
});

test("each active traffic claim and numeric metrics table has a receipt", () => {
  const url = `https://github.com/uncfreak1255-code/seascape-analytics/blob/${"a".repeat(40)}/docs/status/decision.json`;
  const cited = `[Analytics receipt](${url})`;
  assert.deepEqual(uncitedAnalyticsLines(`- Guide has 3 sessions. ${cited}\n\nCluster evidence ${cited}\n\n| cluster | sessions |\n|---|---:|\n| guide | 3 |`), []);
  assert.deepEqual(uncitedAnalyticsLines(`- Guide has 3 sessions. ${cited}\n- Another guide has 2 clicks.`), ["- Another guide has 2 clicks."]);
  assert.deepEqual(uncitedAnalyticsLines(`Cluster evidence\n\n| cluster | sessions |\n|---|---:|\n| guide | 3 |`), ["| cluster | sessions |"]);
});

test("next-batch warns near the staged-file size limit", (t) => {
  const remaining = MAX_BYTES - fs.statSync(path.join(projectRoot, "docs/status/next-batch.md")).size;
  if (remaining <= 500) {
    t.diagnostic(`next-batch.md is ${remaining} bytes from the staged-file limit; move dated detail to docs/status/next-batch-history.md`);
  }
});

function assertPageLedgerSplit(ledger, liveChecks, ledgerBytes, liveBytes, maxBytes) {
  if (!ledger || typeof ledger !== "object") {
    throw new Error("page-ledger.json is required");
  }
  if (!liveChecks || typeof liveChecks !== "object") {
    throw new Error("page-ledger-live-checks.json is required");
  }
  if (!ledger.liveChecksFile) {
    throw new Error("liveChecksFile is required");
  }
  if (Object.prototype.hasOwnProperty.call(ledger, "liveChecks")) {
    throw new Error("liveChecks must not live in page-ledger.json");
  }
  if (!Array.isArray(liveChecks.liveChecks) || liveChecks.liveChecks.length === 0) {
    throw new Error("liveChecks array is required");
  }
  if (!(ledgerBytes > 0) || ledgerBytes > maxBytes) {
    throw new Error(`page-ledger.json is ${ledgerBytes} bytes; limit is ${maxBytes}`);
  }
  if (!(liveBytes > 0) || liveBytes > maxBytes) {
    throw new Error(`page-ledger-live-checks.json is ${liveBytes} bytes; limit is ${maxBytes}`);
  }
}

test("page-ledger keeps ranking pages and liveChecks in separate files under the size limit", () => {
  const ledgerPath = path.join(projectRoot, "docs/status/page-ledger.json");
  const livePath = path.join(projectRoot, "docs/status/page-ledger-live-checks.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  const liveChecks = JSON.parse(fs.readFileSync(livePath, "utf8"));
  assertPageLedgerSplit(
    ledger,
    liveChecks,
    fs.statSync(ledgerPath).size,
    fs.statSync(livePath).size,
    MAX_BYTES
  );
  assert.equal(ledger.liveChecksFile, "docs/status/page-ledger-live-checks.json");
  assert.ok(Array.isArray(ledger.pages) && ledger.pages.length > 0);
});

test("an empty or merged page-ledger split fails closed", () => {
  assert.throws(() => assertPageLedgerSplit(null, { liveChecks: [{}] }, 1, 1, MAX_BYTES), /page-ledger.json is required/);
  assert.throws(() => assertPageLedgerSplit({}, null, 1, 1, MAX_BYTES), /page-ledger-live-checks.json is required/);
  assert.throws(
    () => assertPageLedgerSplit({ pages: [] }, { liveChecks: [{}] }, 1, 1, MAX_BYTES),
    /liveChecksFile is required/
  );
  assert.throws(
    () =>
      assertPageLedgerSplit(
        { liveChecksFile: "docs/status/page-ledger-live-checks.json", liveChecks: [] },
        { liveChecks: [{}] },
        1,
        1,
        MAX_BYTES
      ),
    /liveChecks must not live in page-ledger.json/
  );
  assert.throws(
    () =>
      assertPageLedgerSplit(
        { liveChecksFile: "docs/status/page-ledger-live-checks.json" },
        { liveChecks: [] },
        1,
        1,
        MAX_BYTES
      ),
    /liveChecks array is required/
  );
  assert.throws(
    () =>
      assertPageLedgerSplit(
        { liveChecksFile: "docs/status/page-ledger-live-checks.json" },
        { liveChecks: [{}] },
        MAX_BYTES + 1,
        1,
        MAX_BYTES
      ),
    /page-ledger.json is \d+ bytes/
  );
  assert.throws(
    () =>
      assertPageLedgerSplit(
        { liveChecksFile: "docs/status/page-ledger-live-checks.json" },
        { liveChecks: [{}] },
        0,
        1,
        MAX_BYTES
      ),
    /page-ledger.json is 0 bytes/
  );
});

function assertVerdictRows(doc) {
  if (!doc || !Array.isArray(doc.pages) || doc.pages.length === 0) {
    throw new Error("page-ledger-verdicts.json pages array is required");
  }
  for (const row of doc.pages) {
    if (!row.verdict || !/^\d{4}-\d{2}-\d{2}$/.test(row.verdictDate || "")) {
      throw new Error(`${row.route} has no written verdict; keep it in page-ledger.json`);
    }
    if (row.finalVerdictDue && row.verdictDate < row.finalVerdictDue) {
      throw new Error(`${row.route} still owes its final verdict; keep it in page-ledger.json`);
    }
  }
}

function readAllLedgerRows() {
  const ledger = JSON.parse(read("docs/status/page-ledger.json"));
  const closed = JSON.parse(read(ledger.verdictsFile));
  return { ...ledger, pages: [...ledger.pages, ...closed.pages] };
}

test("the verdicts file holds only rows whose final verdict is written", () => {
  const ledger = JSON.parse(read("docs/status/page-ledger.json"));
  assert.equal(ledger.verdictsFile, "docs/status/page-ledger-verdicts.json");
  assertVerdictRows(JSON.parse(read(ledger.verdictsFile)));

  const row = { route: "/a/", verdict: "keep", verdictDate: "2026-12-21", finalVerdictDue: "2026-12-21" };
  assert.doesNotThrow(() => assertVerdictRows({ pages: [row] }));
  assert.throws(() => assertVerdictRows({ pages: [] }), /pages array is required/);
  assert.throws(() => assertVerdictRows({ pages: [{ ...row, verdict: null }] }), /no written verdict/);
  assert.throws(() => assertVerdictRows({ pages: [{ ...row, verdictDate: "2026-11-29" }] }), /still owes its final verdict/);
});

const HELD_GUIDES = [
  {
    route: "/guides/best-time-visit-anna-maria-island/",
    source: "src/guides/best-time-visit-anna-maria-island.html"
  },
  {
    route: "/guides/anna-maria-island-weather/",
    source: "src/guides/anna-maria-island-weather.html"
  },
  {
    route: "/guides/anna-maria-island-vs-siesta-key/",
    source: "src/guides/anna-maria-island-vs-siesta-key.html"
  },
  {
    route: "/guides/shelling-guide-florida/",
    source: "src/guides/shelling-guide-florida.html"
  }
];

function assertHeldGuidesTrackedInLedger(ledger, requiredGuides) {
  if (!ledger || !Array.isArray(ledger.pages) || ledger.pages.length === 0) {
    throw new Error("page-ledger.json pages array is required");
  }
  if (!Array.isArray(requiredGuides) || requiredGuides.length === 0) {
    throw new Error("required held guides list is required");
  }
  for (const guide of requiredGuides) {
    const entry = ledger.pages.find((page) => page && page.route === guide.route);
    if (!entry) {
      throw new Error(`page-ledger.json is missing held guide ${guide.route}`);
    }
    if (!Array.isArray(entry.sources) || !entry.sources.includes(guide.source)) {
      throw new Error(`held guide ${guide.route} must include source ${guide.source}`);
    }
    for (const field of ["change", "targetQuery", "brief", "kind", "baseline", "verdictDue"]) {
      if (typeof entry[field] !== "string" || !entry[field].trim()) {
        throw new Error(`held guide ${guide.route} is missing required field ${field}`);
      }
    }
    if (typeof entry.note !== "string" || !/released from held-guide freeze/i.test(entry.note)) {
      throw new Error(`held guide ${guide.route} must note its 2026-12-21 release from the held-guide freeze`);
    }
    if (entry.verdict !== "keep-no-lift") {
      throw new Error(`held guide ${guide.route} must record keep-no-lift`);
    }
  }
}

test("page-ledger tracks all four former held guides including shelling after 2026-12-21 release", () => {
  const ledger = readAllLedgerRows();
  assertHeldGuidesTrackedInLedger(ledger, HELD_GUIDES);
  const bestTime = ledger.pages.find((page) => page.route === "/guides/best-time-visit-anna-maria-island/");
  const weather = ledger.pages.find((page) => page.route === "/guides/anna-maria-island-weather/");
  const vsSiesta = ledger.pages.find((page) => page.route === "/guides/anna-maria-island-vs-siesta-key/");
  assert.equal(bestTime.verdictDate, "2026-12-21");
  assert.equal(weather.verdictDate, "2026-12-21");
  assert.equal(vsSiesta.verdictDate, "2026-12-21");
  assert.match(bestTime.verdictNote, /Watch Dec 19-Jan 1; read Jan 4/i);
  assert.match(bestTime.verdictNote, /m-4921b96981d43a5d->m-47f68ea35cc9695c/);
  assert.match(weather.verdictNote, /m-861c4c8b37475799->m-48aa5be583fce5a4/);
  assert.match(vsSiesta.verdictNote, /m-113bead234fbbf72->m-d28a840783df9793/);
  const shelling = ledger.pages.find((page) => page.route === "/guides/shelling-guide-florida/");
  assert.equal(shelling.pr, 806);
  assert.equal(shelling.shipped, "2026-10-27");
  assert.equal(shelling.brief, "docs/briefs/2026-10-shelling-guide-rescue.md");
  assert.equal(shelling.verdict, "keep-no-lift");
  assert.equal(shelling.verdictDate, "2026-11-30");
  const receipt = JSON.parse(read(shelling.readbackFile));
  assert.equal(receipt.route, shelling.route);
  assert.deepEqual(receipt.gscReadback, {
    dataState: "final",
    before: { start: "2026-09-30", end: "2026-10-27", clicks: 18, impressions: 1855, position: 7.7 },
    after: { start: "2026-10-28", end: "2026-11-24", clicks: 16, impressions: 2012, position: 7.3 }
  });
  assert.match(shelling.note, /released from held-guide freeze/i);
  assert.match(shelling.verdictNote, /Live Dec 21/i);
  const sharedReadback = JSON.parse(read("docs/status/held-guides-2026-12-21-readback.json"));
  assert.equal(sharedReadback.written, "2026-12-21");
  assert.equal(sharedReadback.pages.length, 4);
});

test("held-guide ledger guard fails closed on empty input or missing shelling row", () => {
  assert.throws(
    () => assertHeldGuidesTrackedInLedger(null, HELD_GUIDES),
    /pages array is required/
  );
  assert.throws(
    () => assertHeldGuidesTrackedInLedger({ pages: [] }, HELD_GUIDES),
    /pages array is required/
  );
  assert.throws(
    () => assertHeldGuidesTrackedInLedger({ pages: [{ route: "/guides/a/" }] }, []),
    /required held guides list is required/
  );
  const ledger = readAllLedgerRows();
  const withoutShelling = {
    ...ledger,
    pages: ledger.pages.filter((page) => page.route !== "/guides/shelling-guide-florida/")
  };
  assert.throws(
    () => assertHeldGuidesTrackedInLedger(withoutShelling, HELD_GUIDES),
    /missing held guide \/guides\/shelling-guide-florida\//
  );
});

test("next-batch current-state refresh tracks all four former held guides and guides-to-bookings focus", () => {
  const nextBatch = read("docs/status/next-batch.md");
  assert.match(nextBatch, /^## Current State — 2026-11-29$/m);
  assert.match(nextBatch, /guides to bookings/i);
  assert.match(nextBatch, /no new guest pages while\s+the gate holds/i);
  assert.match(nextBatch, /done 2026-12-21|finished 2026-12-21|Measurement complete 2026-12-21/i);
  assert.doesNotMatch(nextBatch, /stay untouched until their 2026-12-21 verdicts/i);
  assert.match(nextBatch, /^## Latest Execution Read$/m);
  assert.match(nextBatch, /^Run date: 2026-11-09\.$/m);
  assert.match(nextBatch, /Reread status: `fresh but below threshold`\./);
  for (const guide of HELD_GUIDES) {
    assert.equal(
      nextBatch.includes(guide.route),
      true,
      `next-batch.md should name former held guide ${guide.route}`
    );
  }
});

test("current-state defers volatile reread detail to next-batch", () => {
  const currentState = read(path.join("docs", "status", "current-state.md"));

  assert.equal(
    currentState.includes("`docs/status/next-batch.md` is the canonical operator-read status surface"),
    true,
    "current-state should point to next-batch as the canonical reread surface"
  );
  assert.equal(
    /BigQuery GSC data was current only through/i.test(currentState),
    false,
    "current-state should not duplicate stale blocked-window narration"
  );
  assert.equal(
    /latest GSC-covered 7-day fallback window/i.test(currentState),
    false,
    "current-state should not duplicate volatile fallback window detail"
  );
});

test("open risks preserves the GSC Pages export boundary for per-URL index claims", () => {
  const openRisks = read(path.join("docs", "status", "open-risks.md"));

  assert.match(openRisks, /GSC Pages export gap/i);
  assert.match(openRisks, /GSC Pages/i);
  assert.match(openRisks, /rank-tracker-latest\.md/);
  assert.match(openRisks, /docs\/status\/next-batch\.md/);
  assert.match(openRisks, /seascape-analytics/);
});

test("repo instructions and next-batch skill use the single status contract", () => {
  const agents = read("AGENTS.md");
  const claude = read("CLAUDE.md");
  const skill = read(path.join(".agents", "skills", "next-batch-gate", "SKILL.md"));

  assert.equal(agents.includes("canonical reread handoff surface"), true);
  assert.equal(claude.split(/\r?\n/, 1)[0], "@AGENTS.md", "Claude must import the canonical instructions");

  for (const status of allowedStatuses) {
    assert.equal(skill.includes(`\`${status}\``), true, `skill should mention status "${status}"`);
  }

  assert.equal(
    skill.includes("Return one verdict matching the repo contract"),
    true,
    "next-batch skill should align with the repo contract"
  );
});

test("a hold verdict still requires a completed attack lane", () => {
  const workflow = read(path.join("docs", "process", "batch-workflow.md"));
  const searchOperator = read(path.join(".claude", "agents", "search-operator.md"));
  const briefTemplate = read(path.join("docs", "briefs", "_template.md"));

  assert.match(workflow, /`hold` is incomplete/i);
  assert.match(searchOperator, /none found after named checks/i);
  assert.match(searchOperator, /current\s+source, SERP evidence, and competitor pages/i);
  assert.match(briefTemplate, /Competitor URLs inspected/i);
  assert.match(briefTemplate, /Design\/format strategy/i);
  assert.match(briefTemplate, /Tools\/plugins used/i);
});

test("active pool-heat instructions preserve the cap and property exceptions", () => {
  const nextBatch = read("docs/status/next-batch.md");
  const plan = read("docs/plans/2026-11-content-priorities.md");
  assert.match(nextBatch, /docs\/plans\/2026-11-content-priorities\.md/);
  for (const text of [nextBatch, plan]) {
    assert.doesNotMatch(text, /never included|optional extra at \*\*every managed home\*\*/i);
    assert.match(text, /Coastal/);
    assert.match(text, /\$280/);
    assert.match(text, /checkout[^.\n]*(?:no (?:per-stay )?cap)/i);
    assert.match(text, /Relaxing Oasis/);
  }
  assert.match(plan, /automatically.*unless.*declines/);
  assert.match(plan, /long-stay flat rates/);
  assert.match(plan, /already-confirmed reservation inclusions/);
  assert.match(plan, /property-pool-heat-invariants\.test\.js/);
});
