const path = require("path");
const fs = require("node:fs");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const smokeScriptPath = path.join(projectRoot, "scripts", "recovery", "assert-live-smoke.js");

function loadSmokeModule() {
  delete require.cache[require.resolve(smokeScriptPath)];
  return require(smokeScriptPath);
}

const ALL_PROPERTY_PET_ROUTES = [
  "/properties/the-oasis/",
  "/properties/river-house/",
  "/properties/dockside-dreams/",
  "/properties/sarasota-luxe/",
  "/properties/bradenton-pool-home/",
  "/properties/blue-house/",
  "/properties/coastal-stay/",
  "/properties/relaxing-oasis/"
];

test("live smoke rejects ordinary-pet inquiry copy on all eight homes", () => {
  const smoke = loadSmokeModule();
  for (const route of ALL_PROPERTY_PET_ROUTES) {
    const target = smoke.targets.find(entry => entry.path === route);
    assert.ok(target, route);
    const poolHeat = route === "/properties/dockside-dreams/"
      ? " $40 per night, capped at $280 per stay. There is no charge for pool heat at The Coastal. Approved long-stay flat rates still apply."
      : route === "/properties/relaxing-oasis/"
        ? " Pool heat is included with every stay at Relaxing Oasis, at no extra charge. Water temperature depends on the weather and is not guaranteed."
        : "";
    const faq = ["/properties/the-oasis/", "/properties/river-house/", "/properties/dockside-dreams/", "/properties/sarasota-luxe/"].includes(route)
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

test("live smoke script exposes reusable helpers for unit coverage", () => {
  const smoke = loadSmokeModule();

  assert.equal(Array.isArray(smoke.targets), true, "expected the smoke script to export its target list");
  assert.equal(
    typeof smoke.validateTargetResponse,
    "function",
    "expected the smoke script to export a reusable response validator"
  );
});

test("pool-heat smoke requires the cap in page copy, not just FAQ schema", () => {
  const smoke = loadSmokeModule();
  const cap = "$40 per night, capped at $280 per stay";
  const exceptions = "There is no charge for pool heat at The Coastal. At Relaxing Oasis, pool heat comes with every stay at no extra charge. Approved long-stay flat rates still apply.";
  for (const route of ["/properties/dockside-dreams/", "/stays/vacation-rentals-with-pool-and-hot-tub/"]) {
    const target = smoke.targets.find((entry) => entry.path === route);
    assert.ok(target);
    const pets = route === "/properties/dockside-dreams/" ? "<p>Pets are not permitted at this home. Service animals are welcome without a pet fee.</p>" : "";
    assert.doesNotThrow(() => smoke.validateTargetResponse(target, { statusCode: 200, body: `${pets}<p>${cap}. ${exceptions}</p>` }));
    assert.throws(() => smoke.validateTargetResponse(target, {
      statusCode: 200, body: `${pets}<script type="application/ld+json">"${cap}"</script><p>${exceptions}</p>`
    }), /missing current live marker/);
  }
});

test("Relaxing Oasis smoke rejects stale charges and inclusion confined to schema", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/properties/relaxing-oasis/");
  assert.ok(target);
  const policy = "Pool heat is included with every stay at Relaxing Oasis, at no extra charge. Water temperature depends on the weather and is not guaranteed.";
  const validate = (body) => smoke.validateTargetResponse(target, { statusCode: 200, body });
  assert.doesNotThrow(() => validate(`<p>${policy}</p>`));
  assert.throws(() => validate(`<script type="application/ld+json">${JSON.stringify(policy)}</script>`), /missing current live marker/);
  for (const stale of ["$40", "$280", "For new bookings", "Already-confirmed heat-included", "Optional extras, such as pool heat"]) {
    assert.throws(() => validate(`<p>${policy}</p><p>${stale}</p>`), /stale live marker/);
  }
});

test("properties smoke checks durable property detail hrefs instead of old CTA copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/properties/");

  assert.notEqual(target, undefined, "expected /properties/ to stay in the smoke target list");

  const currentPropertiesBody = fs.readFileSync(path.join(projectRoot, "_site/properties/index.html"), "utf8");

  assert.doesNotThrow(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: currentPropertiesBody
    });
  });

  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replace("Boat size, trailer parking, or who sleeps where.", "Boat size, a dog coming along, or who sleeps where.")
  }), /missing current live marker\(s\): Boat size, trailer parking, or who sleeps where\./);
  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replace("</main>", "<p>Boat size, a dog coming along, or who sleeps where.</p></main>")
  }), /still serving stale live marker\(s\): a dog coming along/);
  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replace("</main>", '<button class="catalog-filter" type="button" data-filter="pet-friendly">Ask about pets</button></main>')
  }), /still serving stale live marker\(s\): Ask about pets, data-filter="pet-friendly"/);

  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replace('<p class="g-card-source">Ratings from Airbnb</p>', "")
  }), /missing current live marker\(s\): <p class="g-card-source">Ratings from Airbnb<\/p>/);
  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replace('class="g-header-owners"', 'class="g-header-x"')
  }), /g-header-owners/);
  assert.equal(currentPropertiesBody.includes("View Details"), false);
  assert.throws(() => smoke.validateTargetResponse(target, {
    statusCode: 200,
    location: null,
    body: currentPropertiesBody.replaceAll("/properties/coastal-stay/", "/missing/")
  }), /properties page is missing stable property detail links/);
  for (const staleBody of [
    currentPropertiesBody.replace('data-max-guests="11"', 'data-max-guests="10"'),
    currentPropertiesBody.replace("Up to 11 guests", "Up to 10 guests")
  ]) {
    assert.throws(() => smoke.validateTargetResponse(target, {
      statusCode: 200, location: null, body: staleBody
    }), /Blue House capacity must be 11 guests/);
  }
});

