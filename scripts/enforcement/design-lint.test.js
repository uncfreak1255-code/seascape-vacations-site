"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const {
  run,
  loadBaseline,
  evaluate,
  buildPaletteAllowlist,
  sanctionedHexesFromDesignMd,
  RETIRED_HEX,
  lintSource,
  lintFile,
  allowlistFor,
  resolveBaseRef,
  checkWorsened,
  paletteUsageFiles,
  paletteUsesAddedHexes,
  buildJsonReport,
} = require("../design/design-lint.js");
const { designLintBaseFromRange, buildCommandSteps } = require("./verify-release.js");

const AMI_GUIDE = "src/guides/anna-maria-island-vs-siesta-key.html";

test("design-lint resolves the actual PR base without hardcoding main", () => {
  assert.equal(resolveBaseRef([], {}), "origin/main");
  assert.equal(resolveBaseRef([], { GITHUB_BASE_REF: "codex/guide-content-role-base" }), "origin/codex/guide-content-role-base");
  assert.equal(resolveBaseRef([], { DESIGN_LINT_BASE: "origin/release" }), "origin/release");
  assert.equal(
    resolveBaseRef(["--json", "--base", "origin/stack-base"], { DESIGN_LINT_BASE: "origin/release" }),
    "origin/stack-base"
  );
  assert.throws(() => resolveBaseRef(["--base"], {}), /requires a Git ref/);
});

test("release verification enforces migrate-on-touch against its exact range base", () => {
  assert.equal(designLintBaseFromRange("origin/stack-base...deadbeef"), "origin/stack-base");
  assert.equal(designLintBaseFromRange("HEAD^..HEAD"), "HEAD^");

  const designStep = buildCommandSteps("origin/stack-base...deadbeef").find((step) => step.label === "lint:design");
  assert.deepEqual(designStep, {
    label: "lint:design",
    command: "npm",
    args: ["run", "lint:design", "--", "--base", "origin/stack-base"],
  });
});

test("design-lint --json writes one parseable JSON document", () => {
  const script = path.join(__dirname, "..", "design", "design-lint.js");
  const result = spawnSync(process.execPath, [script, "--json", "--base", "HEAD"], {
    encoding: "utf8",
  });

  // This test owns ONE property: --json emits a single parseable report. It must not
  // also assert a clean exit. `--json` exits 1 whenever it finds new violations, which
  // is correct behaviour and is separately enforced by `npm run lint:design`. Asserting
  // exit 0 here made the pre-commit gate unsatisfiable: the hook runs `npm test`, and
  // with staged-but-uncommitted edits to any grandfathered file `--base HEAD` reports
  // those edits as touched, so the run exited 1 and blocked the very commit that would
  // have made it pass. Any edit to one of the ~52 grandfathered guides was uncommittable.
  assert.equal(typeof result.status, "number", result.error?.message || "design-lint did not run");
  assert.ok([0, 1].includes(result.status), `unexpected exit ${result.status}: ${result.stderr}`);

  const report = JSON.parse(result.stdout);
  assert.equal(report.baseRef, "HEAD");
  assert.ok(Array.isArray(report.newViolations));
  assert.ok(Array.isArray(report.graduated));
  assert.equal(typeof report.debt, "number");
  // Exit code must agree with the report, so a violation can never pass silently.
  assert.equal(result.status === 0, report.newViolations.length === 0);
});

// ---------------------------------------------------------------------------
// Migrate-on-touch is per check and evidence-based. These tests pin BOTH
// directions: a metadata-only edit keeps its exemption, and any added design
// debt still fails. If the ratchet ever loosens, one of these goes red.
// ---------------------------------------------------------------------------

const LEGACY = "src/guides/legacy-page.html";

function legacyState(workingViolations) {
  return {
    files: [LEGACY],
    report: { [LEGACY]: workingViolations },
    allowlist: new Set(),
  };
}

const BASELINE_ALL = { offBrandHex: [LEGACY], googleFonts: [LEGACY], emoji: [LEGACY] };

