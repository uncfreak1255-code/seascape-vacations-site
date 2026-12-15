const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const seoPages = require("../../src/_data/seoPages.json");
const properties = require("../../src/_data/properties-fallback.json");
const poolHeat = require("../../src/_data/poolHeat");
const { applyStayFacts, assertNoHandTypedStayFacts } = require("../../src/_data/stayFacts");
const { findPoolHeatClaimErrors, scanBuiltPoolHeatClaims } = require("./pool-heat-claims");

const SITE = path.resolve(__dirname, "../../_site");
const OLD_SENTENCE = "Pool heat is optional at $40 per night, capped at $280 per stay.";

test("no built page or AI file states a pool-heat price without saying it is arranged separately", () => {
  const { scanned, failures } = scanBuiltPoolHeatClaims(SITE);
  assert.ok(scanned > 100, `expected the whole built site, scanned ${scanned}`);
  assert.deepEqual(failures, []);
  for (const file of ["llms.txt", "ai/summary.json"]) {
    const body = fs.readFileSync(path.join(SITE, file), "utf8");
    assert.ok(body.includes(poolHeat["separate-rate"].replace(/\.$/, "")), `${file}: keeps the separate rate and cap`);
    assert.ok(body.includes(poolHeat.checkout), `${file}: names the checkout option`);
  }
});

test("the claim check rejects each unqualified form and accepts the shared passages", () => {
  for (const [body, extension] of [
    [`<p>${OLD_SENTENCE}</p>`, ".html"],
    ["<p>Pool heat is <strong>$40</strong> per night.</p>", ".html"],
    ["<p>Pool heat is &#36;40 a night</p>", ".html"],
    ['<meta name="description" content="Heated pools, $40/night">', ".html"],
    [`<script type="application/ld+json">{"text":"${OLD_SENTENCE}"}</script>`, ".html"],
    ['<button data-note="Heat is capped at $280"></button>', ".html"],
    ["<p>Individual nights cannot be selected.</p>", ".html"],
    ["<p>Choose the number of nights at checkout.</p>", ".html"],
    [JSON.stringify({ answer: OLD_SENTENCE }), ".json"],
    [`- Heated pools: ${OLD_SENTENCE}`, ".txt"],
    [`<p>${poolHeat["separate-rate"]}</p><p>${OLD_SENTENCE}</p>`, ".html"]
  ]) {
    assert.notDeepEqual(findPoolHeatClaimErrors(body, extension), [], body);
  }
  for (const [name, passage] of Object.entries(poolHeat)) {
    assert.deepEqual(findPoolHeatClaimErrors(`<p>${passage}</p>`), [], name);
  }
  assert.deepEqual(findPoolHeatClaimErrors("<p>Parking is $40 per night. Heated pool.</p>"), []);
});

test("stay entries cannot hand-type a pool-heat price, qualified or not", () => {
  const pages = seoPages.vacationer.filter((page) => !page.rehomeTo);
  assert.ok(pages.length > 0);
  for (const page of pages) assert.doesNotThrow(() => assertNoHandTypedStayFacts(page), page.slug);
  for (const answer of [OLD_SENTENCE, poolHeat["separate-rate"], "Heat costs $45 a night."]) {
    const page = structuredClone(pages.find((entry) => entry.slug === "bradenton-vacation-rentals"));
    page.faqs[0].answer = answer;
    assert.throws(() => assertNoHandTypedStayFacts(page), /hand-typed pool-heat price/, answer);
  }
});

test("an unknown pool-heat passage stops the build", () => {
  for (const token of ["{pool-heat:missing}", "{pool-heat}", "{pool-heat:constructor}"]) {
    assert.throws(() => applyStayFacts({ slug: "x", intro: token }, properties), /unknown pool-heat passage/, token);
  }
});
