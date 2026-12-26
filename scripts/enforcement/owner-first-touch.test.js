// Site #826: owner forms carry the visitor's first-touch source as hidden
// referrer / utm_* / landing_path fields, and never a contact detail.
// Capture runs sitewide so a guide or stay landing keeps the external source.
const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const {
  fill,
  firstTouch,
  clean,
  landingPath,
  KEY,
  FIELDS
} = require(path.join(projectRoot, "src", "assets", "js", "owner-first-touch.js"));
const {
  firstTouch: serverFirstTouch,
  receiptAttribution,
  receiptSourceCategory,
  aiReferrer,
  landingPath: serverLandingPath
} = require(path.join(projectRoot, "netlify", "functions", "_owner-first-touch.js"));

function fakeWindow({ href, referrer, storage = new Map() }) {
  const url = new URL(href);
  const inputs = {};
  FIELDS.forEach((name) => { inputs[name] = { value: "" }; });
  const form = {
    querySelector(selector) {
      const match = /name="([^"]+)"/.exec(selector);
      return match ? inputs[match[1]] || null : null;
    },
  };
  return {
    inputs,
    storage,
    location: { search: url.search, hostname: url.hostname, pathname: url.pathname },
    document: {
      referrer,
      querySelectorAll: (selector) => (selector === 'form[data-track-form="owner"]' ? [form] : []),
    },
    sessionStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, value),
    },
  };
}

function values(win) {
  return Object.fromEntries(FIELDS.map((name) => [name, win.inputs[name].value]));
}

const emptyTouch = {
  referrer: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  ref: "",
  landing_path: "/property-management/"
};

test("a UTM landing fills the hidden source fields and keeps them for the session", () => {
  const storage = new Map();
  const landing = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=Facebook&utm_medium=paid&utm_campaign=Owner_Fall",
    referrer: "https://www.facebook.com/some/path?fbclid=abc",
    storage,
  });
  fill(landing);
  const expected = {
    referrer: "www.facebook.com",
    utm_source: "facebook",
    utm_medium: "paid",
    utm_campaign: "owner_fall",
    ref: "",
    landing_path: "/property-management/"
  };
  assert.deepEqual(values(landing), expected);

  // A later owner page in the same session, reached internally with no UTM,
  // still carries the first touch.
  const later = fakeWindow({
    href: "https://seascape-vacations.com/property-management/vrbo-management-services-florida/",
    referrer: "https://seascape-vacations.com/property-management/",
    storage,
  });
  fill(later);
  assert.deepEqual(values(later), expected);
  assert.ok(storage.has(KEY));
});

test("guide landing from Google then owner submit keeps google.com plus the guide landing path", () => {
  const storage = new Map();
  const guide = fakeWindow({
    href: "https://seascape-vacations.com/guides/bradenton-vs-sarasota/",
    referrer: "https://www.google.com/search?q=bradenton+vs+sarasota",
    storage,
  });
  fill(guide);
  assert.deepEqual(values(guide), {
    referrer: "www.google.com",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    ref: "",
    landing_path: "/guides/bradenton-vs-sarasota/"
  });

  const owner = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "https://seascape-vacations.com/guides/bradenton-vs-sarasota/",
    storage,
  });
  fill(owner);
  assert.equal(owner.inputs.referrer.value, "www.google.com");
  assert.equal(owner.inputs.landing_path.value, "/guides/bradenton-vs-sarasota/");

  const attribution = receiptAttribution({
    referrer: owner.inputs.referrer.value,
    utm_source: owner.inputs.utm_source.value,
    utm_medium: owner.inputs.utm_medium.value,
    utm_campaign: owner.inputs.utm_campaign.value,
    ref: owner.inputs.ref.value,
    landing_path: owner.inputs.landing_path.value
  });
  assert.equal(attribution.referrer, "www.google.com");
  assert.equal(attribution.landingPath, "/guides/bradenton-vs-sarasota/");
  assert.equal(attribution.sourceCategory, "organic_search");
  assert.equal(attribution.aiReferrer, false);
});