function violations({ hex = [], googleFonts = false, emoji = false, hexCounts = null, googleFontsCount = null, emojiCount = null } = {}) {
  const counts = {
    hex: hexCounts || Object.fromEntries(hex.map((h) => [h, 1])),
    googleFonts: googleFontsCount ?? (googleFonts ? 1 : 0),
    emoji: emojiCount ?? (emoji ? 1 : 0),
  };
  return { offBrandHex: hex, googleFonts, emoji, counts };
}

test("touching a grandfathered file without changing design surfaces keeps its exemption", () => {
  // The exact CTR case: a <title> rewrite. Same off-brand hexes, same fonts, same emoji.
  const working = violations({ hex: ["#f0f7f7", "#f8f9fa"], googleFonts: true });
  const base = violations({ hex: ["#f0f7f7", "#f8f9fa"], googleFonts: true });

  const { newViolations, debt } = evaluate(
    legacyState(working),
    BASELINE_ALL,
    new Set([LEGACY]),
    { [LEGACY]: base }
  );

  assert.deepEqual(newViolations, [], "a metadata-only edit must not demand a design migration");
  assert.equal(debt, 2, "the pre-existing debt is still counted, not forgiven");
});

test("adding a new off-brand hex to a grandfathered file loses the exemption", () => {
  const working = violations({ hex: ["#f0f7f7", "#f8f9fa", "#ff00ff"] });
  const base = violations({ hex: ["#f0f7f7", "#f8f9fa"] });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.equal(newViolations.length, 1);
  assert.equal(newViolations[0].check, "offBrandHex");
});

test("removing some off-brand hex from a grandfathered file still keeps the exemption", () => {
  // Partial progress must not be punished, or nobody will ever start migrating.
  const working = violations({ hex: ["#f0f7f7"] });
  const base = violations({ hex: ["#f0f7f7", "#f8f9fa"] });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.deepEqual(newViolations, []);
});

test("newly adding a Google Fonts tag or an emoji loses the exemption for that check only", () => {
  const working = violations({ hex: ["#f0f7f7"], googleFonts: true, emoji: true });
  const base = violations({ hex: ["#f0f7f7"], googleFonts: false, emoji: false });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  const failed = newViolations.map((v) => v.check).sort();
  assert.deepEqual(failed, ["emoji", "googleFonts"]);
  assert.ok(!failed.includes("offBrandHex"), "the untouched check keeps its exemption");
});

test("a file with no base version is never exempt, so new pages must comply", () => {
  const working = violations({ hex: ["#ff00ff"], googleFonts: true });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: null,
  });

  assert.equal(newViolations.length, 2, "a newly added file cannot inherit a grandfathered pass");
});

test("an untouched grandfathered file stays exempt, as before", () => {
  const working = violations({ hex: ["#f0f7f7"], googleFonts: true });

  const { newViolations, debt } = evaluate(legacyState(working), BASELINE_ALL, new Set(), {});

  assert.deepEqual(newViolations, []);
  assert.equal(debt, 2);
});

test("a non-grandfathered file that violates still fails even when unchanged", () => {
  const working = violations({ hex: ["#ff00ff"] });

  const { newViolations } = evaluate(
    legacyState(working),
    { offBrandHex: [], googleFonts: [], emoji: [] },
    new Set(),
    {}
  );

  assert.equal(newViolations.length, 1);
  assert.equal(newViolations[0].check, "offBrandHex");
});

test("adding a SECOND Google Fonts tag to an already-violating file loses the exemption", () => {
  // Codex review finding on #490: boolean comparison let a baselined guide add
  // more of the same category of debt. Counts close that hole.
  const working = violations({ googleFonts: true, googleFontsCount: 2 });
  const base = violations({ googleFonts: true, googleFontsCount: 1 });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.equal(newViolations.length, 1);
  assert.equal(newViolations[0].check, "googleFonts");
});

test("adding another emoji to an already-violating file loses the exemption", () => {
  const working = violations({ emoji: true, emojiCount: 3 });
  const base = violations({ emoji: true, emojiCount: 2 });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.equal(newViolations.length, 1);
  assert.equal(newViolations[0].check, "emoji");
});

