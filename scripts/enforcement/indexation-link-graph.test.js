const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const seoGovernance = require("../../src/_data/seoGovernance.js");

test("guide sources stop linking to the retired hurricane-preparedness stay path", () => {
  for (const sourcePath of [
    path.join(projectRoot, "src", "guides", "best-time-visit-anna-maria-island.html"),
    path.join(projectRoot, "src", "guides", "booking-direct-vacation-rentals.html")
  ]) {
    const source = fs.readFileSync(sourcePath, "utf8");
    assert.equal(source.includes("/stays/hurricane-preparedness-guide/"), false);
    assert.equal(source.includes("/guides/hurricane-preparedness-florida-vacation/"), true);
  }
});

test("guides hub surfaces the stranded guide and stay clusters instead of capping them", () => {
  const guidesHub = fs.readFileSync(path.join(projectRoot, "src", "guides", "index.njk"), "utf8");

  for (const marker of [
    "/guides/spring-break-activities-bradenton-anna-maria-island/",
    "/guides/fishing-guide-anna-maria-sarasota/",
    "/guides/where-to-stay-near-anna-maria-island/",
    "/guides/florida-gulf-coast-vacation-rental-market-report-2026/",
    "/guides/holmes-beach-area-guide/",
    "/services/concierge-services/",
    "accessible-vacation-rentals-florida",
    "week-long-vacation-rentals-florida"
  ]) {
    assert.equal(guidesHub.includes(marker), true, `guides hub missing ${marker}`);
  }

  assert.equal(
    guidesHub.includes("holmes-beach-vacation-rentals"),
    false,
    "guides hub should not keep surfacing the retired Holmes Beach stay slug"
  );

  assert.equal(guidesHub.includes("loop.index <= 10"), false);
  assert.equal(guidesHub.includes("loop.index <= 5"), false);
  assert.equal(guidesHub.includes("loop.index <= 3"), false);
});

test("owner hub folds retired operations intent into stable section anchors", () => {
  const ownerHub = ["src/property-management/index.njk", "src/_includes/partials/owner-hub-operations-links.njk"]
    .map((file) => fs.readFileSync(path.join(projectRoot, file), "utf8"))
    .join("\n");

  for (const marker of [
    "/property-management/new-vacation-rental-owner-guide-florida/",
    "/property-management/buy-vacation-rental-property-florida/"
  ]) {
    assert.equal(ownerHub.includes(marker), true, `owner hub missing ${marker}`);
  }

  const serviceRows = fs.readFileSync(path.join(projectRoot, "src", "_includes", "partials", "owner-hub-service-rows.njk"), "utf8");
  for (const id of ["listing", "pricing", "guest-screening", "cleaning-maintenance", "payouts"]) {
    assert.equal(serviceRows.includes(`id="${id}"`), true, `service rows missing anchor ${id}`);
  }

  for (const retired of [
    "vacation-rental-cleaning-services-florida",
    "vacation-rental-maintenance-florida",
    "vacation-rental-marketing-florida",
    "vacation-rental-guest-screening",
    "maximize-vacation-rental-income-florida",
    "increase-vacation-rental-bookings"
  ]) {
    assert.equal(ownerHub.includes(retired), false, `owner hub still links retired ${retired}`);
  }

  assert.equal(
    ownerHub.includes("/property-management/vacation-rental-insurance-florida/"),
    false,
    "owner hub must not promote the quarantined insurance guide"
  );
});

test("remaining orphan guides, stays, and owner scenarios are routed into the hub pages", () => {
  const guidesHub = fs.readFileSync(path.join(projectRoot, "src", "guides", "index.njk"), "utf8");
  const ownerHub = fs.readFileSync(path.join(projectRoot, "src", "property-management", "index.njk"), "utf8");

  for (const marker of [
    "/guides/anna-maria-island-noise-ordinance-guide/",
    "/guides/bradenton-insider-guide/",
    "/guides/snowbirds-guide-extended-stays-florida/",
    "5-bedroom-vacation-rentals-florida",
    "vacation-rentals-sleeps-16-florida"
  ]) {
    assert.equal(guidesHub.includes(marker), true, `guides hub still missing ${marker}`);
  }

  for (const marker of [
    "/property-management/sell-vacation-rental-property-florida/",
    "/property-management/switch-from-airbnb-self-manage/",
    "/property-management/vacation-rental-interior-design-florida/",
    "/property-management/vacation-rental-licensing-florida/",
    "/property-management/vacation-rental-management-siesta-key/",
    "/property-management/vacation-rental-photography-florida/",
    "/property-management/vrbo-management-services-florida/",
    "/property-management/condo-rental-management-florida/"
  ]) {
    assert.equal(ownerHub.includes(marker), true, `owner hub still missing ${marker}`);
  }
});

