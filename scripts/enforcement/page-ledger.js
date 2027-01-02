// Every page-ledger row: open rows in page-ledger.json plus the closed rows in
// the file its verdictsFile names. Look a route up here, not in one file.
const fs = require("fs");
const path = require("path");

function readPageLedger(root = path.resolve(__dirname, "..", "..")) {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
  const ledger = read("docs/status/page-ledger.json");
  return { ...ledger, pages: [...ledger.pages, ...read(ledger.verdictsFile).pages] };
}

function checkReadback(row, evidence) {
  const { before, after, dataState } = evidence.gscReadback || {};
  const span = window => Date.parse(window?.end) - Date.parse(window?.start);
  if (row.route !== evidence.route || dataState !== "final" ||
      !(span(before) >= 0) || span(before) !== span(after) || before.end >= after.start) {
    throw new Error(row.route + " needs a matching final readback with equal, ordered windows");
  }
}

function auditPages(pages, today) {
  const due = [];
  const unpublished = [];
  const date = value => /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
  for (const row of pages) {
    if (row.verdict === "replaced") continue;
    if (row.readbackFile) {
      if (!/^docs\/status\/[\w-]+\.json$/.test(row.readbackFile)) throw new Error("Unexpected readback path");
      checkReadback(row, JSON.parse(fs.readFileSync(path.resolve(__dirname, "../..", row.readbackFile), "utf8")));
    }
    if (!row.baseline?.trim() || !date(row.verdictDue) || (row.finalVerdictDue && !date(row.finalVerdictDue))) {
      throw new Error(row.route + " needs a baseline and verdict deadline");
    }
    const published = row.shipped || row.live;
    if (published && !date(published)) throw new Error(row.route + " has an invalid publication date");
    if (row.verdict) {
      if (!published || !row.verdictNote?.trim() || !date(row.verdictDate) || row.verdictDate < published) {
        throw new Error(row.route + " needs a dated verdict with evidence after publication");
      }
      if (row.verdictDate < row.finalVerdictDue && row.finalVerdictDue <= today) due.push(row.route);
    } else if (row.verdictDue <= today) {
      (published ? due : unpublished).push(row.route);
    }
  }
  return { due, unpublished };
}

module.exports = { readPageLedger, auditPages, checkReadback };
