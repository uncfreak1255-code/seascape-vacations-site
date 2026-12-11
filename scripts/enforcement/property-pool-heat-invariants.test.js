const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const fallbackProperties = require("../../src/_data/properties-fallback.json");
const seoPages = require("../../src/_data/seoPages.json");
const { applyStayFacts } = require("../../src/_data/stayFacts");

function allSeoPages() {
  return Object.values(seoPages).flat();
}

const POOL_HEAT_MENTION = /\b(?:pool[- ]heat(?:ing)?|heated pools?|heat(?:ing)? (?:the |your |a )?pool)\b/i;

function stringLeaves(value) {
  if (typeof value === "string") return [value.replace(/<[^>]+>/g, " ")];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(stringLeaves);
}

function assertPoolHeatPolicy(text, name) {
  assert.match(text, /\$40 per night, capped at \$280 per stay\b/i, `${name}: nightly rate and stay cap`);
  assert.match(text, /before arrival[^.!?]*(?:whole|entire) stay/i, `${name}: before-arrival whole stay`);
  assert.match(text, /after arrival[^.!?]*all (?:the )?remaining nights/i, `${name}: after-arrival remaining nights`);
  assert.match(text, /approved long[- ]stay flat rates[^.!?]*apply/i, `${name}: preserve approved flat rates`);
  assert.match(text, /individual nights cannot be selected/i, `${name}: no night picking`);
  assert.match(text, /inclusions already confirmed in your reservation messages are honored/i, `${name}: preserve confirmed reservation terms`);
  assert.match(text, /confirm the nights, total charge, payment instructions and heating start time/i, `${name}: confirmation before treating the add-on as arranged`);
  assert.match(text, /late-day requests or mid-stay requests on an approved long-stay rate[^.!?]*individually before payment/i, `${name}: unresolved billing stays under individual review`);
  assert.match(text, /request alone does not turn on the heat/i, `${name}: no automatic activation promise`);
}