test("properties smoke rejects missing stable property detail hrefs", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/properties/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <button type="button" data-trip-sheet-open>Dates and guests</button>
          <p class="g-card-source">Ratings from Airbnb</p>
          <button id="reset-filter" type="button">Show all stays</button>
          <p>Boat size, trailer parking, or who sleeps where.</p>
          <span class="g-card-rating" aria-hidden="true">★ 5.0 (112)</span>
          <article>Dockside Dreams</article>
          <article>The Oasis</article>
          <a class="catalog-check-dates" href="https://book.seascape-vacations.com">Check dates</a>
          <a class="g-header-owners" href="/property-management/">Owners</a>
        </main>
      `
    });
  }, /properties page is missing stable property detail links/);
});

test("properties smoke accepts only current New York availability metadata on live cards", () => {
  const smoke = loadSmokeModule();
  const now = Date.parse("2026-07-17T00:30:00.000Z");
  const currentMarkup = `
    <article class="catalog-card" data-next-available-start="2026-07-16" data-next-available-end="2026-07-18">
      <span>Availability · live</span>
    </article>
  `;

  assert.doesNotThrow(() => smoke.validateLiveAvailabilityMarkup(currentMarkup, { now }));
  assert.throws(
    () =>
      smoke.validateLiveAvailabilityMarkup(
        currentMarkup.replace("2026-07-16", "2026-07-15"),
        { now }
      ),
    /expired or malformed live availability/
  );
  assert.throws(
    () =>
      smoke.validateLiveAvailabilityMarkup(
        currentMarkup.replace('data-next-available-start="2026-07-16"', ""),
        { now }
      ),
    /missing date metadata/
  );
  assert.throws(
    () =>
      smoke.validateLiveAvailabilityMarkup(
        currentMarkup.replace("2026-07-18", "not-a-date"),
        { now }
      ),
    /expired or malformed live availability/
  );
});

test("rendered properties smoke validates the post-hydration catalog state", async () => {
  const smoke = loadSmokeModule();
  let closed = false;
  let navigatedTo = "";
  const now = Date.parse("2026-07-17T00:30:00.000Z");
  const chromium = {
    async launch() {
      return {
        async newPage() {
          return {
            async goto(url) {
              navigatedTo = url;
            },
            async waitForFunction() {},
            locator() {
              return {
                async evaluateAll() {
                  return `
                    <article class="catalog-card" data-next-available-start="2026-07-16" data-next-available-end="2026-07-18">
                      <span>Availability · live</span>
                    </article>
                    <article class="catalog-card">
                      <span>Calendar · secure</span>
                    </article>
                  `;
                }
              };
            }
          };
        },
        async close() {
          closed = true;
        }
      };
    }
  };

  const report = await smoke.validateRenderedLiveAvailability("https://example.test", { chromium, now });
  assert.equal(navigatedTo, "https://example.test/properties/");
  assert.deepEqual(report, { checked: 1 });
  assert.equal(closed, true);
});

test("stays smoke locks the customer-facing stay-collection hub", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/");

  assert.notEqual(target, undefined, "expected /stays/ to stay in the smoke target list");

  const currentStayHubBody = `
    <main>
      <p>Stay Collections</p>
      <h1>Compare Gulf Coast private-pool homes by area, group size, and trip priorities</h1>
      <section>
        <h2>Destination collections</h2>
        <a href="/stays/anna-maria-island-vacation-rentals/">Anna Maria Island Vacation Rentals</a>
        <a href="/stays/bradenton-vacation-rentals/">Bradenton Vacation Rentals</a>
        <a href="/stays/bradenton-vacation-rentals-near-beaches/">Bradenton Vacation Rentals Near Beaches</a>
      </section>
      <a href="/properties/">Browse Direct-Book Homes</a>
      <a href="/guides/booking-direct-vacation-rentals/">Book direct with a local Bradenton and Sarasota manager</a>
    </main>
  `;

  assert.doesNotThrow(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: currentStayHubBody
    });
  });
});

test("Sarasota pool stay smoke locks resolved occupancy and heat copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/sarasota-vacation-rentals-with-pool/");

  assert.notEqual(target, undefined, "expected Sarasota pool stay to stay in the smoke target list");

  const currentSarasotaStayBody = `
    <main>
      <h2>Private pool, sleeps 12</h2>
      <p>St. Armands Circle is also reached by car</p>
      <p>are reached by car from Sarasota Luxe</p>
      <p>plus a hot tub (confirm heat terms when booking).</p>
      <a href="/properties/sarasota-luxe/#booking">Check dates at Sarasota Luxe</a>
    </main>
  `;

  assert.doesNotThrow(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: currentSarasotaStayBody
    });
  });
});

test("Sarasota pool stay smoke rejects an intro without the date-panel link", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/sarasota-vacation-rentals-with-pool/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <h2>Private pool, sleeps 12</h2>
          <p>St. Armands Circle is also reached by car</p>
          <p>are reached by car from Sarasota Luxe</p>
          <p>plus a hot tub (confirm heat terms when booking).</p>
        </main>
      `
    });
  }, /missing current live marker/);
});

