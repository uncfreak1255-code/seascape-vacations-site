const test = require("node:test");
const assert = require("node:assert/strict");

const {
  OWNER_LEAD_FORM_NAME,
  buildOwnerLeadReceipt,
  relabelOwnerLeadReceipts,
  formatOwnerLeadSummary
} = require("../../netlify/functions/_owner-lead-metrics");

test("owner lead receipt carries sanitized first-touch source fields without PII", () => {
  const receipt = buildOwnerLeadReceipt({
    id: "submission-source-1",
    created_at: "2026-05-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      name: "Sawyer Beck",
      email: "sawyer@example.com",
      phone: "555-555-5555",
      property_address: "123 Palm Ave",
      heard_about: "chatgpt",
      heard_about_prompt: "best vacation rental manager in Bradenton",
      page_slug: "property-management",
      source_page_slug: "property-management",
      market: "florida-gulf-coast",
      lead_type: "owner-revenue-teardown",
      referrer: "https://www.google.com/search?q=private",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      ref: "",
      landing_path: "/guides/bradenton-vs-sarasota/"
    }
  });

  assert.equal(receipt.referrer, "www.google.com");
  assert.equal(receipt.utmSource, "");
  assert.equal(receipt.utmMedium, "");
  assert.equal(receipt.utmCampaign, "");
  assert.equal(receipt.ref, "");
  assert.equal(receipt.landingPath, "/guides/bradenton-vs-sarasota/");
  assert.equal(receipt.sourceCategory, "organic_search");
  assert.equal(receipt.aiReferrer, false);
  assert.equal(receipt.heardAbout, "chatgpt");
  assert.equal("heardAboutPrompt" in receipt, false);
  assert.equal("email" in receipt, false);
  assert.equal("name" in receipt, false);
  assert.equal("client_id" in receipt, false);
  assert.equal("ga_client_id" in receipt, false);

  const aiReceipt = buildOwnerLeadReceipt({
    id: "submission-source-ai",
    created_at: "2026-05-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      page_slug: "property-management",
      source_page_slug: "property-management",
      referrer: "chatgpt.com",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      ref: "",
      landing_path: "/guides/best-time-visit-anna-maria-island/"
    }
  });
  assert.equal(aiReceipt.aiReferrer, true);
  assert.equal(aiReceipt.sourceCategory, "ai_assistant");
  assert.equal(aiReceipt.landingPath, "/guides/best-time-visit-anna-maria-island/");

  const blank = buildOwnerLeadReceipt({
    id: "submission-source-blank",
    created_at: "2026-05-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      page_slug: "property-management",
      source_page_slug: "property-management",
      referrer: "",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      ref: "",
      landing_path: "/property-management/"
    }
  });
  assert.equal(blank.referrer, "");
  assert.equal(blank.landingPath, "/property-management/");
  assert.equal(blank.sourceCategory, "direct_unknown");
  assert.equal(blank.aiReferrer, false);

  const legacy = buildOwnerLeadReceipt({
    id: "submission-source-legacy",
    created_at: "2026-05-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      page_slug: "property-management",
      source_page_slug: "property-management"
    }
  });
  assert.equal("referrer" in legacy, false);
  assert.equal("landingPath" in legacy, false);
  assert.equal("sourceCategory" in legacy, false);
  assert.equal("aiReferrer" in legacy, false);

  const droppedPath = buildOwnerLeadReceipt({
    id: "submission-source-bad-path",
    created_at: "2026-05-12T12:00:00.000Z",
    form_name: OWNER_LEAD_FORM_NAME,
    data: {
      page_slug: "property-management",
      referrer: "www.google.com",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      ref: "",
      landing_path: "/guides/x/?email=owner@example.com"
    }
  });
  assert.equal(droppedPath.landingPath, "");
  assert.equal(droppedPath.referrer, "www.google.com");
});

test("proof-label relabel keeps sanitized source fields on the receipt and summary", () => {
  const relabeled = relabelOwnerLeadReceipts(
    {
      totalSubmissions: 1,
      bySourcePageSlug: { "property-management": 1 },
      receipts: [
        {
          submissionId: "submission-2",
          createdAt: "2026-05-12T12:05:00.000Z",
          pageSlug: "property-management",
          sourcePageSlug: "property-management",
          market: "florida-gulf-coast",
          leadType: "owner-revenue-teardown",
          referrer: "chatgpt.com",
          utmSource: "",
          utmMedium: "",
          utmCampaign: "",
          ref: "",
          landingPath: "/guides/best-time-visit-anna-maria-island/",
          sourceCategory: "ai_assistant",
          aiReferrer: true,
          heardAbout: "chatgpt"
        }
      ]
    },
    ["submission-2"],
    " Codex Owner Proof 2026 "
  );

  assert.equal(relabeled.metrics.receipts[0].proofLabel, "codex-owner-proof-2026");
  assert.equal(relabeled.metrics.receipts[0].referrer, "chatgpt.com");
  assert.equal(relabeled.metrics.receipts[0].landingPath, "/guides/best-time-visit-anna-maria-island/");
  assert.equal(relabeled.metrics.receipts[0].sourceCategory, "ai_assistant");
  assert.equal(relabeled.metrics.receipts[0].aiReferrer, true);
  assert.equal(relabeled.metrics.receipts[0].heardAbout, "chatgpt");

  const summary = formatOwnerLeadSummary(relabeled.metrics);
  assert.equal(summary.receipts[0].proofLabel, "codex-owner-proof-2026");
  assert.equal(summary.receipts[0].referrer, "chatgpt.com");
  assert.equal(summary.receipts[0].landingPath, "/guides/best-time-visit-anna-maria-island/");
  assert.equal(summary.receipts[0].aiReferrer, true);
  assert.equal("heardAboutPrompt" in summary.receipts[0], false);
});