// The owner of The Coastal stopped charging for pool heat (Sawyer, 2026-11-11), and its heat turns on
// automatically unless the guest declines (Sawyer, 2026-11-12). Relaxing Oasis heat is included
// for every guest (Sawyer, 2026-11-25, Hub #1141). The remaining homes keep the $40 rule.
function assertCoastalPoolHeatPolicy(text) {
  assert.match(text, /no charge for pool heat at The Coastal/i, "coastal-stay: no pool-heat charge");
  assert.match(text, /heat turns on automatically for your stay unless you tell us you don't want it/i, "coastal-stay: automatic unless declined");
  assert.match(text, /water temperature depends on the weather/i, "coastal-stay: no temperature promise");
  assert.doesNotMatch(text, /contact us to arrange|request alone does not turn on/i, "coastal-stay: no leftover on-request wording");
  assert.doesNotMatch(text, /\$\s*\d|\b(?:per night|per day|\/\s*night|\/\s*day)\b/i, "coastal-stay: no dollar amount in the heat policy");
  assert.doesNotMatch(text, /\b(?:refund|always|guarantee[ds]?)\b|already on|\d+\s*(?:-?\s*hours?|°|degrees?)/i, "coastal-stay: no refund, always-on, already-on, timing, temperature or guarantee claim");
  assert.doesNotMatch(text, /\b(?:long-stay|before arrival|after arrival|remaining nights|individual nights)\b/i, "coastal-stay: no other-home billing rules");
}

function assertPoolHeatClaims(strings, name) {
  for (const text of strings) {
    for (const sentence of text.split(/[.!?]/).filter((part) => POOL_HEAT_MENTION.test(part))) {
      assert.doesNotMatch(sentence, /\/\s*day\b|per day|\bfive established homes\b|\bthose five homes\b/i, name);
      assert.doesNotMatch(sentence, /\b(?:included|free)\b/i, `${name}: pool heat is an extra`);
      if (name === "coastal-stay") assert.doesNotMatch(sentence, /\$\s*\d/, `${name}: Coastal pool heat has no price`);
      for (const rate of sentence.matchAll(/\$(\d+(?:\.\d+)?)\s*(?:\/\s*night|per night)\b/gi)) {
        assert.equal(Number(rate[1]), 40, `${name}: pool-heat nightly rate`);
        assert.match(sentence, /capped at \$280 per stay/i, `${name}: each pool-heat quote includes the cap`);
      }
    }
  }
}

test("pool heat preserves included-home exceptions and paid-home nightly and arrival rules", () => {
  for (const property of fallbackProperties) {
    const policy = property.guestFacts?.poolHeat || "";
    if (property.slug === "relaxing-oasis") {
      assert.equal(property.id, "607228", "keep Relaxing Oasis distinct from The Oasis");
      assert.match(policy, /pool heat is included with every stay at Relaxing Oasis, at no extra charge/i);
      assert.match(policy, /water temperature depends on the weather and is not guaranteed/i);
      assert.doesNotMatch(policy, /\$|optional|new bookings|already-confirmed|before arrival|after arrival|request|automatically|already on|\d+\s*(?:°|degrees?|hours?)/i);
      continue;
    }
    if (property.slug === "coastal-stay") {
      assertCoastalPoolHeatPolicy(policy);
    } else {
      assertPoolHeatPolicy(policy, property.slug);
      assert.doesNotMatch(policy, /There is no charge for pool heat at The Coastal/, `${property.slug}: paid-heat homes must not mention The Coastal free-heat exception`);
      assert.doesNotMatch(policy, /\b(?:included|free|five established homes)\b|\/\s*day\b|per day/i, property.slug);
    }
    assertPoolHeatClaims(stringLeaves(property), property.slug);
  }

  const pages = allSeoPages().filter((page) => stringLeaves(page).some((text) => POOL_HEAT_MENTION.test(text)));
  assert.ok(pages.length > 0, "pool-heat stay entries must be checked");
  for (const page of pages) {
    const rendered = applyStayFacts(structuredClone(page), fallbackProperties);
    const strings = stringLeaves(rendered);
    assertPoolHeatPolicy(strings.join(" "), page.slug);
    assert.match(strings.join(" "), /There is no charge for pool heat at The Coastal\./, `${page.slug}: preserve The Coastal exception`);
    assert.match(strings.join(" "), /At Relaxing Oasis, pool heat comes with every stay at no extra charge\./, `${page.slug}: preserve Relaxing Oasis exception`);
    for (const text of strings) {
      assert.doesNotMatch(text, /every managed home(?! except The Coastal)/i, `${page.slug}: "every managed home" must not cover The Coastal`);
    }
    assertPoolHeatClaims(strings, page.slug);
  }
});

const CHECKOUT_POOL_HEAT = /add optional pool heat at checkout on our booking site/i;
const STALE_CHECKOUT_DENIAL = /not a checkout toggle|cannot turn it on in the booking form|guests cannot turn it on/i;

test("heated-pool and IMG stay pages offer checkout pool heat instead of denying it", () => {
  const heated = applyStayFacts(
    structuredClone(allSeoPages().find((page) => page.slug === "heated-pool-vacation-rentals-bradenton")),
    fallbackProperties
  );
  const img = applyStayFacts(
    structuredClone(allSeoPages().find((page) => page.slug === "vacation-rentals-near-img-academy")),
    fallbackProperties
  );
  const heatedText = stringLeaves(heated).join(" ");
  const imgText = stringLeaves(img).join(" ");

  assert.doesNotMatch(heatedText, STALE_CHECKOUT_DENIAL, "heated-pool page must not deny checkout pool heat");
  assert.doesNotMatch(imgText, STALE_CHECKOUT_DENIAL, "IMG page must not deny checkout pool heat");

  const nightFaq = heated.faqs.find((faq) => /only some of the nights/i.test(faq.question));
  assert.match(nightFaq.answer, /whole stay/i);
  assert.match(nightFaq.answer, /all remaining nights if you add it after arrival/i);
  assert.match(nightFaq.answer, /cannot pick individual nights/i);
  assert.match(nightFaq.answer, CHECKOUT_POOL_HEAT);
  assert.match(nightFaq.answer, /If you did not add it at checkout, contact us and we can add it/i);

  const highlight = heated.decisionHighlights.find((item) => item.label === "Whole-stay add-on");
  assert.match(highlight.value, CHECKOUT_POOL_HEAT);
  assert.match(highlight.value, /\$40 per night for the whole stay, capped at \$280 per stay/);
  assert.match(highlight.value, /If you did not add it at checkout, contact us/i);

  assert.match(heated.geoIntro, CHECKOUT_POOL_HEAT);
  assert.match(heated.geoIntro, /There is no charge for pool heat at The Coastal/);
  assert.match(heated.geoIntro, /At Relaxing Oasis, pool heat comes with every stay at no extra charge/);
  assert.match(heated.geoIntro, /individual nights cannot be selected/i);

  assert.match(img.heroBookingAction.note, /The spa and the pool cannot warm at the same time/);
  assert.match(img.heroBookingAction.note, CHECKOUT_POOL_HEAT);
  assert.match(img.heroBookingAction.note, /If you did not add it then, contact us/);
  assert.match(img.heroBookingAction.note, /Pets are not permitted/);
  assert.match(img.geoIntro, /\$40 per night, capped at \$280 per stay/);
  assert.match(img.geoIntro, /There is no charge for pool heat at The Coastal/);
});

test("Relaxing Oasis fee and booking-cohort wording cannot return in shared website copy", () => {
  const page = allSeoPages().find((page) => page.slug === "heated-pool-vacation-rentals-bradenton");
  const rendered = applyStayFacts(structuredClone(page), fallbackProperties);
  for (const text of [rendered.description, rendered.intro, rendered.geoIntro,
    rendered.faqs.find((faq) => /how much does pool heat cost/i.test(faq.question)).answer]) {
    assert.match(text, /Relaxing Oasis/);
    assert.match(text, /no (?:extra )?charge/);
    assert.doesNotMatch(text, /new bookings|already-confirmed heat-included|no-charge rule is only for The Coastal/i);
  }
});

test("built Relaxing Oasis FAQ, cost answer and AI discovery agree on included pool heat", () => {
  const built = (file) => fs.readFileSync(path.resolve(__dirname, "../../_site", file), "utf8");
  const policy = fallbackProperties.find((property) => property.slug === "relaxing-oasis").guestFacts.poolHeat;
  const html = built("properties/relaxing-oasis/index.html");
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.ok(visible.includes(policy), "visible FAQ must use the current property policy");
  assert.doesNotMatch(visible, /\$40|\$280|For new bookings|Already-confirmed heat-included|Optional extras, such as pool heat/);
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
  const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.find((item) => item.name === "Is pool heating included?").acceptedAnswer.text, policy);
  const discovery = JSON.parse(built("ai-discovery.json"));
  for (const property of fallbackProperties) {
    assert.equal(discovery.properties.find((item) => item.slug === property.slug).pool_heating, property.guestFacts.poolHeat, property.slug);
  }
  const summary = JSON.parse(built("ai/summary.json"));
  const answer = summary.guest_intents.find((intent) => intent.intent === "heated pool vacation rental in Bradenton").answer;
  assert.match(answer, /except at The Coastal and Relaxing Oasis, where there is no charge/);
  assert.match(answer, /At The Coastal, heat turns on automatically unless declined/);
  assert.match(answer, /Water temperature depends on the weather/);
  assert.ok(built("llms.txt").includes(answer), "LLM answer and AI summary must stay consistent");
  const paid = built("properties/the-oasis/index.html");
  assert.match(paid, /Optional extras, such as pool heat, need confirmation/);
  assert.match(paid, /\$40 per night, capped at \$280 per stay/);
});

