const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const buildRoot = path.join(projectRoot, "_site");

const { analyzeEntityCoverage, requiredRoutes } = require("../recovery/assert-live-entity-schema-coverage");

function routeToFile(route) {
  const normalizedRoute = route.replace(/^\/+/, "").replace(/\/+$/, "");
  return path.join(buildRoot, normalizedRoute, "index.html");
}

test("required routes include entity schema coverage", () => {
  const entityFailures = [];
  const parseFailures = [];

  for (const route of requiredRoutes) {
    const filePath = routeToFile(route);
    assert.equal(fs.existsSync(filePath), true, `Missing built route: ${route}`);

    const html = fs.readFileSync(filePath, "utf8");
    const analysis = analyzeEntityCoverage(html, route);
    parseFailures.push(...analysis.parseFailures);

    if (!analysis.hasEntityCoverage) {
      entityFailures.push(route);
    }
  }

  assert.deepEqual(parseFailures, [], `JSON-LD parse failures:\n${parseFailures.join("\n")}`);
  assert.deepEqual(
    entityFailures,
    [],
    `Routes missing Organization/LocalBusiness entity schema:\n${entityFailures.join("\n")}`
  );
});
