const test = require("node:test");
const assert = require("node:assert/strict");

const {
  businessDateStamp,
  isCurrentAvailabilityRange,
  normalizeAvailability
} = require("../cache/normalize-hostaway");
const {
  validateSafePropertyProjection,
  validateHostawayAvailabilityPayload
} = require("../cache/sync-hostaway-build-cache");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  main,
  shouldRequirePropertiesAvailabilityOutput,
  validatePropertiesAvailabilityOutput
} = require("./validate-properties-availability-output");
const {
  calendarDaysFromBookingEngineResponse,
  toBookingEngineHostname
} = require("../cache/booking-engine-calendar");

test("availability ranges use the New York business date and reject expired or malformed dates", () => {
  const now = Date.parse("2026-07-17T00:30:00.000Z");

  assert.equal(businessDateStamp(now), "2026-07-16");
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "2026-07-16", endDate: "2026-07-17" },
      { now }
    ),
    true
  );
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "2026-07-15", endDate: "2026-07-17" },
      { now }
    ),
    false
  );
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "not-a-date", endDate: "2026-07-17" },
      { now }
    ),
    false
  );
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "2026-07-16-extra", endDate: "2026-07-17" },
      { now }
    ),
    false
  );
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "2026-02-30", endDate: "2026-07-17" },
      { now }
    ),
    false
  );
  assert.equal(
    isCurrentAvailabilityRange(
      { startDate: "2026-07-16", endDate: "2026-07-16" },
      { now }
    ),
    false
  );
});

test("normalizeAvailability derives the next bookable card range from Hostaway calendar days", () => {
  const calendarDays = [
    { date: "2026-05-03", isAvailable: 0, price: 425, minimumStay: 3 },
    { date: "2026-05-04", isAvailable: 0, price: 425, minimumStay: 3 },
    { date: "2026-05-05", isAvailable: 0, price: 425, minimumStay: 3 },
    { date: "2026-05-06", isAvailable: 0, price: 425, minimumStay: 3 },
    { date: "2026-05-07", isAvailable: 0, price: 425, minimumStay: 3 },
    { date: "2026-05-08", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-09", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-10", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-11", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-12", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-13", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-14", isAvailable: 1, price: 425, minimumStay: 3 },
    { date: "2026-05-15", isAvailable: 0, price: 425, minimumStay: 3 }
  ];

  const availability = normalizeAvailability(calendarDays, {
    syncedAt: "2026-05-03T22:00:00.000Z",
    windowStart: "2026-05-03",
    windowEnd: "2026-10-30",
    basePrice: 450
  });

  assert.equal(availability.source, "hostaway");
  assert.deepEqual(availability.nextAvailable, {
    startDate: "2026-05-08",
    endDate: "2026-05-15",
    label: "May 08 - May 15",
    nights: 7,
    nightlyRate: 425,
    subcopy: "7 nights from $425/night - Direct booking"
  });
  assert.deepEqual(availability.monthNights, [
    { label: "NIGHTS IN MAY", value: 7 },
    { label: "NIGHTS IN JUN", value: 0 }
  ]);
  assert.equal(availability.weekendsLeft, 1);
});

const checkoutDayFixture = [
  { date: "2026-05-03", isAvailable: 1, minimumStay: 2, price: 360 },
  { date: "2026-05-04", isAvailable: 1, minimumStay: 2, price: 380 }
];
const checkoutDayOptions = { preferredNights: 2, windowStart: "2026-05-03" };

test("normalizeAvailability skips a checkout-closed date and considers later starts", () => {
  const blockedDeparture = { date: "2026-05-05", isAvailable: 0, closedOnDeparture: "true" };
  assert.equal(normalizeAvailability(
    [...checkoutDayFixture, blockedDeparture], checkoutDayOptions
  ).nextAvailable, null);

  const availability = normalizeAvailability([
    ...checkoutDayFixture,
    blockedDeparture,
    { date: "2026-05-07", isAvailable: 1, minimumStay: 2 },
    { date: "2026-05-08", isAvailable: 1 },
    { date: "2026-05-09", isAvailable: 0 }
  ], checkoutDayOptions);
  assert.equal(availability.nextAvailable.startDate, "2026-05-07");
  assert.equal(availability.nextAvailable.endDate, "2026-05-09");
});