test("strong guide pages link to the selected indexation rescue targets", () => {
  const marketReport = fs.readFileSync(
    path.join(projectRoot, "src", "guides", "florida-gulf-coast-vacation-rental-market-report-2026.html"),
    "utf8"
  );
  const bradentonVsSarasota = fs.readFileSync(
    path.join(projectRoot, "src", "guides", "bradenton-vs-sarasota.html"),
    "utf8"
  );
  const thingsToDoBradenton = fs.readFileSync(
    path.join(projectRoot, "src", "guides", "things-to-do-bradenton-fl.html"),
    "utf8"
  );
  const ownerBenchmark = fs.readFileSync(
    path.join(projectRoot, "src", "research", "owner-fee-revenue-leak-benchmark-2026.njk"),
    "utf8"
  );

  assert.equal(
    ownerBenchmark.includes("/property-management/vacation-rental-licensing-florida/"),
    true,
    "owner benchmark must keep the licensing index-rescue inbound link (regressed in #454, re-landed via fix/relink-licensing-index-rescue)"
  );

  for (const marker of [
    "/property-management/condo-rental-management-florida/",
    "/property-management/#cleaning-maintenance"
  ]) {
    assert.equal(marketReport.includes(marker), true, `market report missing ${marker}`);
  }

  assert.equal(
    marketReport.includes("/property-management/vacation-rental-insurance-florida/"),
    false,
    "market report must not promote the quarantined insurance guide"
  );

  for (const marker of [
    "/stays/vacation-rentals-sleeps-12-florida/",
    "/stays/accessible-vacation-rentals-florida/"
  ]) {
    assert.equal(bradentonVsSarasota.includes(marker), true, `Bradenton vs Sarasota missing ${marker}`);
  }

  for (const marker of [
    "/stays/canal-homes-with-boat-dock/",
    "/stays/vacation-rentals-with-game-room/"
  ]) {
    assert.equal(thingsToDoBradenton.includes(marker), true, `things to do Bradenton missing ${marker}`);
  }
});

test("stay hub exists and child stay pages link back to it", () => {
  const staysHub = fs.readFileSync(path.join(projectRoot, "src", "stays", "index.njk"), "utf8");
  const staysTemplate = fs.readFileSync(path.join(projectRoot, "src", "stays", "stays.njk"), "utf8");

  for (const marker of [
    "Destination collections",
    "Collections by trip and amenities",
    '/stays/{{ page.slug }}/',
    'page.destination == section.key',
    "/properties/",
    "/guides/where-to-stay-near-anna-maria-island/"
  ]) {
    assert.equal(staysHub.includes(marker), true, `stay hub missing ${marker}`);
  }

  assert.equal(staysTemplate.includes('href="/stays/"'), true, "stay template should link back to the /stays/ hub");
  assert.equal(staysTemplate.includes('"name": "Stay Collections"'), true, "stay breadcrumb schema should include the hub");
});

test("guest footer links the research hub so /research/ is not an orphan", () => {
  const researchHub = fs.readFileSync(path.join(projectRoot, "src", "research", "index.njk"), "utf8");
  const guestFooter = fs.readFileSync(
    path.join(projectRoot, "src", "_includes", "partials", "guest-footer.njk"),
    "utf8"
  );

  assert.equal(researchHub.includes('permalink: "/research/"'), true, "research hub source must keep /research/");
  assert.equal(
    /name=["']robots["']\s+content=["']index,\s*follow["']/.test(researchHub),
    true,
    "research hub must stay indexable"
  );
  assert.equal(
    /href=["']\/research\/["']/.test(guestFooter),
    true,
    "guest footer must include a crawlable href to /research/"
  );
});

test("internal link graph excludes generated noindex stay pages", () => {
  const result = spawnSync(
    "python3",
    [
      ".agents/skills/internal-link-targeting/scripts/analyze_internal_link_graph.py",
      "--repo",
      ".",
      "--format",
      "json"
    ],
    {
      cwd: projectRoot,
      encoding: "utf8"
    }
  );

  assert.equal(result.status, 0, result.stderr);
  const graph = JSON.parse(result.stdout);
  const excludedPages = new Set(graph.excluded_pages || []);
  const suggestedTargets = new Set((graph.donor_suggestions || []).map((row) => row.target_page));
  const underlinkedPages = new Set((graph.top_underlinked || []).map((row) => row.page));

  for (const slug of seoGovernance.staysNoindexSlugs) {
    const url = `/stays/${slug}/`;
    assert.equal(excludedPages.has(url), true, `${url} should be excluded from the link graph`);
    assert.equal(underlinkedPages.has(url), false, `${url} should not be an underlinked target`);
    assert.equal(suggestedTargets.has(url), false, `${url} should not receive donor suggestions`);
  }
});
