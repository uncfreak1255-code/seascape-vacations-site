const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  CATALOG_HOME_COUNT_TOKEN,
  PORTFOLIO_PROOF_STAT_LABEL,
  TOTAL_COUNT_PATTERNS,
  catalogHomeCount,
  catalogHomeCountHeading,
  catalogHomeCountWord,
  findHardcodedPortfolioCounts,
  homeOperator,
  indefiniteArticle,
  numberWord,
  readerVisibleCountText,
  resolveProofStatValue,
  resolveSeoPagesProofStats
} = require("./home-count-word");

const projectRoot = path.resolve(__dirname, "..", "..");
const SOURCE_EXTENSIONS = new Set([".njk", ".html", ".md", ".js"]);

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "images" ? [] : sourceFiles(full);
    return SOURCE_EXTENSIONS.has(path.extname(entry.name)) ? [full] : [];
  });
}

test("numberWord accepts 0-12 and rejects anything else", () => {
  assert.equal(numberWord(0), "zero");
  assert.equal(numberWord(7), "seven");
  assert.equal(numberWord(12), "twelve");
  assert.throws(() => numberWord(13), /0 to 12/);
  assert.throws(() => numberWord("7"), /0 to 12/);
  assert.throws(() => numberWord(), /0 to 12/);
});

test("homeOperator uses an before vowel-sound count words", () => {
  assert.equal(indefiniteArticle("eight"), "an");
  assert.equal(indefiniteArticle("eleven"), "an");
  assert.equal(indefiniteArticle("one"), "a");
  assert.equal(indefiniteArticle("seven"), "a");
  assert.equal(homeOperator("eight"), "an eight-home operator");
  assert.equal(homeOperator("seven"), "a seven-home operator");
});

test("portfolio-size patterns catch leftover total-count shapes and spare subset facts", () => {
  const joined = (text) => TOTAL_COUNT_PATTERNS.some((pattern) => pattern.test(text));
  assert.equal(joined("our own seven homes"), true);
  assert.equal(joined("We manage 5 Gulf Coast vacation homes"), true);
  assert.equal(joined("Seascape Vacations manages 5 Gulf Coast properties"), true);
  assert.equal(joined("Seven homes. One local team."), true);
  assert.equal(joined("Hot tub heat is included at the five established homes"), false);
  assert.equal(joined("Your comparison has three homes"), false);
  assert.equal(joined(""), false);
});

test("portfolio-size scan reads through links that wrap the count", () => {
  const wrapped = 'We manage <a href="/properties/">eight vacation homes</a> in Bradenton and Sarasota.';
  assert.equal(
    TOTAL_COUNT_PATTERNS.some((pattern) => pattern.test(wrapped)),
    false,
    "raw markup used to hide the About-page count from the gate"
  );
  assert.match(readerVisibleCountText(wrapped), /We manage eight vacation homes/);
  assert.deepEqual(findHardcodedPortfolioCounts(wrapped), ["manage eight vacation homes"]);
  assert.deepEqual(
    findHardcodedPortfolioCounts('We manage <a href="/properties/">{{ homeCountWord }} vacation homes</a>'),
    []
  );
  assert.deepEqual(
    findHardcodedPortfolioCounts(
      "<h2>Family-Friendly Homes We Actually Manage</h2><p>Two of our Bradenton properties are built for families.</p>"
    ),
    [],
    "a heading that ends in Manage must not glue to the next sentence"
  );
});

test("resolveProofStatValue turns the catalog token into the live catalog length", () => {
  assert.equal(resolveProofStatValue(CATALOG_HOME_COUNT_TOKEN, [{}, {}, {}]), "3");
  assert.equal(resolveProofStatValue(CATALOG_HOME_COUNT_TOKEN), String(catalogHomeCount()));
  assert.equal(resolveProofStatValue("30 / 60 / 90", [{}, {}]), "30 / 60 / 90");
  assert.equal(resolveProofStatValue("5", [{}, {}, {}, {}, {}, {}, {}, {}]), "5");
  assert.throws(() => resolveProofStatValue(CATALOG_HOME_COUNT_TOKEN, []), /non-empty properties catalog/);
});

test("resolveSeoPagesProofStats clones seoPages and fills catalog tokens", () => {
  const source = {
    owner: [
      {
        slug: "switch-vacation-rental-management-company",
        proofStats: [
          { value: CATALOG_HOME_COUNT_TOKEN, label: "Active homes in the operating set" },
          { value: "30 / 60 / 90", label: "Transition checkpoints" }
        ]
      }
    ]
  };
  const resolved = resolveSeoPagesProofStats(source, [{}, {}, {}]);
  assert.equal(source.owner[0].proofStats[0].value, CATALOG_HOME_COUNT_TOKEN);
  assert.equal(resolved.owner[0].proofStats[0].value, "3");
  assert.equal(resolved.owner[0].proofStats[1].value, "30 / 60 / 90");
});