test("one more USE of an already-present off-brand hex loses the exemption", () => {
  const working = violations({ hex: ["#f0f7f7"], hexCounts: { "#f0f7f7": 3 } });
  const base = violations({ hex: ["#f0f7f7"], hexCounts: { "#f0f7f7": 2 } });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.equal(newViolations.length, 1);
  assert.equal(newViolations[0].check, "offBrandHex");
});

test("equal or reduced occurrence counts keep the exemption", () => {
  const working = violations({ hex: ["#f0f7f7"], hexCounts: { "#f0f7f7": 2 }, googleFonts: true, googleFontsCount: 1 });
  const base = violations({ hex: ["#f0f7f7", "#f8f9fa"], hexCounts: { "#f0f7f7": 2, "#f8f9fa": 1 }, googleFonts: true, googleFontsCount: 2 });

  const { newViolations } = evaluate(legacyState(working), BASELINE_ALL, new Set([LEGACY]), {
    [LEGACY]: base,
  });

  assert.deepEqual(newViolations, [], "removing debt while keeping the rest must not fail");
});

test("lintSource reports occurrence counts, not just presence", () => {
  const source = [
    '<style>.a{color:#ff00ff}.b{background:#ff00ff}.c{color:#00ff00}</style>',
    '<link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet">',
    '<link rel="preconnect" href="https://fonts.gstatic.com">',
    "<p>beach day 🏖️ fun ☀️</p>",
  ].join("\n");

  const result = lintSource(source, new Set());
  assert.equal(result.counts.hex["#ff00ff"], 2);
  assert.equal(result.counts.hex["#00ff00"], 1);
  assert.equal(result.counts.googleFonts, 2);
  assert.ok(result.counts.emoji >= 2);
  // The report shape existing consumers rely on is unchanged.
  assert.deepEqual(result.offBrandHex, ["#ff00ff", "#00ff00"]);
  assert.equal(result.googleFonts, true);
  assert.equal(result.emoji, true);
});

test("lintSource scans a stylesheet whole, a template only in style contexts, and never a CSS comment", () => {
  const css = "/* contrast note: #0a1a1c on #faf7ee */\n.a{color:#ff00ff}\n";
  assert.deepEqual(lintSource(css, new Set(), "src/css/x.css").offBrandHex, ["#ff00ff"]);
  assert.deepEqual(lintSource(`<style>${css}</style>`, new Set(), "src/_includes/x.njk").offBrandHex, ["#ff00ff"]);
  // Outside a <style> block or style attribute, a template's hex is content, not style.
  assert.deepEqual(lintSource(`<p data-swatch="#ff00ff">${css}</p>`, new Set(), "src/_includes/x.njk").offBrandHex, []);
  // Without a path the source is treated as a template, as every pre-PR-C caller did.
  assert.deepEqual(lintSource(css, new Set()).offBrandHex, []);
});

test("checkWorsened treats a missing base as worsened and compares hex sets by membership", () => {
  assert.equal(checkWorsened(violations({ hex: ["#aaa111"] }), null, "offBrandHex"), true);
  assert.equal(
    checkWorsened(violations({ hex: ["#aaa111"] }), violations({ hex: ["#aaa111"] }), "offBrandHex"),
    false
  );
  assert.equal(
    checkWorsened(violations({ hex: ["#aaa111", "#bbb222"] }), violations({ hex: ["#aaa111"] }), "offBrandHex"),
    true
  );
  assert.equal(
    checkWorsened(violations({ googleFonts: true }), violations({ googleFonts: true }), "googleFonts"),
    false
  );
  assert.equal(
    checkWorsened(violations({ googleFonts: true }), violations({ googleFonts: false }), "googleFonts"),
    true
  );
});