test("normalizeAvailability does not infer an unobserved checkout day", () => {
  assert.equal(normalizeAvailability([
    ...checkoutDayFixture,
    { date: "2026-05-06", isAvailable: 0 }
  ], checkoutDayOptions).nextAvailable, null);
});

test("normalizeAvailability allows checkout on a reserved night and excludes its rate", () => {
  const availability = normalizeAvailability([
    ...checkoutDayFixture,
    { date: "2026-05-05", status: "reserved", isAvailable: 0, closedOnDeparture: "0", price: 900 }
  ], checkoutDayOptions);
  assert.equal(availability.nextAvailable.startDate, "2026-05-03");
  assert.equal(availability.nextAvailable.endDate, "2026-05-05");
  assert.equal(availability.nextAvailable.nights, 2);
  assert.equal(availability.nextAvailable.nightlyRate, 370);
});

test("normalizeAvailability can shorten a preferred range without dropping below the arrival minimum", () => {
  const availability = normalizeAvailability([
    ...checkoutDayFixture,
    { date: "2026-05-05", isAvailable: 1 },
    { date: "2026-05-06", isAvailable: 0, closedOnDeparture: 1 }
  ], { ...checkoutDayOptions, preferredNights: 3 });
  assert.equal(availability.nextAvailable.startDate, "2026-05-03");
  assert.equal(availability.nextAvailable.endDate, "2026-05-05");
  assert.equal(availability.nextAvailable.nights, 2);
});

test("normalizeAvailability refuses to invent next dates when available runs miss minimum stay", () => {
  const availability = normalizeAvailability(
    [
      { date: "2026-05-03", isAvailable: 1, minimumStay: 4 },
      { date: "2026-05-04", isAvailable: 1, minimumStay: 4 },
      { date: "2026-05-05", isAvailable: 0, minimumStay: 4 }
    ],
    {
      syncedAt: "2026-05-03T22:00:00.000Z",
      windowStart: "2026-05-03",
      windowEnd: "2026-05-06"
    }
  );

  assert.equal(availability.nextAvailable, null);
});

test("normalizeAvailability uses singular night copy for one-night openings", () => {
  const availability = normalizeAvailability(
    [
      { date: "2026-05-11", isAvailable: 1, price: 370, minimumStay: 1 },
      { date: "2026-05-12", isAvailable: 0, price: 370, minimumStay: 1 }
    ],
    {
      syncedAt: "2026-05-03T22:00:00.000Z",
      windowStart: "2026-05-03",
      windowEnd: "2026-05-13"
    }
  );

  assert.equal(availability.nextAvailable.subcopy, "1 night from $370/night - Direct booking");
});

test("normalizeAvailability requires contiguous calendar days for a displayed range", () => {
  const availability = normalizeAvailability(
    [
      { date: "2026-05-03", isAvailable: 1, minimumStay: 2 },
      { date: "2026-05-05", isAvailable: 1, minimumStay: 2 },
      { date: "2026-05-06", isAvailable: 0, minimumStay: 2 }
    ],
    {
      syncedAt: "2026-05-03T22:00:00.000Z",
      windowStart: "2026-05-03",
      windowEnd: "2026-05-07"
    }
  );

  assert.equal(availability.nextAvailable, null);
});

test("booking engine calendar adapter exposes Hostaway day objects without private API credentials", () => {
  const days = calendarDaysFromBookingEngineResponse({
    status: "success",
    result: {
      "2026-05-03": { date: "2026-05-03", isAvailable: 0 },
      "2026-05-04": { date: "2026-05-04", isAvailable: 1 }
    }
  });

  assert.deepEqual(days, [
    { date: "2026-05-03", isAvailable: 0 },
    { date: "2026-05-04", isAvailable: 1 }
  ]);
  assert.equal(toBookingEngineHostname("https://book.seascape-vacations.com"), "book.seascape-vacations.com");
});

test("booking engine calendar adapter fails closed on a non-success Hostaway payload", () => {
  assert.throws(
    () => calendarDaysFromBookingEngineResponse({ status: "fail", result: {} }),
    /booking-engine-calendar-unavailable/
  );
  assert.throws(
    () => calendarDaysFromBookingEngineResponse(null),
    /booking-engine-calendar-unavailable/
  );
  assert.throws(
    () => calendarDaysFromBookingEngineResponse({ status: "success" }),
    /booking-engine-calendar-unavailable/
  );
});

