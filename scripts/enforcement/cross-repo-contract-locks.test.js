const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const exists = (relativePath) => fs.existsSync(path.join(projectRoot, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(projectRoot, relativePath), "utf8");

// Names that seascape-ops, seascape-hub and seascape-analytics read. Source of the
// list: docs/plans/2026-06-12-v1-implementation-handoff.md, section 5, "Cross-repo
// contract locks". Internals may change; a rename or removal here breaks a sibling
// repo, so it needs that repo changed first and this list updated in the same PR.
const LOCKED_FUNCTION_ENDPOINTS = [
  "owner-lead-metrics",
  "owner-lead-proof-label",
  "guest-email-capture",
  "guest-email-capture-metrics",
  "guest-email-capture-proof-label"
];
const LOCKED_NPM_SCRIPTS = [
  "verify:recovery:p0",
  "verify:recovery:guides",
  "verify:recovery:remediation",
  "verify:recovery:live",
  "verify:preview-surface",
  "verify:recovery:entity-live",
  "verify:pricing:live",
  "verify:direct-booking-events",
  "verify:owner-funnel-routes",
  "verify:merge-live",
  "verify:redirects",
  "verify:links",
  "verify:jsonld",
  "verify:skills-divergence",
  "verify:release",
  "verify:ci",
  "verify:ami-vs-siesta-readback"
];
const LOCKED_SCRIPT_FILES = [
  "scripts/recovery/assert-build-output.js",
  "scripts/recovery/assert-direct-booking-event-smoke.js",
  "scripts/recovery/assert-live-entity-schema-coverage.js",
  "scripts/recovery/assert-live-smoke.js",
  "scripts/recovery/assert-owner-funnel-routes.js",
  "scripts/recovery/assert-preview-surface.js",
  "scripts/enforcement/emit-hub-verification-receipt.js"
];
const LOCKED_FIELDS = [
  {
    file: "netlify/functions/_owner-lead-metrics.js",
    fields: [
      "submissionId",
      "createdAt",
      "pageSlug",
      "sourcePageSlug",
      "market",
      "leadType",
      "proofLabel",
      "referrer",
      "utmSource",
      "utmMedium",
      "utmCampaign",
      "landingPath",
      "sourceCategory",
      "aiReferrer",
      "heardAbout"
    ]
  },
  {
    file: "netlify/functions/_guest-email-capture-metrics.js",
    fields: ["pagePath", "guideSlug", "placement", "sourceLabel"]
  },
  { file: "netlify/functions/guest-email-capture.js", fields: ["stored", "pagePath", "placement", "deliveryMode"] },
  {
    file: "scripts/enforcement/emit-hub-verification-receipt.js",
    fields: ["receipt_id", "owning_repo", "source_path", "claim_ids", "stale_after", "details"]
  },
  { file: "src/_includes/partials/owner-evaluation-form.njk", fields: ["owner-revenue-teardown"] }
];

function findLockViolations({ hasFile, scripts, readFile }) {
  const violations = [];
  for (const endpoint of LOCKED_FUNCTION_ENDPOINTS) {
    const extension = endpoint === "guest-email-capture-metrics" ? "mjs" : "js";
    if (!hasFile(`netlify/functions/${endpoint}.${extension}`)) violations.push(`missing function endpoint ${endpoint}`);
  }
  for (const name of LOCKED_NPM_SCRIPTS) {
    if (!scripts[name]) violations.push(`missing npm script ${name}`);
  }
  for (const file of LOCKED_SCRIPT_FILES) {
    if (!hasFile(file)) violations.push(`missing script file ${file}`);
  }
  for (const { file, fields } of LOCKED_FIELDS) {
    const body = hasFile(file) ? readFile(file) : "";
    for (const field of fields) {
      if (!new RegExp(`\\b${field}\\b`).test(body)) violations.push(`${file} no longer names ${field}`);
    }
  }
  return violations;
}

const liveTree = () => ({ hasFile: exists, scripts: JSON.parse(read("package.json")).scripts, readFile: read });

test("names that sibling repos consume are all present", () => {
  assert.deepEqual(findLockViolations(liveTree()), []);
});

test("every verify:* npm script is on the locked list, so a new one is a deliberate contract", () => {
  const verifyScripts = Object.keys(liveTree().scripts).filter((name) => name.startsWith("verify:")).sort();
  assert.deepEqual(verifyScripts, [...LOCKED_NPM_SCRIPTS].sort());
});

test("a renamed endpoint, script or receipt field is reported", () => {
  const tree = liveTree();
  const renamedScripts = { ...tree.scripts };
  delete renamedScripts["verify:merge-live"];
  const violations = findLockViolations({
    hasFile: (file) => file !== "netlify/functions/owner-lead-metrics.js" && tree.hasFile(file),
    scripts: renamedScripts,
    readFile: (file) => tree.readFile(file).replace(/\bsourcePageSlug\b/g, "originSlug")
  });
  assert.ok(violations.includes("missing function endpoint owner-lead-metrics"));
  assert.ok(violations.includes("missing npm script verify:merge-live"));
  assert.ok(violations.includes("netlify/functions/_owner-lead-metrics.js no longer names sourcePageSlug"));
});
