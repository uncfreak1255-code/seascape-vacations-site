const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const ownerData = require(path.join(projectRoot, "src", "_data", "seoPages.json")).owner;
const ownerProofAssets = require(path.join(projectRoot, "src", "_data", "ownerProofAssets.json"));

test("priority owner proof-cluster pages cite the shared benchmark asset and avoid generic brochure copy", () => {
  const sharedBenchmark = ownerProofAssets["gulf-coast-owner-benchmark-2026"];
  const feePage = ownerData.find((entry) => entry.slug === "vacation-rental-management-fees-florida");
  const licensingPage = ownerData.find((entry) => entry.slug === "vacation-rental-licensing-florida");
  const vrboPage = ownerData.find((entry) => entry.slug === "vrbo-management-services-florida");

  assert.ok(sharedBenchmark, "shared owner benchmark asset should exist");
  assert.match(sharedBenchmark.title, /fee comparison guide/i);
  assert.ok(sharedBenchmark.reviewedBy, "shared benchmark should name a reviewer");
  assert.ok(sharedBenchmark.reviewedDate, "shared benchmark should include a reviewed date");
  assert.ok(Array.isArray(sharedBenchmark.sources), "shared fee guide should include source links");
  assert.deepEqual(
    sharedBenchmark.sources.map((source) => source.url),
    [
      "https://www.airbnb.com/help/article/1857",
      "https://www.vrbo.com/help/articles/About-the-pay-per-booking-PPB-model",
      "https://stripe.com/pricing"
    ]
  );

  for (const [slug, page] of Object.entries({
    "vacation-rental-management-fees-florida": feePage,
    "vacation-rental-licensing-florida": licensingPage,
    "vrbo-management-services-florida": vrboPage
  })) {
    assert.ok(page, `${slug} should exist`);
    assert.equal(page.proofAssetKey, "gulf-coast-owner-benchmark-2026", `${slug} should cite the shared benchmark`);
    assert.ok(page.reviewDeliverable, `${slug} should define a 48-hour review deliverable`);
    assert.equal(page.reviewDeliverable.tag, "48-Hour Review", `${slug} should label the deliverable section clearly`);
    assert.ok(Array.isArray(page.reviewDeliverable.items) && page.reviewDeliverable.items.length >= 3, `${slug} should show at least three review deliverable items`);
    assert.ok(page.visibilityLayer, `${slug} should define an owner visibility layer`);
    assert.equal(page.visibilityLayer.tag, "Owner Visibility", `${slug} should label the visibility section clearly`);
    assert.ok(Array.isArray(page.visibilityLayer.items) && page.visibilityLayer.items.length >= 4, `${slug} should show the owner visibility items`);
    assert.ok(Array.isArray(page.processSteps) && page.processSteps.length >= 3, `${slug} should expose a real process`);
    assert.ok(Array.isArray(page.objections) && page.objections.length >= 3, `${slug} should answer owner objections`);
    assert.equal(page.primaryCta, "Request Your Revenue Review", `${slug} should keep the review CTA`);
    assert.ok(/teardown|review|fee|channel|owner/i.test(page.ctaSubcopy), `${slug} CTA subcopy should reinforce owner-economics intent`);

    const visibilityText = page.visibilityLayer.items.map((item) => `${item.title} ${item.body}`).join(" ");
    assert.match(visibilityText, /report/i, `${slug} visibility layer should mention reporting`);
    assert.match(visibilityText, /maintenance|readiness|turnover/i, `${slug} visibility layer should mention local follow-through`);
    assert.match(visibilityText, /screen/i, `${slug} visibility layer should mention screening or guest-rule setup`);
    assert.match(visibilityText, /local|response/i, `${slug} visibility layer should mention local response ownership`);
  }

  assert.equal(licensingPage.intro.includes("We ensure compliance."), false, "licensing page should not keep the old generic intro");
  assert.equal(vrboPage.intro.includes("We optimize your listing for both."), false, "VRBO page should not keep the old generic intro");
  assert.equal(
    licensingPage.geoIntro.includes("Seascape Vacations handles all licensing and regulatory requirements, ensuring your property operates in full legal compliance from launch."),
    false,
    "licensing page should not keep generic launch-copy filler"
  );
  assert.equal(
    vrboPage.geoIntro.includes("VRBO management requires specialized expertise in platform optimization"),
    false,
    "VRBO page should not keep the old generic platform-ops intro"
  );
});