test("guide landing from ChatGPT sets the AI flag and keeps the guide landing path", () => {
  const storage = new Map();
  const guide = fakeWindow({
    href: "https://seascape-vacations.com/guides/best-time-visit-anna-maria-island/",
    referrer: "https://chatgpt.com/c/abc",
    storage,
  });
  fill(guide);

  const owner = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "https://seascape-vacations.com/guides/best-time-visit-anna-maria-island/",
    storage,
  });
  fill(owner);
  assert.equal(owner.inputs.referrer.value, "chatgpt.com");
  assert.equal(owner.inputs.landing_path.value, "/guides/best-time-visit-anna-maria-island/");

  const attribution = receiptAttribution({
    referrer: owner.inputs.referrer.value,
    landing_path: owner.inputs.landing_path.value,
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    ref: ""
  });
  assert.equal(attribution.aiReferrer, true);
  assert.equal(attribution.sourceCategory, "ai_assistant");
});

test("a direct visit leaves attribution blank, and a same-site referrer is not recorded", () => {
  const direct = fakeWindow({ href: "https://seascape-vacations.com/property-management/", referrer: "" });
  fill(direct);
  assert.deepEqual(values(direct), emptyTouch);

  const internal = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "https://seascape-vacations.com/",
  });
  fill(internal);
  assert.equal(internal.inputs.referrer.value, "");
  assert.equal(internal.inputs.landing_path.value, "/property-management/");
});

test("values that look like an email or phone number are dropped", () => {
  const win = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=owner%40example.com&utm_medium=941-555-0100&utm_campaign=gretter&ref=owner%40example.com",
    referrer: "",
  });
  fill(win);
  assert.equal(win.inputs.utm_source.value, "");
  assert.equal(win.inputs.utm_medium.value, "");
  assert.equal(win.inputs.utm_campaign.value, "gretter");
  assert.equal(win.inputs.ref.value, "");
});

test("clean and firstTouch keep letter ref codes, strip emails/phones, and leave utm fields unchanged", () => {
  assert.equal(clean("  AbC234 "), "abc234");
  assert.equal(clean("owner@example.com"), "");
  assert.equal(clean("941-555-0100"), "");
  assert.equal(clean("9415550100"), "");
  assert.equal(clean("a".repeat(120)).length, 100);

  const storage = new Map();
  const landing = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=letter&utm_campaign=batch2&ref=AbC234",
    referrer: "",
    storage,
  });
  assert.deepEqual(firstTouch(landing), {
    referrer: "",
    utm_source: "letter",
    utm_medium: "",
    utm_campaign: "batch2",
    ref: "abc234",
    landing_path: "/property-management/"
  });
  fill(landing);
  assert.deepEqual(values(landing), {
    referrer: "",
    utm_source: "letter",
    utm_medium: "",
    utm_campaign: "batch2",
    ref: "abc234",
    landing_path: "/property-management/"
  });

  const secondPage = fakeWindow({
    href: "https://seascape-vacations.com/property-management/airbnb-management-services-sarasota/",
    referrer: "https://seascape-vacations.com/property-management/",
    storage,
  });
  fill(secondPage);
  assert.equal(secondPage.inputs.ref.value, "abc234");
  assert.equal(secondPage.inputs.utm_source.value, "letter");
  assert.equal(secondPage.inputs.utm_campaign.value, "batch2");
  assert.equal(secondPage.inputs.landing_path.value, "/property-management/");

  // Legacy sessionStorage entries written before landing_path existed fill "" cleanly.
  const legacyStorage = new Map([
    [KEY, JSON.stringify({ referrer: "", utm_source: "letter", utm_medium: "", utm_campaign: "batch1" })],
  ]);
  const legacyWin = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "",
    storage: legacyStorage,
  });
  fill(legacyWin);
  assert.equal(legacyWin.inputs.ref.value, "");
  assert.equal(legacyWin.inputs.utm_source.value, "letter");
  assert.equal(legacyWin.inputs.utm_campaign.value, "batch1");
  assert.equal(legacyWin.inputs.landing_path.value, "");
});

