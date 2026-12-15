const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const properties = require("../../src/_data/properties-fallback.json");
const shared = require("../../src/_data/poolHeatPolicy.json");
const poolHeat = require("../../src/_data/poolHeat");
const { applyPaidPoolHeatPolicy } = require("../regenerate-property-surfaces");
const { targets, validateTargetResponse } = require("../recovery/assert-live-smoke");
const { PAID_PROPERTY_ROUTES } = require("../recovery/validate-checkout-pool-heat");

const PAID_HOMES = {
  "the-oasis": "189511",
  "dockside-dreams": "206016",
  "river-house": "135880",
  "bradenton-pool-home": "487798",
  "sarasota-luxe": "135881",
  "blue-house": "589288"
};

test("all six paid homes distinguish optional checkout from separately arranged heat", () => {
  for (const [slug, listingId] of Object.entries(PAID_HOMES)) {
    const home = properties.find((entry) => entry.slug === slug);
    assert.equal(home.listingId, listingId, `${slug}: policy must match the exact home`);
    const policy = home.guestFacts.poolHeat;
    assert.match(policy, /If pool heat appears at checkout on our booking site, it is optional\./, slug);
    assert.match(policy, /Check the price shown before you pay\./, slug);
    assert.doesNotMatch(policy, /per selected night|choose (?:the number of|how many) nights|no per-stay cap/i, slug);
    assert.match(policy, /If you arrange pool heat separately with us, it is \$40 per night, capped at \$280 per stay\./, slug);
    assert.match(policy, /For heat arranged separately, a request before arrival covers the whole stay; a request after arrival covers all remaining nights\./, slug);
    assert.match(policy, /For these separate arrangements, individual nights cannot be selected\./, slug);
    assert.match(policy, /Approved long-stay flat rates still apply, and inclusions already confirmed in your reservation messages are honored\./, slug);
    assert.match(policy, /For heat arranged separately, contact us to confirm the nights, total charge, payment instructions and heating start time\./, slug);
    assert.match(policy, /late-day requests or mid-stay requests on an approved long-stay rate[^.!?]*individually before payment/i, slug);
    assert.match(policy, /A request alone does not turn on the heat\. Water temperature depends on the weather\./, slug);
    for (const sentence of policy.split(/[.!?]/).filter((text) => /capped at \$280/i.test(text))) {
      assert.match(sentence, /arrange pool heat separately/, `${slug}: every cap must be manual-only`);
    }
  }
});

test("one authored policy regenerates only six exact-home fields and rejects mistaken identity", () => {
  assert.deepEqual(shared.paidHomes, PAID_HOMES);
  const stale = structuredClone(properties);
  for (const home of stale) if (PAID_HOMES[home.slug]) home.guestFacts.poolHeat = "Stale unqualified cap.";
  const before = structuredClone(stale);
  const projected = applyPaidPoolHeatPolicy(stale);
  assert.deepEqual(stale, before, "projection must not mutate its input");
  for (const home of projected) {
    const original = before.find((entry) => entry.slug === home.slug);
    if (PAID_HOMES[home.slug]) {
      assert.equal(home.guestFacts.poolHeat, poolHeat.property, home.slug);
      assert.deepEqual({ ...home, guestFacts: { ...home.guestFacts, poolHeat: original.guestFacts.poolHeat } }, original,
        `${home.slug}: no other property facts may change`);
    } else {
      assert.deepEqual(home, original, `${home.slug}: free-home record must remain unchanged`);
    }
  }
  assert.deepEqual(projected, properties, "all checked-in projections must match the single source");
  const wrongHome = structuredClone(properties);
  wrongHome.find((home) => home.slug === "the-oasis").listingId = "607228";
  assert.throws(() => applyPaidPoolHeatPolicy(wrongHome), /identity\/facts mismatch for the-oasis/);
});

const built = (file) => fs.readFileSync(path.resolve(__dirname, "../../_site", file), "utf8");
const schemas = (html) => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((match) => JSON.parse(match[1]));
const editRules = (html, edit) => html.replace(/(<ul\b[^>]*class="[^"]*g-know-rules[^"]*"[^>]*>)([\s\S]*?)(<\/ul>)/i,
  (_, start, content, end) => `${start}${edit(content)}${end}`);

