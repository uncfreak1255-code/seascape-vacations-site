const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const fs = require("node:fs");
const coverage = require("../recovery/assert-live-entity-schema-coverage");
const { requiredRoutes, analyzeEntityCoverage } = coverage;

test("built routes meet the live entity-schema contract", () => {
  for (const route of requiredRoutes) {
    const file = path.join(__dirname, "../../_site", route, "index.html");
    const result = analyzeEntityCoverage(fs.readFileSync(file, "utf8"), route);
    assert.deepEqual(result.parseFailures, [], route);
    assert.ok(result.hasEntityCoverage, `${route} is missing Organization or LocalBusiness schema`);
  }
});

test("live entity schema coverage script exports reusable helpers", () => {
  assert.equal(Array.isArray(coverage.requiredRoutes), true);
  assert.equal(coverage.requiredRoutes.length, 19);
  assert.equal(typeof coverage.extractJsonLdBlocks, "function");
  assert.equal(typeof coverage.analyzeEntityCoverage, "function");
  assert.equal(typeof coverage.run, "function");
});

test("analyzeEntityCoverage detects valid Organization coverage", () => {
  const html = `
    <html>
      <head>
        <script type="application/ld+json">
          {"@context":"https://schema.org","@type":"Organization","name":"Seascape Vacations"}
        </script>
      </head>
      <body>ok</body>
    </html>
  `;
  const result = analyzeEntityCoverage(html, "/guides/example/");

  assert.deepEqual(result.parseFailures, []);
  assert.equal(result.hasEntityCoverage, true);
});

test("analyzeEntityCoverage reports missing entity coverage", () => {
  const html = `
    <html>
      <head>
        <script type="application/ld+json">
          {"@context":"https://schema.org","@type":"Article","headline":"Example"}
        </script>
      </head>
      <body>ok</body>
    </html>
  `;
  const result = analyzeEntityCoverage(html, "/guides/example/");

  assert.deepEqual(result.parseFailures, []);
  assert.equal(result.hasEntityCoverage, false);
});

test("analyzeEntityCoverage reports JSON-LD parse failures", () => {
  const html = `
    <html>
      <head>
        <script type="application/ld+json">{ "broken": true </script>
      </head>
      <body>ok</body>
    </html>
  `;
  const result = analyzeEntityCoverage(html, "/guides/example/");

  assert.equal(result.parseFailures.length, 1);
  assert.equal(result.hasEntityCoverage, false);
});
