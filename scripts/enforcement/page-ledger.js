// Every page-ledger row: open rows in page-ledger.json plus the closed rows in
// the file its verdictsFile names. Look a route up here, not in one file.
const fs = require("fs");
const path = require("path");

function readPageLedger(root = path.resolve(__dirname, "..", "..")) {
  const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
  const ledger = read("docs/status/page-ledger.json");
  return { ...ledger, pages: [...ledger.pages, ...read(ledger.verdictsFile).pages] };
}

module.exports = { readPageLedger };
