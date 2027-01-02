const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const stayPages = JSON.parse(
  fs.readFileSync(path.join(projectRoot, "src", "_data", "seoPages.json"), "utf8")
).vacationer;

function getStayPage(slug) {
  const page = stayPages.find((entry) => entry.slug === slug);
  assert.ok(page, `missing stay page ${slug}`);
  return page;
}

test("stays template exposes the shared modules required for money-page landers", () => {
  const staysTemplate = fs.readFileSync(path.join(projectRoot, "src", "stays", "stays.njk"), "utf8");

  for (const marker of [
    "seoPage.tripMatchCards",
    "seoPage.valueComparison",
    "seoPage.relatedGuideLinks",
    "This trip fits best when",
    "How this stay path compares",
    "Use these guides before you book"
  ]) {
    assert.equal(staysTemplate.includes(marker), true, `stays template missing ${marker}`);
  }
});

test("priority AMI stay money pages carry trip-match, value-comparison, and guide-routing data", () => {
  for (const slug of [
    "anna-maria-island-vacation-rentals"
  ]) {
    const page = getStayPage(slug);

    assert.equal(Array.isArray(page.tripMatchCards), true, `${slug} missing tripMatchCards`);
    assert.equal(page.tripMatchCards.length >= 3, true, `${slug} should carry at least 3 tripMatchCards`);
    assert.equal(typeof page.valueComparison, "object", `${slug} missing valueComparison`);
    assert.equal(Array.isArray(page.valueComparison?.rows), true, `${slug} missing valueComparison rows`);
    assert.equal(page.valueComparison.rows.length >= 3, true, `${slug} should carry at least 3 valueComparison rows`);
    assert.equal(Array.isArray(page.relatedGuideLinks), true, `${slug} missing relatedGuideLinks`);
    assert.equal(page.relatedGuideLinks.length >= 3, true, `${slug} should carry at least 3 relatedGuideLinks`);
  }
});

test("AMI money page stays honest about near-island positioning instead of faking beachfront inventory", () => {
  const amiPage = getStayPage("anna-maria-island-vacation-rentals");
  const serialized = JSON.stringify(amiPage).toLowerCase();

  assert.match(serialized, /mainland bradenton/, "AMI page should explain the near-island tradeoff");
  assert.equal(
    amiPage.matchingProperties.includes("sarasota-luxe"),
    false,
    "AMI page should not feature Sarasota Luxe as an AMI beach base"
  );
  assert.equal(serialized.includes("anna-maria-island-beachfront-rentals"), false, "retired beachfront page must stay unlinked");
});

test("AMI vacation rentals page does not promise free water-sports gear that is not actually included", () => {
  const amiPage = getStayPage("anna-maria-island-vacation-rentals");
  const serialized = JSON.stringify(amiPage).toLowerCase();

  for (const staleClaim of [
    "complimentary kayaks",
    "complimentary beach gear, kayaks, and fishing equipment",
    "we also provide complimentary beach gear, kayaks, and fishing equipment"
  ]) {
    assert.equal(serialized.includes(staleClaim), false, `AMI stay page should not include ${staleClaim}`);
  }
});

test("AMI vacation rentals page keeps near-island truth, head-term H1, drive facts, and inventory FAQs first", () => {
  const amiPage = getStayPage("anna-maria-island-vacation-rentals");
  const serialized = JSON.stringify(amiPage).toLowerCase();
  const faqQuestions = (amiPage.faqs || []).map((faq) => faq.question || faq.q || "");

  assert.match(amiPage.title, /^Anna Maria Island Vacation Rentals/);
  assert.match(amiPage.title, /Bradenton|Near-Island|near/i);
  assert.match(amiPage.h1, /Anna Maria Island Vacation Rentals/);
  assert.match(amiPage.h1, /Bradenton|Near|near/);
  assert.match(amiPage.intro, /Dockside Dreams/);
  assert.match(amiPage.intro, /The Oasis/);
  assert.match(amiPage.intro, /River House/);
  assert.match(amiPage.intro, /mainland Bradenton|not on-island/i);

  assert.equal(Array.isArray(amiPage.propertyFacts), true);
  assert.equal(amiPage.propertyFacts.length >= 3, true);
  assert.match(JSON.stringify(amiPage.propertyFacts), /2\.9 mi|5\.4 mi|about 5 mi \/ 15 min/);

  assert.equal(faqQuestions[0], "Are these rentals on Anna Maria Island?");
  assert.ok(
    faqQuestions.includes("Where should I stay on Anna Maria Island with young kids?"),
    "family/kids FAQ should be present"
  );
  assert.ok(
    faqQuestions.indexOf("Are these rentals on Anna Maria Island?")
      < faqQuestions.indexOf("What is there to do on Anna Maria Island?"),
    "location FAQ should precede destination-fluff FAQs"
  );

  assert.equal(serialized.includes("every seascape vacation rental"), false);
  assert.match(serialized, /does not list on-island inventory/);
  assert.match(serialized, /mainland bradenton/);
  assert.match(serialized, /not on-island addresses|require a drive to the island/);
  assert.match(
    JSON.stringify(amiPage.faqs.find((faq) => /Are these rentals on Anna Maria Island/.test(faq.question))),
    /No\. These homes are in mainland Bradenton/
  );
  assert.match(
    JSON.stringify(amiPage.faqs),
    /\{pool-heat:policy\}/
  );

  assert.deepEqual(amiPage.matchingProperties, [
    "dockside-dreams",
    "the-oasis",
    "river-house"
  ]);
});

