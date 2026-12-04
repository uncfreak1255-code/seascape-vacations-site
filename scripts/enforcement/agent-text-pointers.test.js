const test = require("node:test");
const assert = require("node:assert/strict");
const { build, findDeadPointers } = require("../agent-text-audit/inventory");

// Pointers that are allowed to name something absent from this checkout.
const ALLOWED_ABSENT = new Map([
  ["docs/adr/", "decision records are created on first use (docs/agents/domain.md)"],
  ["scripts/weekly-search-operator-report.sh", "lives in the seascape-analytics checkout"]
]);
// Third-party skills are kept byte-identical to their pinned upstream, so their
// template paths describe a host project, not this repo.
const VENDORED = /^\.claude\/skills\/(?!README\.md)[^/]+\//;

test("agent instructions, skills and runbooks point only at files and npm scripts that exist", () => {
  const dead = [];
  for (const file of build().inventory.files) {
    if (file.kind !== "text" || VENDORED.test(file.file)) continue;
    for (const pointer of file.dead_pointers) {
      if (!ALLOWED_ABSENT.has(pointer)) dead.push(`${file.file} -> ${pointer}`);
    }
  }
  assert.deepEqual(dead, [], "fix or remove these pointers, or add the path with a reason to ALLOWED_ABSENT");
});

test("a pointer to a missing file or npm script is reported", () => {
  const scripts = ["build"];
  const tracked = new Set(["docs/process/openseo.md"]);
  assert.deepEqual(
    findDeadPointers(
      "AGENTS.md",
      "Read `docs/process/no-such-runbook.md`, then `docs/process/openseo.md`, then run `npm run no-such-script` and npm run build.",
      scripts,
      tracked
    ),
    ["docs/process/no-such-runbook.md", "npm run no-such-script"]
  );
});
