const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const seoPages = require("../../src/_data/seoPages.json");
const properties = require("../../src/_data/properties-fallback.json");
const { applyStayFacts } = require("../../src/_data/stayFacts");
const { targets, validateTargetResponse } = require("../recovery/assert-live-smoke");

const SLUGS = ["heated-pool-vacation-rentals-bradenton", "vacation-rentals-near-img-academy"];
const CHECKOUT_OPTION = /If pool heat appears at checkout on our booking site, it is optional\./;
const CHECKOUT_PRICE_CUE = /Check the price shown before you pay\./;
const MANUAL_RATE = /If you arrange pool heat separately with us, it is \$40 per night, capped at \$280 per stay\./;
const MANUAL_NIGHTS = /For heat arranged separately, a request before arrival covers the whole stay; a request after arrival covers all remaining nights\./;
const STALE_COPY = /not a checkout toggle|cannot turn it on in the booking form|You cannot pick individual nights\.|Whole-stay add-on|per selected night|choose (?:the number of|how many) nights|no per-stay cap/i;

function page(slug) {
  return applyStayFacts(structuredClone(Object.values(seoPages).flat().find((entry) => entry.slug === slug)), properties);
}

function assertSeparateTerms(copy) {
  assert.match(copy, CHECKOUT_OPTION);
  assert.match(copy, CHECKOUT_PRICE_CUE);
  assert.match(copy, MANUAL_RATE);
  assert.match(copy, MANUAL_NIGHTS);
  assert.doesNotMatch(copy, STALE_COPY);
}

function stringLeaves(value) {
  if (typeof value === "string") return [value.replace(/<[^>]+>/g, " ")];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(stringLeaves);
}

test("checkout source separates checkout options from capped manual arrangements without promising night selection", () => {
  const heated = page(SLUGS[0]);
  const img = page(SLUGS[1]);
  for (const entry of [heated, img]) {
    assertSeparateTerms(entry.geoIntro);
    assert.match(entry.geoIntro, /For these separate arrangements, individual nights cannot be selected\./);
    assert.match(entry.geoIntro, /Approved long-stay flat rates still apply/);
    assert.match(entry.geoIntro, /inclusions already confirmed in your reservation messages are honored/);
    assert.match(entry.geoIntro, /There is no charge for pool heat at The Coastal\./);
    assert.match(entry.geoIntro, /At Relaxing Oasis, pool heat comes with every stay at no extra charge\./);
    assert.match(entry.geoIntro, /A request alone does not turn on the heat/);
    assert.doesNotMatch(JSON.stringify(entry), STALE_COPY);
    for (const sentence of stringLeaves(entry).flatMap((text) => text.split(/[.!?]/)).filter((part) => /capped at \$280\b/i.test(part))) {
      assert.match(sentence, /arrange pool heat separately/, `${entry.slug}: every cap must name the manual arrangement`);
    }
  }
  assert.match(heated.description, /check the price of optional pool heat/i);
  assert.doesNotMatch(heated.description, /\$280/);
  assertSeparateTerms(heated.intro);
  const cost = heated.faqs.find((faq) => faq.question === "How much does pool heat cost?");
  const nights = heated.faqs.find((faq) => faq.question === "Can I heat the pool for only some of the nights?");
  assertSeparateTerms(cost.answer);
  assertSeparateTerms(nights.answer);
  assert.match(nights.answer, /^Check the options for your stay before you book\./);
  const highlight = heated.decisionHighlights.find((item) => item.label === "Optional checkout heat");
  assert.ok(highlight);
  assert.match(highlight.value, CHECKOUT_OPTION);
  assert.match(highlight.value, CHECKOUT_PRICE_CUE);
  assert.doesNotMatch(highlight.value, /\$280|whole stay|remaining nights/);
  assert.match(img.heroBookingAction.note, CHECKOUT_OPTION);
  assert.match(img.heroBookingAction.note, CHECKOUT_PRICE_CUE);
  assert.match(heated.geoIntro, /The spa and the pool cannot warm at the same time\./);
  assert.match(img.heroBookingAction.note, /The spa and the pool cannot warm at the same time\./);
  assert.match(img.heroBookingAction.note, /Pets are not permitted\./);
});