test("family AMI guide links into the near-island stay money page without on-island inventory claims", () => {
  const guidePath = path.join(projectRoot, "src", "guides", "family-vacation-anna-maria-island.html");
  const source = fs.readFileSync(guidePath, "utf8");
  assert.match(source, /\/stays\/anna-maria-island-vacation-rentals\//);
  assert.match(source, /mainland Bradenton, not on the island/i);
  assert.match(source, /data-track-event="guide_book_direct_click"/);
  assert.doesNotMatch(
    source,
    /Seascape[^.?]{0,80}(?:homes?|rentals?)[^.?]{0,40}on Anna Maria Island/i
  );
});

test("AMI comparison and planning guides route into surviving stay pages", () => {
  const guides = {
    "src/guides/anna-maria-island-vs-siesta-key.html": "/stays/bradenton-vacation-rentals-near-beaches/",
    "src/guides/siesta-key-vs-anna-maria-island-families.html": "/stays/bradenton-vacation-rentals-near-beaches/",
    "src/guides/best-time-visit-anna-maria-island.html": "/stays/large-group-vacation-rentals-bradenton/"
  };

  for (const [guide, second] of Object.entries(guides)) {
    const source = fs.readFileSync(path.join(projectRoot, guide), "utf8");

    for (const href of ["/stays/anna-maria-island-vacation-rentals/", second]) {
      assert.equal(source.includes(href), true, `${guide} should include ${href}`);
    }
    assert.equal(source.includes("/stays/anna-maria-island-beachfront-rentals/"), false, `${guide} must not link the retired page`);
  }
});

test("best-time guide exposes an early tracked seasonal stay choice", () => {
  const guidePath = path.join(
    projectRoot,
    "src",
    "guides",
    "best-time-visit-anna-maria-island.html"
  );
  const source = fs.readFileSync(guidePath, "utf8");
  const decisionSurface = source.match(
    /<section[^>]*data-season-stay-choice[^>]*>[\s\S]*?<\/section>/
  );

  assert.ok(decisionSurface, "best-time guide should expose data-season-stay-choice");

  for (const href of [
    "/stays/anna-maria-island-vacation-rentals/",
    "/stays/large-group-vacation-rentals-bradenton/"
  ]) {
    assert.match(decisionSurface[0], new RegExp(`href=["']${href}["']`));
  }

  assert.equal(
    (decisionSurface[0].match(/data-track-event="guide_book_direct_click"/g) || []).length,
    2,
    "both seasonal stay choices should emit guide_book_direct_click"
  );
  assert.equal(
    (decisionSurface[0].match(/data-guide-slug="best-time-visit-anna-maria-island"/g) || []).length,
    2,
    "both seasonal stay choices should retain the guide slug"
  );
  assert.equal(
    (decisionSurface[0].match(/data-placement="best_time_season_choice"/g) || []).length,
    2,
    "only the early seasonal choices should carry the scoped readback placement"
  );
  assert.match(
    decisionSurface[0],
    /near-island homes by beach drive time[\s\S]*Bradenton homes picked for larger groups/,
    "the module must say plainly how the two choices differ"
  );
});

test("best-time guide uses its valid seasonal hero and current article metadata", () => {
  const guidePath = path.join(
    projectRoot,
    "src",
    "guides",
    "best-time-visit-anna-maria-island.html"
  );
  const source = fs.readFileSync(guidePath, "utf8");
  const seasonalHero = "anna-maria-island-seasonal-hero.jpg";

  assert.equal(
    (source.match(new RegExp(seasonalHero, "g")) || []).length,
    4,
    "the visible hero, Open Graph, Twitter, and Article metadata should use the seasonal image"
  );
  assert.equal(
    source.includes("anna-maria-island-og.jpg"),
    false,
    "the guide should not replace the shared Anna Maria Island image"
  );
  assert.match(source, /"dateModified": "2026-10-22"/);

  for (const filename of ["anna-maria-island-og.jpg", seasonalHero]) {
    const image = fs.readFileSync(path.join(projectRoot, "images", filename));

    assert.ok(image.length > 100_000, `${filename} should contain a complete image payload`);
    assert.deepEqual(
      Array.from(image.subarray(0, 3)),
      [0xff, 0xd8, 0xff],
      `${filename} should begin with a JPEG signature`
    );
    assert.deepEqual(
      Array.from(image.subarray(-2)),
      [0xff, 0xd9],
      `${filename} should end with a JPEG marker`
    );
  }
});