test("both owner form UIs include the shared source fields; capture loads sitewide", () => {
  const read = (...parts) => fs.readFileSync(path.join(projectRoot, "src", ...parts), "utf8");
  const shared = read("_includes", "partials", "owner-form-source-fields.njk");
  for (const name of FIELDS) {
    assert.ok(shared.includes(`<input type="hidden" name="${name}" value="">`), `missing hidden ${name}`);
  }
  assert.ok(!shared.includes('src="/assets/js/owner-first-touch.js"'));
  assert.ok(shared.includes('name="bot-field"'));
  const analytics = read("_includes", "partials", "analytics-ga4.njk");
  assert.ok(analytics.includes('<script defer src="/assets/js/owner-first-touch.js"></script>'));
  for (const source of [read("property-management", "index.njk"), read("_includes", "partials", "owner-evaluation-form.njk")]) {
    assert.ok(source.includes('{% include "partials/owner-form-source-fields.njk" %}'));
  }
});

test("an empty direct first touch remains unchanged after a later attributed landing", () => {
  const storage = new Map();
  const direct = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "",
    storage,
  });
  fill(direct);
  assert.deepEqual(values(direct), emptyTouch);
  const serialized = storage.get(KEY);
  assert.equal(serialized, JSON.stringify(emptyTouch));

  const later = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=Search&utm_medium=Paid&utm_campaign=Owner_Winter&ref=abc234",
    referrer: "https://www.example.org/owners",
    storage,
  });
  fill(later);
  assert.deepEqual(values(later), emptyTouch);
  assert.equal(storage.get(KEY), serialized);
});

test("blocked storage reads and writes still fill sanitized current-page attribution", () => {
  const win = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=%20SEARCH%20&utm_medium=%20PAID%20&utm_campaign=%20OWNER_WINTER%20&ref=%20AbC234%20",
    referrer: "https://WWW.EXAMPLE.ORG/owners",
  });
  let reads = 0;
  let writes = 0;
  win.sessionStorage.getItem = () => { reads += 1; throw new Error("storage read blocked"); };
  win.sessionStorage.setItem = () => { writes += 1; throw new Error("storage write blocked"); };

  assert.doesNotThrow(() => fill(win));
  assert.deepEqual(values(win), {
    referrer: "www.example.org",
    utm_source: "search",
    utm_medium: "paid",
    utm_campaign: "owner_winter",
    ref: "abc234",
    landing_path: "/property-management/"
  });
  assert.equal(reads, 1);
  assert.equal(writes, 1);
});

test("explicit campaign media do not become organic from a Google source or referrer", () => {
  for (const medium of ["cpc", "ppc", "paidsearch", "email"]) {
    const touch = serverFirstTouch({
      referrer: "www.google.com",
      utm_source: "google",
      utm_medium: medium,
      utm_campaign: "summer",
      ref: "",
      landing_path: "/guides/bradenton-vs-sarasota/"
    });
    assert.equal(receiptSourceCategory(touch), medium === "email" ? "referral" : "paid", medium);
    assert.equal(aiReferrer(touch), false, medium);
  }
  assert.equal(receiptSourceCategory(serverFirstTouch({
    referrer: "www.google.com",
    utm_source: "google",
    utm_medium: "organic",
    utm_campaign: "",
    ref: "",
    landing_path: "/guides/bradenton-vs-sarasota/"
  })), "organic_search");
});

test("server drops unsafe landing paths and never trusts a client AI flag", () => {
  assert.equal(serverLandingPath("/guides/bradenton-vs-sarasota/"), "/guides/bradenton-vs-sarasota/");
  assert.equal(serverLandingPath("/property-management/?email=owner@example.com"), "");
  assert.equal(serverLandingPath("/guides/x/?utm_source=google"), "");
  assert.equal(serverLandingPath("/not-a-section/secret/"), "");
  assert.equal(serverLandingPath("/guides/owner@example.com/"), "");
  assert.equal(serverLandingPath("/guides/call-941-555-0100/"), "");
  assert.equal(landingPath(fakeWindow({
    href: "https://seascape-vacations.com/guides/bradenton-vs-sarasota/?utm_source=google",
    referrer: ""
  })), "/guides/bradenton-vs-sarasota/");

  const touch = serverFirstTouch({
    referrer: "chatgpt.com",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    ref: "",
    landing_path: "/guides/bradenton-vs-sarasota/",
    aiReferrer: false
  });
  assert.equal(aiReferrer(touch), true);
  assert.equal(receiptSourceCategory(touch), "ai_assistant");
  assert.equal(aiReferrer({ referrer: "", utm_source: "", utm_medium: "", aiReferrer: true }), false);
});
