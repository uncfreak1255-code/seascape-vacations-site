// Site #826: owner forms carry the visitor's first-touch source as hidden
// referrer / utm_* fields, and never a contact detail.
const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const { fill, firstTouch, clean, KEY } = require(path.join(projectRoot, "src", "assets", "js", "owner-first-touch.js"));
const FIELDS = ["referrer", "utm_source", "utm_medium", "utm_campaign", "ref"];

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
    location: { search: url.search, hostname: url.hostname },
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

test("a UTM landing fills the hidden source fields and keeps them for the session", () => {
  const storage = new Map();
  const landing = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=Facebook&utm_medium=paid&utm_campaign=Owner_Fall",
    referrer: "https://www.facebook.com/some/path?fbclid=abc",
    storage,
  });
  fill(landing);
  const expected = { referrer: "www.facebook.com", utm_source: "facebook", utm_medium: "paid", utm_campaign: "owner_fall", ref: "" };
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

test("a direct visit leaves the fields empty, and a same-site referrer is not recorded", () => {
  const direct = fakeWindow({ href: "https://seascape-vacations.com/property-management/", referrer: "" });
  fill(direct);
  assert.deepEqual(values(direct), { referrer: "", utm_source: "", utm_medium: "", utm_campaign: "", ref: "" });

  const internal = fakeWindow({
    href: "https://seascape-vacations.com/property-management/",
    referrer: "https://seascape-vacations.com/",
  });
  fill(internal);
  assert.equal(internal.inputs.referrer.value, "");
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
  });
  fill(landing);
  assert.deepEqual(values(landing), {
    referrer: "",
    utm_source: "letter",
    utm_medium: "",
    utm_campaign: "batch2",
    ref: "abc234",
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

  // Legacy sessionStorage entries written before ref existed fill "" cleanly.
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
});

test("both owner form UIs include the shared source fields and script", () => {
  const read = (...parts) => fs.readFileSync(path.join(projectRoot, "src", ...parts), "utf8");
  const shared = read("_includes", "partials", "owner-form-source-fields.njk");
  for (const name of FIELDS) {
    assert.ok(shared.includes(`<input type="hidden" name="${name}" value="">`), `missing hidden ${name}`);
  }
  assert.ok(shared.includes('<script defer src="/assets/js/owner-first-touch.js"></script>'));
  assert.ok(shared.includes('name="bot-field"'));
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
  const empty = { referrer: "", utm_source: "", utm_medium: "", utm_campaign: "", ref: "" };
  assert.deepEqual(values(direct), empty);
  const serialized = storage.get(KEY);
  assert.equal(serialized, JSON.stringify(empty));

  const later = fakeWindow({
    href: "https://seascape-vacations.com/property-management/?utm_source=Search&utm_medium=Paid&utm_campaign=Owner_Winter&ref=abc234",
    referrer: "https://www.example.org/owners",
    storage,
  });
  fill(later);
  assert.deepEqual(values(later), empty);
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
  });
  assert.equal(reads, 1);
  assert.equal(writes, 1);
});