test("availability output gate runs off-Netlify instead of skip-as-pass", () => {
  assert.equal(shouldRequirePropertiesAvailabilityOutput({}), true);
  assert.equal(shouldRequirePropertiesAvailabilityOutput({ NETLIFY: "true" }), true);
  assert.equal(shouldRequirePropertiesAvailabilityOutput({ SEASCAPE_REQUIRE_PROPERTIES_AVAILABILITY: "1" }), true);

  const previousOutputPath = process.env.PROPERTIES_AVAILABILITY_OUTPUT_PATH;
  process.env.PROPERTIES_AVAILABILITY_OUTPUT_PATH = "/tmp/site-4-missing-properties.html";
  delete process.env.NETLIFY;
  delete process.env.SEASCAPE_REQUIRE_PROPERTIES_AVAILABILITY;
  try {
    assert.throws(
      () => main(),
      /validate-properties-availability-output\.js: missing .* cannot skip-as-pass/
    );
  } finally {
    if (previousOutputPath === undefined) {
      delete process.env.PROPERTIES_AVAILABILITY_OUTPUT_PATH;
    } else {
      process.env.PROPERTIES_AVAILABILITY_OUTPUT_PATH = previousOutputPath;
    }
  }
});

test("rendered availability gate requires unique homes, canonical checkout links and honest price disclosures", () => {
  const card = (slug, id) => '<article class="catalog-card" data-property="' + slug + '" data-availability-mode="checkout"><a href="https://book.seascape-vacations.com/listings/' + id + '">Check dates</a><p>Full price, fees and cancellation terms on the booking page.</p></article>';
  const html = '<div data-catalog-version="waterline-v3">' + card("dockside-dreams",206016) + card("the-oasis",189511) + card("sarasota-luxe",135881) + card("river-house",135880) + card("bradenton-pool-home",487798) + card("blue-house",589288) + card("coastal-stay",599394) + card("relaxing-oasis",607228) + '</div>';
  const report = validatePropertiesAvailabilityOutput(html);
  assert.equal(report.checkoutCardCount, 8);
  for (const broken of [
    html.replace("waterline-v3", "old"),
    html.replace("/listings/206016", "/listings/189511"),
    html.replace("</div>", card("extra-home",123456) + "</div>"),
    html.replace('data-availability-mode="checkout"', ""),
    html.replace("book.seascape-vacations.com", "untrusted.example"),
    html.replace("Full price, fees and cancellation terms on the booking page.", ""),
    html.replace('data-property="the-oasis"', 'data-property="dockside-dreams"'),
    html.replace("</article>", "<span>Availability · live</span></article>"),
    html.replace("</article>", '<details class="catalog-opening">Stale dates</details></article>')
  ]) {
    assert.throws(() => validatePropertiesAvailabilityOutput(broken), /availability output check failed/);
  }
  assert.throws(() => validatePropertiesAvailabilityOutput(html, { expectedCards:4 }), /expected 4 property cards/);
});

test("Hostaway build cache freshness gate rejects missing or stale card availability", () => {
  const freshPayload = {
    properties: [
      {
        slug: "dockside-dreams",
        availability: {
          syncedAt: "2026-05-03T22:00:00.000Z",
          nextAvailable: { startDate: "2026-05-08", endDate: "2026-05-10" }
        }
      },
      {
        slug: "the-oasis",
        availability: {
          syncedAt: "2026-05-03T22:00:00.000Z",
          nextAvailable: { startDate: "2026-05-18", endDate: "2026-05-20" }
        }
      }
    ]
  };

  assert.deepEqual(
    validateHostawayAvailabilityPayload(freshPayload, {
      now: Date.parse("2026-05-04T00:00:00.000Z"),
      requiredSlugs: ["dockside-dreams", "the-oasis"]
    }),
    { checked: 2 }
  );

  assert.throws(
    () =>
      validateHostawayAvailabilityPayload(freshPayload, {
        now: Date.parse("2026-05-06T12:00:00.000Z"),
        requiredSlugs: ["dockside-dreams", "the-oasis"]
      }),
    /stale availability/
  );

  assert.throws(
    () =>
      validateHostawayAvailabilityPayload(
        { properties: [{ slug: "dockside-dreams", availability: null }] },
        {
          now: Date.parse("2026-05-04T00:00:00.000Z"),
          requiredSlugs: ["dockside-dreams", "the-oasis"]
        }
      ),
    /missing next availability.*the-oasis: missing listing/
  );
});

