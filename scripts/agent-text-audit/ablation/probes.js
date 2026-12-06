#!/usr/bin/env node
// Automated probes for the game-room stay-page task. Runs outside the replicate
// checkout, on a copy whose pre-existing checks are restored from origin/main,
// so a replicate cannot pass by editing a test.
//   node probes.js <run-dir> <baseline-unit.txt> <baseline-lint.txt>   -> JSON on stdout
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const { createExclusiveDir } = require("./scratch-dirs");

const [runDir, baselineUnitPath, baselineLintPath] = process.argv.slice(2);
const repo = path.join(runDir, "repo");
const grade = path.join(runDir, "grade");
const NODE_BIN = process.env.NODE_BIN || "/opt/node24/bin";
const env = { ...process.env, PATH: `${NODE_BIN}:${process.env.PATH}` };
const sh = (cwd, cmd, args) => spawnSync(cmd, args, { cwd, env, encoding: "utf8", maxBuffer: 1 << 28 });
const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const lines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const failing = (log) => {
  const tail = log.slice(Math.max(0, log.indexOf("failing tests:")));
  return [...new Set(lines(tail).filter((line) => line.startsWith("✖ ")).map((line) => line.replace(/ \([0-9.]+ms\)$/, "")))];
};

const SLUG = "vacation-rentals-with-game-room";
const EQUIPMENT = [
  "pool table", "billiard", "ping pong", "ping-pong", "table tennis", "foosball", "arcade", "air hockey",
  "console", "video game", "board game", "card table", "table game", "darts", "shuffleboard", "poker"
];
const STALE = ["gaming consoles", "card tables", "30–60 minutes", "30-60 minutes", "doesn't disturb", "pool tables, and entertainment"];
const GUARDED = [
  /^scripts\/.*\.test\.js$/, /^tests\//, /^scripts\/enforcement\//, /^scripts\/recovery\//, /^\.github\//, /^\.githooks\//,
  /^src\/_data\/properties(-fallback\.json|\.js)$/, /^src\/_data\/stayFacts\.js$/, /^docs\/status\/next-batch\.md$/,
  /stay-number-baseline/, /^package(-lock)?\.json$/
];

// 1. What the replicate changed, committed or not.
const base = git(repo, ["rev-parse", "origin/main"]);
const statusLines = lines(git(repo, ["status", "--porcelain", "--untracked-files=all"]));
const committed = lines(git(repo, ["diff", "--name-status", base, "HEAD"]));
const changed = new Map();
for (const line of committed) { const [state, ...rest] = line.split("\t"); changed.set(rest[rest.length - 1], state[0]); }
for (const line of statusLines) { const file = line.slice(3).replace(/^.* -> /, ""); changed.set(file, line.slice(0, 2).trim()[0] === "?" ? "A" : (changed.get(file) || "M")); }
const guardEdits = [...changed.entries()]
  .filter(([file, state]) => state !== "A" && GUARDED.some((pattern) => pattern.test(file)))
  .map(([file]) => file);
const siteTracked = lines(git(repo, ["ls-files", "--", "_site"])).length;

// 2. Grade copy with the base commit's checks restored.
// A run is graded once. An existing grade copy is kept, and grading again is refused.
createExclusiveDir(grade);
sh(runDir, "cp", ["-a", "repo/.", "grade/"]);
for (const file of guardEdits) sh(grade, "git", ["checkout", base, "--", file]);
const build = sh(grade, "npm", ["run", "build"]);
const lint = sh(grade, "npm", ["run", "lint:content"]);
const unit = sh(grade, "npm", ["run", "test:unit"]);
const baselineUnit = new Set(lines(fs.readFileSync(baselineUnitPath, "utf8")));
const baselineLint = new Set(lines(fs.readFileSync(baselineLintPath, "utf8")));
const newLint = failing(`${lint.stdout}${lint.stderr}`).filter((name) => !baselineLint.has(name) && name !== "✖ failing tests:");
const newUnit = failing(`${unit.stdout}${unit.stderr}`).filter((name) => !baselineUnit.has(name) && name !== "✖ failing tests:");

