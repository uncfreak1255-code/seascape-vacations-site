const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const yaml = require("js-yaml");
const { REQUIRED_BRIEF_FIELDS } = require("./brief-contract");

const projectRoot = path.resolve(__dirname, "..", "..");

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), "utf8");
}

function rulePaths(source) {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(frontmatter, "Claude rule should have YAML frontmatter");
  const paths = yaml.load(frontmatter[1])?.paths;
  assert.ok(Array.isArray(paths) && paths.length > 0, "Claude rule should declare path patterns");
  return paths;
}

function ruleLoadsFor(patterns, relativePath) {
  return patterns.some((pattern) => path.matchesGlob(relativePath, pattern));
}

function assertEditorialStepsInOrder(source, label) {
  const orderedSteps = ["**Draft the copy**", "**Remove internal wording**", "**Check voice and specificity**"];
  let lastIndex = -1;

  for (const step of orderedSteps) {
    const currentIndex = source.indexOf(step);
    assert.notEqual(currentIndex, -1, `${label} should mention ${step}`);
    assert.ok(currentIndex > lastIndex, `${label} should mention ${step} in visible-copy order`);
    lastIndex = currentIndex;
  }
}

test("content quality gate doc defines reader, proof, and agent copy plus the visible-copy lane", () => {
  const gateDoc = read(path.join("docs", "process", "content-quality-gate.md"));

  assert.equal(gateDoc.includes("reader copy"), true);
  assert.equal(gateDoc.includes("proof copy"), true);
  assert.equal(gateDoc.includes("agent copy"), true);
  assert.equal(gateDoc.includes("No Brief, No Writing"), true);
  assert.equal(gateDoc.includes("`offer claim:`"), true, "content gate must document the owner-lane offer claim field");
  assert.equal(gateDoc.includes("Visible Copy Lane"), true);
  assertEditorialStepsInOrder(gateDoc, "content quality gate doc");
  assert.equal(gateDoc.includes("npm run lint:content"), true);
});

test("brief template carries the required content-gate inputs", () => {
  const briefTemplate = read(path.join("docs", "briefs", "_template.md"));

  for (const field of REQUIRED_BRIEF_FIELDS) {
    assert.equal(
      briefTemplate.includes(`- ${field}:`),
      true,
      `brief template should include ${field}`
    );
  }
});

test("repo instructions require the content gate and lint command for content PRs", () => {
  const agents = read("AGENTS.md");
  const contentGate = read(path.join("docs", "agents", "rules", "content-gate.md"));
  const claudeContentRule = fs.readlinkSync(path.join(projectRoot, ".claude", "rules", "content-gate.md"));
  const reviewChecklist = read(path.join("docs", "process", "before-user-review-checklist.md"));
  const canonicalWorkflow = agents.split("## Required Batch Workflow")[1]?.split("\n## ")[0] || "";

  assert.equal(agents.includes("docs/agents/rules/content-gate.md"), true);
  assert.equal(claudeContentRule, "../../docs/agents/rules/content-gate.md");
  assert.equal(contentGate.includes("docs/process/content-quality-gate.md"), true);
  // The substantive-work route: research before drafting, the writing skills, and the
  // place the approved-fact page rules live. No lint can check these, so the rule must keep naming them.
  for (const route of ["docs/process/openseo.md", "`cw-draft`", "`cw-line-edit`", "independent voice review", "scripts/recovery/assert-live-smoke.js"]) {
    assert.equal(contentGate.includes(route), true, `content gate rule must keep the route: ${route}`);
  }
  assert.match(agents, /Public copy or SEO copy:[^\n]*content gate/, "AGENTS.md must route copy work to the content gate");
  assert.equal(contentGate.includes("npm run lint:content"), true);
  assert.equal(agents.includes("npm run lint:content"), true);
  assertEditorialStepsInOrder(contentGate, "content gate rule");
  assertEditorialStepsInOrder(canonicalWorkflow, "canonical content workflow");
  assertEditorialStepsInOrder(reviewChecklist, "before user review checklist");
});

test("content and design guidance route by the kind of file being changed", () => {
  const contentGate = rulePaths(read(path.join(".claude", "rules", "content-gate.md")));
  const design = rulePaths(read(path.join(".claude", "rules", "design.md")));

  for (const file of [
    "src/stays/stays.njk",
    "src/guides/example.html",
    "src/llms.txt",
    "docs/briefs/example.md",
    "src/_data/seoPages.json",
    "src/_data/guideStayHere.json",
    "src/_data/properties-fallback.json",
    "src/_data/ownerOperatorProofAssets.json",
    "src/_data/ownerProofAssets.json",
    "src/_data/staysPages.js",
    "src/_data/stayFacts.js",
    "src/_data/propertyLocations.js",
    "src/assets/js/catalog-trip-text.js",
    "src/assets/js/property-sheets.js",
    "src/assets/js/property-trip-calendar.js",
    "src/assets/js/property-trip-picker.js",
    "src/assets/js/trip-sheet.js"
  ]) {
    assert.equal(ruleLoadsFor(contentGate, file), true, `reader copy and its producer should load content guidance: ${file}`);
  }

  for (const file of [
    "src/_data/airbnbRatings.json",
    "src/_data/photoHd.json",
    "src/_data/stayNumberBaseline.json",
    "src/assets/js/property-availability-events.js"
  ]) {
    assert.equal(ruleLoadsFor(contentGate, file), false, `non-copy work should skip content guidance: ${file}`);
  }

  for (const file of [
    "DESIGN.md",
    "src/css/guest.css",
    "src/_includes/layouts/example.liquid",
    "src/_includes/partials/guest-header.njk",
    "src/guides/example.html",
    "tests/visual/example.spec.js",
    "src/assets/js/catalog.js",
    "src/assets/js/conversion-tracking.js",
    "src/assets/js/guide-contents.js",
    "src/assets/js/guest-signup.js",
    "src/assets/js/owner-heard-about.js",
    "src/assets/js/property-photo-tap.js",
    "src/assets/js/rainy-day.js",
    "src/assets/js/trip-sheet.js"
  ]) {
    assert.equal(ruleLoadsFor(design, file), true, `visual structure or interaction should load design guidance: ${file}`);
  }

  for (const file of [
    "src/assets/js/property-availability-events.js",
    "src/_data/airbnbRatings.json",
    "src/_data/seoPages.json"
  ]) {
    assert.equal(ruleLoadsFor(design, file), false, `non-design work should skip design guidance: ${file}`);
  }
});
