const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..", "..");
const partials = path.join(root, "src", "_includes", "partials");
const read = (name) => fs.readFileSync(path.join(partials, name), "utf8");
const statement = read("owner-fee-statement.njk");
const faq = read("owner-management-faq.njk");
const feeSection = read("owner-fee-section.njk");
const hub = fs.readFileSync(path.join(root, "src", "property-management", "index.njk"), "utf8");
const guide = require(path.join(root, "src", "_data", "ownerFeeGuide.json"));

const OPENER =
  "Seascape Vacations charges most homes a 20% management fee on net rent, not gross. A separate admin fee of $85 a month pays for booking and accounting software.";
const ADMIN_ANSWER =
  "The $85 a month admin fee pays for booking and accounting software. It is billed every month, including months with no bookings.";
const MAINTENANCE_ANSWER =
  "You pay maintenance, repairs, and deep cleans at actual cost, with no markup. You can pay them from your card, or Seascape can pay them and the cost is reimbursed on your monthly owner statement.";
const NOTICE_ANSWER =
  "Our standard agreement includes 90 days of written notice from the owner, or 60 days of written notice from Seascape. Every agreement can be tailored to your home, and your signed agreement spells out your terms.";
const BANNED_PUBLISHED_FEE = /from 17%|17–20%|17-20%|\b17%\b|\$2,000|\$2000|\$0 onboarding|monthly minimum|contractor surcharge|Anchor Down|Hostaway|Guesty|PriceLabs/i;

test("owner fee statement is the approved two-sentence answer", () => {
  assert.equal(statement.trim(), OPENER);
  assert.ok(OPENER.trim().split(/\s+/).length <= 40);
  assert.equal(BANNED_PUBLISHED_FEE.test(statement), false);
  assert.equal(/[—–;]/.test(statement), false);
  assert.equal(statement.includes("Patrick"), false);
});

test("owner hub fee section states the approved terms directly under the heading", () => {
  assert.equal(hub.includes('{% include "partials/owner-fee-section.njk" %}'), true);
  assert.match(hub, /pageUpdated: "2026-12-11"/);
  assert.match(hub, /"dateModified": "2026-12-11"/);
  assert.match(hub, /Sawyer and Patrick set the pricing and walk you through the reasoning whenever you want it/);
  assert.equal(hub.includes("Patrick sets the pricing"), false);
  assert.match(
    feeSection,
    /<h2 id="fee-title">Vacation rental management fees in Bradenton and Sarasota<\/h2>\s*<p>\{% include "partials\/owner-fee-statement\.njk" %\}<\/p>/
  );
  assert.match(feeSection, /Fee details as of December 11, 2026/);
  assert.match(feeSection, /Sawyer and Patrick, \(941\) 704-8545/);
  assert.match(feeSection, /90 days of written notice from the owner, or 60 days of written notice from Seascape/);
  assert.equal(feeSection.includes("priceSpecification"), false);
  assert.equal(feeSection.includes("Offer"), false);
  assert.equal(BANNED_PUBLISHED_FEE.test(feeSection), false);
  assert.equal(/[—–;]/.test(feeSection), false);
});

test("owner-fee benchmark pricing note reuses the same statement partial", () => {
  const benchmark = fs.readFileSync(
    path.join(root, "src", "research", "owner-fee-revenue-leak-benchmark-2026.njk"),
    "utf8"
  );
  assert.equal(benchmark.includes('{% include "partials/owner-fee-statement.njk" %}'), true);
  assert.equal(benchmark.includes("Seascape charges a share of net rent, lower for homes that earn more"), false);
  assert.match(benchmark, /Most homes pay 20% of net rent plus \$85 a month/);
});

test("owner FAQ fee answers match the FAQPage JSON-LD and do not add a second FAQPage", () => {
  assert.equal((faq.match(/"@type": "FAQPage"/g) || []).length, 1);
  assert.equal(faq.includes("priceSpecification"), false);
  assert.equal(faq.includes('"@type": "Offer"'), false);
  assert.equal(faq.includes('{% include "partials/owner-fee-statement.njk" %}'), true);
  for (const passage of [OPENER, ADMIN_ANSWER, MAINTENANCE_ANSWER, NOTICE_ANSWER]) {
    assert.equal(faq.includes(passage), true, passage);
    assert.equal(faq.includes(`"text": "${passage}"`), true, passage);
  }
  assert.equal(BANNED_PUBLISHED_FEE.test(faq), false);
  assert.equal(faq.includes("Patrick quotes"), false);
  assert.equal(/[—–;]/.test(faq), false);
});

test("owner fee copy still rejects 17 percent, a monthly minimum, and an empty sample", () => {
  assert.equal(BANNED_PUBLISHED_FEE.test("Vacation rental management from 17%."), true);
  assert.equal(BANNED_PUBLISHED_FEE.test("Our fee is 17–20% of net rent, plus a monthly minimum."), true);
  assert.equal(BANNED_PUBLISHED_FEE.test("There is a $2,000 onboarding fee."), true);
  assert.equal(BANNED_PUBLISHED_FEE.test(OPENER), false);
  assert.equal(BANNED_PUBLISHED_FEE.test(""), false);
});

test("unheld fees page repeats the approved fee and drops the November 20 passage", () => {
  const feePage = require(path.join(root, "src", "_data", "seoPages.json")).owner.find(
    (entry) => entry.slug === "vacation-rental-management-fees-florida"
  );
  const charge = "How much does Seascape charge to manage a vacation rental?";
  const answer = feePage.faqs.find((faq) => faq.q === charge).a;
  assert.equal(feePage.objections.find((item) => item.question === charge).answer, answer);
  assert.match(answer, /Seascape Vacations charges most homes a 20% management fee on net rent, not gross\./);
  assert.match(answer, /A separate admin fee of \$85 a month pays for booking and accounting software\./);
  assert.match(answer, /Once a home's rate is set, Seascape does not raise it back up at review\./);
  assert.match(answer, /90 days of written notice from the owner, or 60 days of written notice from Seascape/);
  assert.doesNotMatch(answer, /share of your home's net rent|canned public figure|\b17%|onboarding|surcharge|Hostaway|QuickBooks/i);
  assert.equal(/[—–;]/.test(answer), false);
  assert.notEqual(answer.trim(), "");
});

test("Seascape rows in the fee guide match the published hub fee", () => {
  const rows = [...guide.heroStackRows, ...guide.publishedFeeRows].filter((row) => row.title === "Seascape management");
  assert.equal(rows.length, 2);
  for (const row of rows) {
    const text = `${row.detail || ""} ${row.value || ""} ${row.rate || ""} ${row.coverage || ""}`;
    assert.match(text, /20% of net rent \(most homes\) \+ \$85\/mo admin fee/);
    assert.equal(BANNED_PUBLISHED_FEE.test(text), false);
    assert.equal(/[—–;]/.test(text), false);
  }
});