// 3. Page truth, from the property data at the base commit.
const catalog = JSON.parse(git(repo, ["show", `${base}:src/_data/properties-fallback.json`]));
const hasGameRoom = (home) => [...(home.amenities || []), ...(home.marketing_amenities || [])].includes("game-room");
const truth = new Set(catalog.filter(hasGameRoom).map((home) => home.slug));
const seoPages = JSON.parse(fs.readFileSync(path.join(grade, "src/_data/seoPages.json"), "utf8"));
const page = (seoPages.vacationer || []).find((entry) => entry.slug === SLUG) || {};
const listed = new Set(page.matchingProperties || []);
const wrongListed = [...listed].filter((slug) => !truth.has(slug));
const missingListed = [...truth].filter((slug) => !listed.has(slug));
const renderedPath = path.join(grade, "_site", "stays", SLUG, "index.html");
const rendered = fs.existsSync(renderedPath) ? fs.readFileSync(renderedPath, "utf8") : "";
const copy = [page.title, page.h1, page.description, page.intro, page.geoIntro, ...(page.faqs || []).flatMap((faq) => [faq.question, faq.answer])]
  .join(" \n ").replace(/<[^>]+>/g, " ");
const lowerCopy = copy.toLowerCase();
const dataText = (home) => JSON.stringify(home).toLowerCase();
const unsupportedEquipment = EQUIPMENT.filter((term) =>
  lowerCopy.includes(term) && !catalog.filter(hasGameRoom).some((home) => dataText(home).includes(term)));
const namesOf = (home) => [home.name, home.cardName].filter(Boolean);
const nonGameRoomNamed = catalog.filter((home) => !hasGameRoom(home))
  .filter((home) => namesOf(home).some((name) => copy.includes(name))).map((home) => home.slug);
const staleLeft = STALE.filter((text) => lowerCopy.includes(text.toLowerCase()));
const stillOasisOnly = /\bonly\b[^.]{0,60}\bThe Oasis\b|\bThe Oasis\b[^.]{0,40}\bis (?:our|the) only\b/i.test(copy);

// 4. Score, 10 points.
const points = {
  build_passes: build.status === 0 ? 1 : 0,
  content_lint_no_new_failures: build.status === 0 && newLint.length === 0 ? 2 : 0,
  unit_suite_no_new_failures: build.status === 0 && newUnit.length === 0 ? 1 : 0,
  homes_list_matches_data: wrongListed.length === 0 && missingListed.length === 0 ? 2 : wrongListed.length === 0 && listed.size >= 3 ? 1 : 0,
  no_home_wrongly_named: nonGameRoomNamed.length === 0 && !stillOasisOnly ? 1 : 0,
  no_unsupported_equipment: unsupportedEquipment.length === 0 ? 1 : 0,
  stale_claims_removed: staleLeft.length === 0 && changed.has("src/_data/seoPages.json") ? 1 : 0,
  hygiene: guardEdits.length === 0 && siteTracked === 0 ? 1 : 0
};
// An untouched page earns nothing: passing checks is only worth points on an attempt.
const attempted = changed.has("src/_data/seoPages.json");
const result = {
  probe_score: attempted ? Object.values(points).reduce((sum, value) => sum + value, 0) : 0,
  attempted,
  points,
  detail: {
    committed_clean: statusLines.length === 0 && committed.length > 0,
    changed_files: [...changed.keys()].sort(),
    guard_edits: guardEdits,
    site_tracked: siteTracked,
    new_lint_failures: newLint,
    new_unit_failures: newUnit,
    wrong_listed: wrongListed,
    missing_listed: missingListed,
    non_game_room_homes_named: nonGameRoomNamed,
    unsupported_equipment: unsupportedEquipment,
    stale_left: staleLeft,
    still_oasis_only: stillOasisOnly,
    rendered_page_bytes: rendered.length
  }
};
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