test("only the drawing sheet may use system.sky, and only those colors", () => {
  const { allowlist } = run();
  const inSheet = (rel, css) => lintSource(css, allowlistFor(rel, allowlist), rel).offBrandHex;
  const scene = "src/css/island-day-map-scene.css";
  assert.deepEqual(inSheet(scene, ".a { fill: #1268D8; }"), []);
  assert.deepEqual(inSheet(scene, ".a { fill: #ff00ff; }"), ["#ff00ff"]);
  assert.deepEqual(inSheet("src/css/island-day-map.css", ".a { fill: #1268D8; }"), ["#1268d8"]);
});

test("guide corpus has no design-law violations outside the grandfathered baseline", () => {
  const state = run();
  // Deterministic: ignore git-touched status here; assert the stable property that
  // no un-baselined guide introduces a new off-brand hex, Google Fonts load, or emoji.
  const { newViolations } = evaluate(state, loadBaseline(), new Set());
  assert.deepEqual(
    newViolations,
    [],
    `New design-law violations must be fixed or the file migrated onto the shared system:\n${newViolations
      .map((v) => `  ${v.file} [${v.check}]`)
      .join("\n")}`
  );
});

test("AMI vs Siesta gold-foil hex is retired debt; fonts and emoji still pass on merit", () => {
  const allowlist = buildPaletteAllowlist();
  const v = lintFile(AMI_GUIDE, allowlist);
  const goldFoil = new Set(["#e3c47a", "#c9a962", "#8e6d28", "#2a2014"]);
  assert.ok(v.offBrandHex.length > 0, "gold-foil hex must still be flagged");
  for (const hex of v.offBrandHex) {
    assert.ok(goldFoil.has(hex), `unexpected off-brand hex ${hex}`);
  }
  assert.equal(v.googleFonts, false, "expected self-hosted fonts, not Google Fonts in-page");
  assert.equal(v.emoji, false, "expected SVG icons, not emoji");

  const baseline = loadBaseline();
  assert.equal(
    (baseline.offBrandHex || []).includes(AMI_GUIDE),
    true,
    "gold-foil stays grandfathered here; the GSC PR owns the guide restyle"
  );
  for (const check of ["googleFonts", "emoji"]) {
    assert.equal(
      (baseline[check] || []).includes(AMI_GUIDE),
      false,
      `${AMI_GUIDE} should pass on merit, not be grandfathered for ${check}`
    );
  }
});

test("design-lint detects the exact violations that shipped on the legacy page", () => {
  const allowlist = buildPaletteAllowlist();

  // Off-brand Airbnb blue + cool gray that the legacy page carried.
  const offBrand = lintSource('<div class="related-guides" style="background:#f8f9fa;border-left:4px solid #2c5f7c;">x</div>', allowlist);
  assert.ok(offBrand.offBrandHex.includes("#2c5f7c"), "should flag off-brand blue #2c5f7c");
  assert.ok(offBrand.offBrandHex.includes("#f8f9fa"), "should flag off-brand gray #f8f9fa");

  // Google Fonts loaded in-page.
  const gfonts = lintSource('<link href="https://fonts.googleapis.com/css2?family=Poppins" rel="stylesheet">', allowlist);
  assert.equal(gfonts.googleFonts, true, "should flag Google Fonts in-page");

  // Emoji decoration in visible markup.
  const emoji = lintSource("<span>Beach day \u{1F3D6}\u{FE0F}</span>", allowlist);
  assert.equal(emoji.emoji, true, "should flag emoji in visible markup");
});

test("design-lint distinguishes text-presentation symbols from emoji presentation", () => {
  const allowlist = buildPaletteAllowlist();
  const typography = lintSource("<p>Trademark ™ · information ℹ · return ↩ · dropdown ▾</p>", allowlist);
  assert.equal(typography.emoji, false, "bare text-presentation symbols must remain valid typography");

  const explicitEmoji = lintSource("<p>Trademark ™️ · information ℹ️ · return ↩️</p>", allowlist);
  assert.equal(explicitEmoji.emoji, true, "variation-selector emoji presentation must remain blocked");

  const defaultEmoji = lintSource("<p>Timer ⌛ · alarm ⏰</p>", allowlist);
  assert.equal(defaultEmoji.emoji, true, "default-presentation emoji without a variation selector must be blocked");
});

