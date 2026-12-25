#!/usr/bin/env node
"use strict";
// Says whether the published design system is behind this repo: which files the bundle is
// built from have changed since the commit in last-sync.json. A warning, never a failure.
//   npm run design:sync:stale               print the answer
//   npm run design:sync:stale -- --record   after a push, record the commit that was pushed
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "../../..");
const RECORD = path.join(__dirname, "last-sync.json");

// Read from the build's own copy lists, so a sheet or doc added there is watched too.
function bundleSources() {
  const sources = new Set();
  const read = (rel) => (sources.add(rel), fs.readFileSync(path.join(ROOT, rel), "utf8"));
  const designMd = read("DESIGN.md");
  require("./read-stylesheets")(read);
  require("./copy-reference-documents")((src) => sources.add(src), designMd);
  // The pages and partials the preview cards are cut from (build.js, pattern-cards.js).
  for (const rel of [
    "src/index.njk",
    "src/properties/index.njk",
    "src/_includes/layouts/property.njk",
    ...["guest-header", "guest-footer", "property-mobile-booking", "island-locator", "fact-strip", "disclosure", "photo-lightbox"].map((name) => `src/_includes/partials/${name}.njk`),
    "src/_data/islandOutline.json",
    "src/assets/js/photo-lightbox.js",
    "src/assets/fonts",
    "src/css/guest-fonts.css",
    "scripts/design/design-sync",
  ]) sources.add(rel);
  return [...sources].sort();
}

function git(args, cwd = ROOT) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}

// changed is null when the recorded commit is not in this clone (a shallow checkout).
function checkSync({ record = JSON.parse(fs.readFileSync(RECORD, "utf8")), cwd = ROOT, sources = bundleSources() } = {}) {
  const out = git(["diff", "--name-only", record.commit, "--", ...sources, ":(exclude)scripts/design/design-sync/last-sync.json", ":(exclude)scripts/design/design-sync/stale-check.js"], cwd);
  return { record, changed: out === null ? null : out.split("\n").filter(Boolean) };
}

function message({ record, changed }) {
  const last = `last published ${record.date} from ${record.commit.slice(0, 8)}`;
  if (changed === null) return `design system: could not check (${last}; that commit is not in this clone)`;
  if (changed.length === 0) return `design system: published copy is current (${last})`;
  return [
    `WARNING: the published design system is out of date (${last}). Changed since:`,
    ...changed.map((file) => `  ${file}`),
    "After these changes merge, re-sync from the merged commit: docs/process/design-review-workflow.md.",
  ].join("\n");
}

if (require.main === module) {
  if (process.argv.includes("--record")) {
    const commit = git(["rev-parse", "HEAD"]);
    if (git(["merge-base", "--is-ancestor", commit, "origin/main"]) === null) {
      console.error("Not recorded: HEAD is not on origin/main. Sync from the merged commit, then record it.");
      process.exit(1);
    }
    fs.writeFileSync(RECORD, `${JSON.stringify({ commit, date: new Date().toISOString().slice(0, 10) }, null, 2)}\n`);
  }
  console.log(message(checkSync()));
}

module.exports = { bundleSources, checkSync, message };