test("Sarasota pool stay smoke rejects stale included-heat copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/sarasota-vacation-rentals-with-pool/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <h2>Private pool, sleeps 12</h2>
          <p>St. Armands Circle is also reached by car</p>
          <p>are reached by car from Sarasota Luxe</p>
          <p>plus a hot tub included all year.</p>
          <a href="/properties/sarasota-luxe/#booking">Check dates at Sarasota Luxe</a>
        </main>
      `
    });
  }, /missing current live marker|stale live marker/);
});

test("stays smoke rejects leaked internal hub copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p>Stay Collections</p>
          <h1>Use the live stay pages as a real collection hub, not a dead prefix</h1>
          <section>
            <h2>Destination collections</h2>
            <a href="/stays/anna-maria-island-vacation-rentals/">Anna Maria Island Vacation Rentals</a>
            <a href="/stays/bradenton-vacation-rentals/">Bradenton Vacation Rentals</a>
            <a href="/stays/bradenton-vacation-rentals-near-beaches/">Bradenton Vacation Rentals Near Beaches</a>
          </section>
          <a href="/properties/">Browse Direct-Book Homes</a>
          <a href="/guides/booking-direct-vacation-rentals/">See why booking direct changes the total trip cost</a>
        </main>
      `
    });
  }, /stale live marker|missing the live stay-collection hub surface|missing current live marker/);
});