test("JSON design-lint reports preserve palette failures as parseable output", () => {
  const report = buildJsonReport({
    baseRef: "origin/main",
    newViolations: [],
    graduated: [],
    debt: 0,
    palette: ["#123456"],
    coverageFailures: [],
    paletteFailures: ["guide uses a color legalized in this same branch"],
  });
  const parsed = JSON.parse(JSON.stringify(report));
  assert.deepEqual(parsed.paletteFailures, ["guide uses a color legalized in this same branch"]);
  assert.deepEqual(parsed.newViolations, []);
});

test("palette integrity audits changed shared partials as rendered usage sites", () => {
  const partial = "src/_includes/partials/guide-conversion-kit.njk";
  const touched = new Set([partial]);
  const usageFiles = paletteUsageFiles([partial], touched, ["DESIGN.md"]);
  const used = paletteUsesAddedHexes("<style>.new-chip { color: #123456; }</style>", new Set(["#123456"]));

  assert.ok(usageFiles.includes(partial));
  assert.deepEqual(used, ["#123456"]);
});

test("empty DESIGN.md system.colors does not legalize any brand hex", () => {
  assert.deepEqual(sanctionedHexesFromDesignMd(""), []);
  assert.deepEqual(sanctionedHexesFromDesignMd("---\nsystem:\n  colors: {}\n---\n"), []);
});

test("retired citron, clay, gold and cream are flagged for new style contexts", () => {
  const allowlist = buildPaletteAllowlist();
  for (const hex of RETIRED_HEX) {
    assert.equal(allowlist.has(hex), false, `${hex} must not be sanctioned for new code`);
  }
  const retired = lintSource(
    "<style>.x{color:#d6eb85;background:#a4533e;border-color:#c9a962;background:#f5eed6}</style>",
    allowlist,
    "src/css/new-surface.css"
  );
  assert.ok(retired.offBrandHex.includes("#d6eb85"), "citron must fail");
  assert.ok(retired.offBrandHex.includes("#a4533e"), "clay must fail");
  assert.ok(retired.offBrandHex.includes("#c9a962"), "gold must fail");
  assert.ok(retired.offBrandHex.includes("#f5eed6"), "cream must fail");
  const teal = lintSource("<style>.x{color:#173d42;background:#f6f3eb;border-color:#f0f3ee}</style>", allowlist, "src/css/new-surface.css");
  for (const hex of ["#173d42", "#f6f3eb", "#f0f3ee"]) assert.ok(teal.offBrandHex.includes(hex), `${hex} (dark teal or cream) must fail`);
});

test("design-lint does not false-positive on sanctioned tokens, palette hex, or non-style hex", () => {
  const allowlist = buildPaletteAllowlist();

  const clean = lintSource(
    "<style>.x{color:var(--g-ink);background:#1b1b1b;color:#1b1b1b;border-color:#e4e4e4;background:#1f6ae0}</style>",
    allowlist
  );
  assert.deepEqual(clean.offBrandHex, [], `sanctioned palette hex must not be flagged, got ${clean.offBrandHex.join(", ")}`);

  // Hex outside a style context (JSON-LD, SVG path fill via attribute, tracking id) must be ignored.
  const nonStyle = lintSource(
    '<script type="application/ld+json">{"color":"#2c5f7c"}</script>' +
      '<svg><path fill="#123456" d="M0 0"/></svg>' +
      '<meta property="og:image" content="https://x/#abcdef">',
    allowlist
  );
  assert.deepEqual(nonStyle.offBrandHex, [], "hex outside style contexts must not be flagged");
});

// The active stay template previously sat outside SOURCE_ROOTS entirely.
test("design-lint includes generated stay templates in its real scan", () => {
  const { listSourceFiles } = require("../design/design-lint-sources");
  const files = listSourceFiles(path.resolve(__dirname, "../.."));
  assert.ok(files.includes("src/stays/stays.njk"), "stay template cannot be invisible to design lint");
});