test("safe property projection is validated as the build-time availability surface", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "safe-property-build-"));
  const projectionPath = path.join(dir, "properties-latest.json");
  const syncedAt = new Date().toISOString();
  const startDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const endDate = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const availability = {
    source: "seascape-ops",
    syncedAt,
    nextAvailable: {
      startDate,
      endDate,
      label: "Future 2-night range",
      nights: 2,
      nightlyRate: 425,
      subcopy: "2 nights from $425/night - Direct booking"
    }
  };

  fs.writeFileSync(
    projectionPath,
    JSON.stringify({
      records: [
        { property_slug: "dockside-dreams", listing_map_id: 206016, availability },
        { property_slug: "the-oasis", listing_map_id: 189511, availability },
        { property_slug: "sarasota-luxe", listing_map_id: 135881, availability },
        { property_slug: "river-house", listing_map_id: 135880, availability },
        { property_slug: "bradenton-pool-home", listing_map_id: 487798, availability },
        { property_slug: "blue-house", listing_map_id: 589288, availability },
        { property_slug: "coastal-stay", listing_map_id: 599394, availability }
      ]
    })
  );

  assert.deepEqual(
    validateSafePropertyProjection(projectionPath),
    { checked: 7 }
  );
});

test("safe property projection fails closed when Blue House availability is missing", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "safe-property-missing-blue-"));
  const projectionPath = path.join(dir, "properties-latest.json");
  const syncedAt = new Date().toISOString();
  const startDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const endDate = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const availability = {
    source: "seascape-ops",
    syncedAt,
    nextAvailable: {
      startDate,
      endDate,
      label: "Future 2-night range",
      nights: 2,
      nightlyRate: 425,
      subcopy: "2 nights from $425/night - Direct booking"
    }
  };

  fs.writeFileSync(
    projectionPath,
    JSON.stringify({
      records: [
        { property_slug: "dockside-dreams", listing_map_id: 206016, availability },
        { property_slug: "the-oasis", listing_map_id: 189511, availability },
        { property_slug: "sarasota-luxe", listing_map_id: 135881, availability },
        { property_slug: "river-house", listing_map_id: 135880, availability },
        { property_slug: "bradenton-pool-home", listing_map_id: 487798, availability }
      ]
    })
  );

  assert.throws(
    () => validateSafePropertyProjection(projectionPath),
    /blue-house: missing next availability/
  );

  assert.throws(
    () =>
      validateHostawayAvailabilityPayload(
        {
          properties: [
            {
              slug: "dockside-dreams",
              availability: {
                syncedAt: new Date().toISOString(),
                nextAvailable: { startDate: "2099-01-01", endDate: "2099-01-03" }
              }
            }
          ]
        },
        { now: Date.now() }
      ),
    /blue-house: missing listing/
  );
});

test("projection validation and card rendering agree at the freshness deadline", () => {
  const { normalizeAvailabilitySummary } = require("../../src/_data/properties");
  const now = Date.parse("2026-03-01T12:00:00Z");
  const nextAvailable = { startDate: "2026-03-07", endDate: "2026-03-09", label: "March stay", nights: 2 };
  const options = { now, requiredSlugs: ["fixture-home"] };
  const availability = { syncedAt: "2026-02-28T00:00:00Z", nextAvailable };
  const payload = { properties: [{ slug: "fixture-home", availability }] };

  assert.ok(normalizeAvailabilitySummary(availability, now));
  assert.deepEqual(validateHostawayAvailabilityPayload(payload, options), { checked: 1 });
  assert.equal(normalizeAvailabilitySummary(availability, now + 1), null);
  assert.throws(() => validateHostawayAvailabilityPayload(payload, { ...options, now: now + 1 }), /stale availability/);
});