test("stays smoke rejects the retired book-direct trip-cost link copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/stays/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p>Stay Collections</p>
          <h1>Compare Gulf Coast private-pool homes by area, group size, and trip priorities</h1>
          <section>
            <h2>Destination collections</h2>
            <a href="/stays/anna-maria-island-vacation-rentals/">Anna Maria Island Vacation Rentals</a>
            <a href="/stays/bradenton-vacation-rentals/">Bradenton Vacation Rentals</a>
            <a href="/stays/bradenton-vacation-rentals-near-beaches/">Bradenton Vacation Rentals Near Beaches</a>
          </section>
          <a href="/properties/">Browse Direct-Book Homes</a>
          <a href="/guides/booking-direct-vacation-rentals/">See why booking direct changes the total trip cost</a>
        </main>
      `
    });
  }, /missing current live marker|stale live marker/);
});

test("live smoke locks the refreshed AMI vs Siesta SEO markers", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-vs-siesta-key/");

  assert.notEqual(target, undefined, "expected AMI vs Siesta to stay in the smoke target list");

  assert.doesNotThrow(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p>Reviewed June 2026</p>
          <p>Sarasota County's Siesta Beach page for current parking, sand, and award notes</p>
          <p>Siesta Beach has about 950 free spaces, but they can fill during busy periods.</p>
          <p>Nearly pure quartz crystal</p>
          <p>Early-2026 Seascape rate checks used as planning context, not a live quote</p>
        </main>
      `
    });
  });
});

test("live smoke rejects stale AMI vs Siesta proof and rate copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/anna-maria-island-vs-siesta-key/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p>Updated April 2026</p>
          <p>We built this comparison from March 2026 rate checks.</p>
          <p>Siesta Key's fame rests on 99% pure quartz.</p>
          <p>Mainland Bradenton properties are 20–30% lower and AMI rentals run $250–$700/night.</p>
        </main>
      `
    });
  }, /missing current live marker/);
});

test("live smoke locks the refreshed SRQ airport guide markers", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/srq-airport-to-anna-maria-island/");

  assert.notEqual(target, undefined, "expected SRQ airport guide to stay in the smoke target list");

  assert.doesNotThrow(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p class="guide-meta">Reviewed August 19, 2026 • 8 min read</p>
          <p><strong>August 2026 review:</strong> SRQ still lists rental cars, taxis, airport shuttles, Uber, and Lyft as ground transportation options. Treat any fare ranges below as planning ranges, not live quotes.</p>
        </main>
      `
    });
  });
});

test("live smoke rejects stale SRQ airport freshness copy", () => {
  const smoke = loadSmokeModule();
  const target = smoke.targets.find((entry) => entry.path === "/guides/srq-airport-to-anna-maria-island/");

  assert.throws(() => {
    smoke.validateTargetResponse(target, {
      statusCode: 200,
      location: null,
      body: `
        <main>
          <p class="guide-meta">Updated March 2026 • 8 min read</p>
        </main>
      `
    });
  }, /missing current live marker/);
});

test("homepage smoke validates the rendered home journey and rejects missing trip controls", () => {
  const smoke=loadSmokeModule();const target=smoke.targets.find(entry=>entry.path==="/");
  const body=fs.readFileSync(path.join(projectRoot,"_site/index.html"),"utf8");
  assert.doesNotThrow(()=>smoke.validateTargetResponse(target,{statusCode:200,body}));
  assert.throws(()=>smoke.validateTargetResponse(target,{statusCode:200,body:body.replace(/data-guest-trip-form/g,"removed-control")}));
  assert.throws(()=>smoke.validateTargetResponse(target,{statusCode:200,body:body.replace(/g-header-owners/g,"g-header-x")}), /g-header-owners/);
  assert.throws(
    () => smoke.validateTargetResponse(target, { statusCode: 200, body: body.replace(/href="\/reviews\/" data-trip-link>See all reviews<\/a>/g, "") }),
    /See all reviews/
  );
});
