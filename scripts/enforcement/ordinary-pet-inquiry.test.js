const path = require("path");
const fs = require("node:fs");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const smokeScriptPath = path.join(projectRoot, "scripts", "recovery", "assert-live-smoke.js");
const {
  PROPERTY_PET_INQUIRY_ROUTES,
  FAQ_SERVICE_ANIMAL_ROUTES
} = require("../recovery/validate-ordinary-pet-inquiry");

function loadSmokeModule() {
  delete require.cache[require.resolve(smokeScriptPath)];
  return require(smokeScriptPath);
}

test("live smoke rejects ordinary-pet inquiry copy on all eight homes", () => {
  const smoke = loadSmokeModule();
  for (const route of PROPERTY_PET_INQUIRY_ROUTES) {
    const target = smoke.targets.find((entry) => entry.path === route);
    assert.ok(target, route);
    const poolHeat = route === "/properties/dockside-dreams/"
      ? " $40 per night, capped at $280 per stay. There is no charge for pool heat at The Coastal. Approved long-stay flat rates still apply."
      : route === "/properties/relaxing-oasis/"
        ? " Pool heat is included with every stay at Relaxing Oasis, at no extra charge. Water temperature depends on the weather and is not guaranteed."
        : "";
    const faq = FAQ_SERVICE_ANIMAL_ROUTES.includes(route)
      ? "Pets are not permitted at this home. Service animals are welcome without a pet fee"
      : "";
    const body = faq + poolHeat;
    assert.doesNotThrow(() => smoke.validateTargetResponse(target, { statusCode: 200, body }));
    assert.throws(
      () => smoke.validateTargetResponse(target, { statusCode: 200, body: body + ' <option value="pet approval">Bringing a dog</option>' }),
      /stale live marker/
    );
    assert.throws(
      () => smoke.validateTargetResponse(target, { statusCode: 200, body: body + " Dog approval, boat size" }),
      /stale live marker/
    );
  }
});

test("rendered property pages omit ordinary-pet inquiry copy on all eight homes", () => {
  const stale = ["Dog approval", "Bringing a dog", 'value="pet approval"'];
  for (const slug of [
    "the-oasis",
    "river-house",
    "dockside-dreams",
    "sarasota-luxe",
    "bradenton-pool-home",
    "blue-house",
    "coastal-stay",
    "relaxing-oasis"
  ]) {
    const htmlPath = path.join(projectRoot, "_site", "properties", slug, "index.html");
    assert.ok(fs.existsSync(htmlPath), `${slug} rendered page missing; run npm run build`);
    const html = fs.readFileSync(htmlPath, "utf8");
    for (const fragment of stale) {
      assert.equal(html.includes(fragment), false, `${slug} still contains ${fragment}`);
    }
    assert.match(html, /Boat size, a sleeping arrangement, or service and assistance animals/);
    assert.match(html, /value="service or assistance animals">Service or assistance animals</);
  }
});