test("paid-heat property pages keep the rate and cap without The Coastal free-heat sentence", () => {
  const built = (file) => fs.readFileSync(path.resolve(__dirname, "../../_site", file), "utf8");
  const paidSlugs = [
    "blue-house",
    "bradenton-pool-home",
    "dockside-dreams",
    "river-house",
    "sarasota-luxe",
    "the-oasis"
  ];
  for (const slug of paidSlugs) {
    const html = built(`properties/${slug}/index.html`);
    const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert.match(visible, /\$40 per night, capped at \$280 per stay/);
    assert.doesNotMatch(visible, /There is no charge for pool heat at The Coastal/);
    const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
    const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
    const heat = faq.mainEntity.find((item) => item.name === "Is pool heating included?").acceptedAnswer.text;
    assert.match(heat, /\$40 per night, capped at \$280 per stay/);
    assert.doesNotMatch(heat, /There is no charge for pool heat at The Coastal/);
  }

  const coastal = built("properties/coastal-stay/index.html");
  assert.match(coastal.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ""), /There is no charge for pool heat at The Coastal\./);
});

test("built heated-pool and IMG pages state checkout pool heat in visible copy and FAQ schema", () => {
  const built = (file) => fs.readFileSync(path.resolve(__dirname, "../../_site", file), "utf8");
  const heated = built("stays/heated-pool-vacation-rentals-bradenton/index.html");
  const img = built("stays/vacation-rentals-near-img-academy/index.html");

  for (const html of [heated, img]) {
    assert.doesNotMatch(html, STALE_CHECKOUT_DENIAL);
    assert.match(html, CHECKOUT_POOL_HEAT);
  }

  const schemas = [...heated.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
  const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
  const nights = faq.mainEntity.find((item) => /only some of the nights/i.test(item.name));
  assert.match(nights.acceptedAnswer.text, CHECKOUT_POOL_HEAT);
  assert.match(nights.acceptedAnswer.text, /cannot pick individual nights/i);
  assert.match(nights.acceptedAnswer.text, /If you did not add it at checkout, contact us and we can add it/);
  assert.doesNotMatch(nights.acceptedAnswer.text, STALE_CHECKOUT_DENIAL);

  const imgVisible = img.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  assert.match(imgVisible, /You can add optional pool heat at checkout on our booking site\. If you did not add it then, contact us\./);
});