test("all eight built rules, FAQ answers and AI property records agree with their own policy", () => {
  const discovery = JSON.parse(built("ai-discovery.json"));
  assert.deepEqual([...PAID_PROPERTY_ROUTES].sort(), Object.keys(PAID_HOMES).map((slug) => `/properties/${slug}/`).sort());
  for (const home of properties) {
    const route = `/properties/${home.slug}/`;
    const html = built(`properties/${home.slug}/index.html`);
    const target = targets.find((entry) => entry.path === route);
    assert.ok(target, `${home.slug}: retain production smoke coverage`);
    assert.doesNotThrow(() => validateTargetResponse(target, { statusCode: 200, body: html }), home.slug);
    // Nunjucks escapes the apostrophe in Coastal's unchanged "don't" wording.
    const rules = html.match(/<ul\b[^>]*class="[^"]*g-know-rules[^"]*"[^>]*>([\s\S]*?)<\/ul>/i)?.[1]?.replace(/&#39;/g, "'");
    const heatRule = [...(rules || "").matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
      .map((match) => match[1]).find((text) => /pool heat/i.test(text));
    assert.equal(heatRule, home.guestFacts.poolHeat, `${home.slug}: visible pool-heat house rule`);
    const faq = schemas(html).find((schema) => schema["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.find((item) => item.name === "Is pool heating included?").acceptedAnswer.text,
      home.guestFacts.poolHeat, `${home.slug}: FAQ schema parity`);
    assert.equal(discovery.properties.find((entry) => entry.slug === home.slug).pool_heating,
      home.guestFacts.poolHeat, `${home.slug}: AI property parity`);
    assert.ok(html.includes(home.bookingUrl), `${home.slug}: existing direct-booking destination`);
    if (PAID_HOMES[home.slug]) {
      assert.ok(html.includes(poolHeat.bookingNote), `${home.slug}: shared checkout note`);
    } else {
      assert.doesNotMatch(heatRule, /\$40|\$280|selected night|before arrival|after arrival|checkout/);
      assert.ok(html.includes("Optional extras need confirmation before you book."));
      assert.ok(!html.includes(poolHeat.bookingNote));
      assert.match(rules, /no (?:extra )?charge/);
      if (home.slug === "coastal-stay") assert.match(rules, /turns on automatically.*unless you tell us you don't want it/);
      if (home.slug === "relaxing-oasis") assert.doesNotMatch(rules, /automatically/);
    }
  }
});

for (const slug of Object.keys(PAID_HOMES)) {
  test(`${slug}: production smoke rejects policy drift even when another surface is correct`, () => {
    const html = built(`properties/${slug}/index.html`);
    const target = targets.find((entry) => entry.path === `/properties/${slug}/`);
    const validate = (body) => validateTargetResponse(target, { statusCode: 200, body });
    assert.doesNotThrow(() => validate(html));
    for (const [before, after] of [
      ["If pool heat appears at checkout on our booking site, it is optional.", "Pool heat is automatically added at checkout."],
      ["Check the price shown before you pay.", "Choose the number of nights at checkout."],
      ["If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.", "Separately arranged heat has no cap."],
      ["a request before arrival covers the whole stay", "a request before arrival covers any nights you choose"],
      ["a request after arrival covers all remaining nights", "a request after arrival covers only selected nights"],
      ["Approved long-stay flat rates still apply", "Long-stay flat rates no longer apply"],
      ["inclusions already confirmed in your reservation messages are honored", "all guests must pay for heat"],
      ["A request alone does not turn on the heat.", "A request automatically starts the heat."]
    ]) {
      assert.ok(html.includes(before), `${slug}: meaningful mutation fixture`);
      assert.throws(() => validate(editRules(html, (rules) => rules.replace(before, after))), /missing current live marker|stale live marker/, `${slug}: ${before}`);
    }
    assert.throws(() => validate(html.replace(poolHeat.bookingNote, "Optional extras, such as pool heat, need confirmation before you book.")), /booking cost copy|stale live marker/);
    assert.throws(() => validate(html.replace("</main>", "<p>Pool heat is optional at $40 per night, capped at $280 per stay.</p></main>")), /stale live marker/);
    assert.throws(() => validate(html.replace("</main>", "<p>Pool heat is capped at $280 per stay.</p></main>")), /stale live marker.*arranged separately/);
    assert.throws(() => validate(html.replace("</main>", "<p>Individual nights cannot be selected.</p></main>")), /stale live marker.*separate arrangements/);
    assert.throws(() => validate(html.replace("</main>", "<p>Choose the number of nights at checkout.</p></main>")), /stale live marker/);
    const noVisibleRule = editRules(html, (rules) => rules.replace(poolHeat.property, "Ask us about heat."));
    assert.throws(() => validate(noVisibleRule), /house rules/);
    assert.throws(() => validate(noVisibleRule.replace("</main>", `<p>${poolHeat.property}</p></main>`)), /house rules/, "a correct unrelated paragraph cannot stand in for house rules");
    const badSchema = html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, start, json, end) => {
      const schema = JSON.parse(json);
      if (schema["@type"] === "FAQPage") {
        schema.mainEntity.find((item) => item.name === "Is pool heating included?").acceptedAnswer.text = "Pool heat is optional at $40 per night, capped at $280 per stay.";
      }
      return `${start}${JSON.stringify(schema)}${end}`;
    });
    assert.throws(() => validate(badSchema), /stale live marker|FAQ schema/);
  });
}