test("seoPages portfolio proofStats use the catalog token, not a hardcoded digit", () => {
  const seoPages = require("../../src/_data/seoPages.json");
  const offenders = [];
  for (const [lane, pages] of Object.entries(seoPages)) {
    if (!Array.isArray(pages)) continue;
    for (const page of pages) {
      for (const stat of page.proofStats || []) {
        if (!PORTFOLIO_PROOF_STAT_LABEL.test(stat.label || "")) continue;
        if (stat.value !== CATALOG_HOME_COUNT_TOKEN) {
          offenders.push(
            `${lane}/${page.slug}: proofStat "${stat.label}" has value "${stat.value}"; use ${CATALOG_HOME_COUNT_TOKEN}`
          );
        }
      }
    }
  }
  assert.deepEqual(
    offenders,
    [],
    "Owner proof ledgers that state the operating-set size must derive it from the catalog"
  );
});

test("no template or guide hardcodes the portfolio size", () => {
  const offenders = [];
  for (const file of sourceFiles(path.join(projectRoot, "src"))) {
    const text = fs.readFileSync(file, "utf8");
    // permalink: false pages are never rendered, so their copy is not reader-visible.
    if (/^---\r?\n(?:(?!---)[\s\S])*?^permalink:\s*false\s*$/m.test(text)) continue;
    for (const hit of findHardcodedPortfolioCounts(text)) {
      offenders.push(`${path.relative(projectRoot, file)}: "${hit}"`);
    }
  }
  assert.deepEqual(offenders, [], "Use the numberWord filter on the properties list, or drop the number");
});

// src/llms.txt is copied as-is, so it cannot use the numberWord filter and the
// template scan above skips it. It must state the portfolio size, and every
// portfolio-size phrase in it must name the catalog count.
test("llms.txt states the catalog home count", () => {
  const text = fs.readFileSync(path.join(projectRoot, "src", "llms.txt"), "utf8");
  const count = require("../../src/_data/properties-fallback.json").length;
  const expected = new Set([catalogHomeCountWord(), String(count)]);
  const phrases = TOTAL_COUNT_PATTERNS.flatMap((pattern) => [
    ...text.matchAll(new RegExp(pattern.source, `${pattern.flags}g`))
  ].map((match) => match[0]));
  assert.ok(phrases.length > 0, "src/llms.txt no longer states the portfolio size in a form the count patterns recognise");
  for (const phrase of phrases) {
    // The count is the first number in the phrase once a leading "one of" is set aside.
    const stated = phrase.replace(/^one of\s+/i, "").match(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b/i);
    assert.ok(stated && expected.has(stated[0].toLowerCase()), `src/llms.txt says "${phrase}"; the catalog has ${count} homes`);
  }
});

test("the property-management page states the catalog size it is built from", () => {
  const built = path.join(projectRoot, "_site", "property-management", "index.html");
  assert.ok(fs.existsSync(built), "run npm run build first; _site/property-management/index.html is missing");
  const html = fs.readFileSync(built, "utf8");
  const word = catalogHomeCountWord();
  assert.match(html, new RegExp(`${catalogHomeCountHeading().replace(".", "\\.")}`));
  const homes = html.slice(html.indexOf('class="owner-homes"')).split("</ul>")[0];
  assert.equal(require("../../src/_data/properties-fallback.json").length, (homes.match(/<li>/g) || []).length, "the homes row shows every home");
  assert.match(html, new RegExp(`Why ${homeOperator(word)}`));
  assert.doesNotMatch(html, /Why a eight-home operator/);
});

test("owner landers paginate the resolved ownerPages collection", () => {
  const template = fs.readFileSync(
    path.join(projectRoot, "src", "property-management", "property-management.njk"),
    "utf8"
  );
  assert.match(template, /data:\s*ownerPages/);
  assert.doesNotMatch(template, /data:\s*seoPages\.owner/);
});

test("the About page states the catalog home count", () => {
  const source = fs.readFileSync(path.join(projectRoot, "src", "about-us", "index.njk"), "utf8");
  assert.match(source, /properties \| length \| numberWord/);
  assert.doesNotMatch(source, /\beight vacation homes\b/);

  const built = path.join(projectRoot, "_site", "about-us", "index.html");
  assert.ok(fs.existsSync(built), "run npm run build first; _site/about-us/index.html is missing");
  const html = fs.readFileSync(built, "utf8");
  const word = catalogHomeCountWord();
  assert.match(html, new RegExp(`We manage <a href="/properties/">${word} vacation homes</a>`));
  assert.doesNotMatch(html, /\{\{\s*homeCountWord\s*\}\}/);
});

test("the switch-management proof ledger shows the catalog home count", () => {
  const built = path.join(
    projectRoot,
    "_site",
    "property-management",
    "switch-vacation-rental-management-company",
    "index.html"
  );
  assert.ok(
    fs.existsSync(built),
    "run npm run build first; _site/property-management/switch-vacation-rental-management-company/index.html is missing"
  );
  const html = fs.readFileSync(built, "utf8");
  const count = String(catalogHomeCount());
  assert.match(
    html,
    new RegExp(
      `Active homes in the operating set[\\s\\S]{0,120}?g-lander-ledger-value[^>]*>\\s*${count}\\s*<`,
      "i"
    )
  );
  assert.doesNotMatch(html, /catalogHomeCount/);
  assert.doesNotMatch(
    html,
    /Active homes in the operating set[\s\S]{0,120}?g-lander-ledger-value[^>]*>\s*5\s*</i
  );
});