test("built checkout copy, metadata and FAQ schema agree without changing free-home rules", () => {
  for (const slug of SLUGS) {
    const html = fs.readFileSync(path.resolve(__dirname, `../../_site/stays/${slug}/index.html`), "utf8");
    const target = targets.find((entry) => entry.path === `/stays/${slug}/`);
    assert.ok(target, `${slug}: retain production smoke coverage`);
    assert.doesNotThrow(() => validateTargetResponse(target, { statusCode: 200, body: html }));
    assert.doesNotMatch(html, STALE_COPY);
    if (slug === SLUGS[0]) {
      const metadata = [...html.matchAll(/<meta[^>]+(?:name="description"|property="og:description"|name="twitter:description")[^>]*>/g)];
      assert.equal(metadata.length, 3, "description, Open Graph and Twitter descriptions must be checked");
      for (const meta of metadata) {
        assert.match(meta[0], /check the price of optional pool heat/i);
        assert.doesNotMatch(meta[0], /\$280/);
      }
      const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => JSON.parse(match[1]));
      const faq = schemas.find((schema) => schema["@type"] === "FAQPage");
      for (const item of page(slug).faqs.filter((item) => /pool heat|heat the pool/i.test(item.question))) {
        assert.equal(faq.mainEntity.find((entry) => entry.name === item.question).acceptedAnswer.text, item.answer);
      }
    }
  }
  for (const slug of ["coastal-stay", "relaxing-oasis"]) {
    const policy = properties.find((entry) => entry.slug === slug).guestFacts.poolHeat;
    assert.match(policy, /no (?:extra )?charge/);
    assert.doesNotMatch(policy, /\$|selected night|checkout/);
    const html = fs.readFileSync(path.resolve(__dirname, `../../_site/properties/${slug}/index.html`), "utf8");
    assert.ok(html.includes(policy));
  }
});

test("checkout smoke rejects wrong prices, blurred manual terms and schema-only or mismatched answers", () => {
  for (const slug of SLUGS) {
    const target = targets.find((entry) => entry.path === `/stays/${slug}/`);
    assert.ok(target);
    const html = fs.readFileSync(path.resolve(__dirname, `../../_site/stays/${slug}/index.html`), "utf8");
    const validate = (body) => validateTargetResponse(target, { statusCode: 200, body });
    for (const [before, after] of [
      ["If pool heat appears at checkout on our booking site, it is optional.", "Pool heat is automatically added to checkout."],
      ["Check the price shown before you pay.", "Choose the number of nights at checkout."],
      ["If you arrange pool heat separately with us, it is $40 per night, capped at $280 per stay.", "Pool heat is $40 per night, with no cap."],
      ["a request after arrival covers all remaining nights", "a request after arrival covers any nights you select"],
      ["At Relaxing Oasis, pool heat comes with every stay at no extra charge.", "At Relaxing Oasis, pool heat costs $40."]
    ]) {
      assert.ok(html.includes(before), `${slug}: mutation must change real output`);
      assert.throws(() => validate(html.replaceAll(before, after)), /missing current live marker|stale live marker/);
    }
    assert.throws(() => validate(html.replace("</main>", "<p>Choose the number of nights at checkout.</p></main>")), /stale live marker/);
    const headOnly = `<head>${html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "").replace(/<\/?(?:html|body)\b[^>]*>/gi, "")}</head><body></body>`;
    assert.throws(() => validate(headOnly), /missing current live marker/);
    const scriptOnly = JSON.stringify(html).replaceAll("<", "\\u003c");
    assert.throws(() => validate(`<script type="application/ld+json">${scriptOnly}</script>`), /missing current live marker/);
    if (slug === SLUGS[1]) {
      const teaser = "Compare optional checkout heat with separately arranged heat. The Coastal and Relaxing Oasis have no charge.";
      assert.ok(html.includes(teaser), "IMG heat teaser must describe both paths");
      const staleTeaser = html.replace(teaser, "Pool heat is $40 a night, capped at $280, with no charge at The Coastal or Relaxing Oasis.");
      assert.throws(() => validate(staleTeaser), /stale live marker.*arranged separately/);
    }
    if (slug === SLUGS[0]) {
      const schemaOnly = html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi,
        (match, open, json, close) => open + json.replaceAll("If pool heat appears at checkout on our booking site, it is optional.", "Pool heat is mandatory at checkout.") + close);
      assert.notEqual(schemaOnly, html);
      assert.throws(() => validate(schemaOnly), /FAQ schema.*missing current live marker/);
      const differentAnswer = html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi,
        (match, open, json, close) => open + json.replaceAll("Check the price shown before you pay.", "Check the price shown before you pay. Extra schema-only sentence.") + close);
      assert.notEqual(differentAnswer, html);
      assert.throws(() => validate(differentAnswer), /visible FAQ parity.*missing current live marker/);
    }
  }
});

test("the live smoke accepts every page of the current build that it reads", () => {
  const siteRoot = path.resolve(__dirname, "../../_site");
  const pages = targets.filter((target) => target.status === 200);
  assert.ok(pages.length > 1);
  for (const target of pages) {
    const file = path.join(siteRoot, target.path.endsWith("/") ? `${target.path}index.html` : target.path);
    assert.ok(fs.existsSync(file), `${target.path} is not in the build`);
    assert.doesNotThrow(() => validateTargetResponse(target, { statusCode: 200, location: null, body: fs.readFileSync(file, "utf8") }));
  }
});

test("the live smoke rejects an unqualified heat price on a guide", () => {
  const target = targets.find(({ path: route }) => route === "/guides/srq-airport-to-anna-maria-island/");
  const body = fs.readFileSync(path.resolve(__dirname, "../../_site", `.${target.path}index.html`), "utf8");
  const wrong = body.replace("</main>", "<p>Pool heat is $40 per night.</p></main>");
  assert.notEqual(wrong, body);
  assert.throws(() => validateTargetResponse(target, { statusCode: 200, location: null, body: wrong }), /pool-heat amount/);
});
