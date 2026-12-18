"use strict";

// Owner Wave 1 (2026-12-14): six thin owner pages fold into /property-management/.
const FOLDED = [
  "vacation-rental-cleaning-services-florida",
  "vacation-rental-maintenance-florida",
  "vacation-rental-marketing-florida",
  "vacation-rental-guest-screening",
  "maximize-vacation-rental-income-florida",
  "increase-vacation-rental-bookings"
];

const OWNER_WAVE1_REDIRECT_TARGETS = FOLDED.map((slug) => ({
  path: "/property-management/" + slug + "/",
  status: 301,
  followRedirects: false,
  location: "/property-management/"
}));

function requireOwnerWave1Hub(body) {
  const { requireIncludes, requireExcludes } = require("./assert-live-smoke");
  requireIncludes("/property-management/ Sarasota Airbnb link", body, ['href="/property-management/airbnb-management-services-sarasota/"']);
  requireIncludes("/property-management/ Wave 1 owner hub", body, [
    "Seascape Vacations is run by Sawyer and Patrick, the two local owners.",
    "Updated December 14, 2026",
    ...["listing", "pricing", "guest-screening", "cleaning-maintenance", "payouts"].map((id) => 'id="' + id + '"'),
    "How do you screen guests?",
    "Guest screening, messaging and the stay itself are handled by a local person, not a call center.",
    "Where is my home listed, and how do you fill the calendar?",
    "When do I get paid, and how do I see how the home is doing?",
    "You are paid monthly once stay payouts land."
  ]);
  requireExcludes(
    "/property-management/ Wave 1 retired owner links",
    body,
    FOLDED.map((slug) => 'href="/property-management/' + slug + '/"')
  );
}

function requireMarketReportNoindex(body) {
  const { requireIncludes } = require("./assert-live-smoke");
  requireIncludes("/guides/florida-gulf-coast-vacation-rental-market-report-2026/", body, ['<meta name="robots" content="noindex, follow">']);
}

module.exports = { OWNER_WAVE1_REDIRECT_TARGETS, requireOwnerWave1Hub, requireMarketReportNoindex };
