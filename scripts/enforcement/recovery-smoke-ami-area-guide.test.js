"use strict";

const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const smokeScriptPath = path.join(projectRoot, "scripts", "recovery", "assert-live-smoke.js");

function loadSmokeModule() {
  delete require.cache[require.resolve(smokeScriptPath)];
  return require(smokeScriptPath);
}

const CURRENT_BODY = `
  <title>Anna Maria Island Vacation Rentals | Nearby Pool Homes</title>
  <h1 class="area-hero-title">Anna Maria Island<br>Nearby Pool Homes</h1>
  <p>Compare mainland Bradenton vacation homes near Anna Maria Island.</p>
`;

test("live smoke locks the AMI area-guide nearby-pool-home snippet", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-area-guide/");
  assert.ok(target, "expected AMI area guide to stay in the smoke target list");
  assert.doesNotThrow(() =>
    smoke.validateTargetResponse(target, { statusCode: 200, location: null, body: CURRENT_BODY })
  );
});

test("live smoke rejects an empty AMI area-guide body", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-area-guide/");
  assert.throws(
    () => smoke.validateTargetResponse(target, { statusCode: 200, location: null, body: "" }),
    /missing current live marker/
  );
});

test("live smoke rejects a new title when the H1 is missing", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-area-guide/");
  assert.throws(
    () =>
      smoke.validateTargetResponse(target, {
        statusCode: 200,
        location: null,
        body: `
          <title>Anna Maria Island Vacation Rentals | Nearby Pool Homes</title>
          <p>Compare mainland Bradenton vacation homes near Anna Maria Island.</p>
        `
      }),
    /area-hero-title/
  );
});

test("live smoke rejects the old luxury-beach-homes title and unsourced stats", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-area-guide/");
  assert.throws(
    () =>
      smoke.validateTargetResponse(target, {
        statusCode: 200,
        location: null,
        body: "<title>Anna Maria Island Vacation Rentals | Luxury Beach Homes</title>"
      }),
    /missing current live marker|stale live marker/
  );
  assert.throws(
    () =>
      smoke.validateTargetResponse(target, {
        statusCode: 200,
        location: null,
        body: `${CURRENT_BODY}<p>#1 US Beach Destination / Daily Dolphin Sightings / Top 5 Global Shelling / Conde Nast Winner</p>`
      }),
    /stale live marker/
  );
});
