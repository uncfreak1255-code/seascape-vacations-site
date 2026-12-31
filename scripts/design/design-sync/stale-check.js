#!/usr/bin/env node
"use strict";
// Says whether the published design system is behind this repo: which files the bundle is
// built from have changed since the commit in last-sync.json. A warning, never a failure.
//   npm run design:sync:stale               print the answer
//   npm run design:sync:stale -- --record   after a push, record the commit the pushed bundle was built from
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
  for (const name of require("./property-booking-cards").PROPERTY_SHEETS) sources.add(`src/css/${name}.css`);
  // The templates the preview cards are cut from (build.js, pattern-cards.js), with every partial they pull in.
  const queue = [
    "src/index.njk",
    "src/properties/index.njk",
    "src/_includes/layouts/property.njk",
    ...["guest-header", "guest-footer", "island-locator", "fact-strip", "disclosure", "photo-lightbox"].map((name) => `src/_includes/partials/${name}.njk`),
  ];
  const templates = new Set();
  while (queue.length) {
    const rel = queue.pop();
    if (templates.has(rel)) continue;
    templates.add(rel);
    for (const [, name] of read(rel).matchAll(/\{%-?\s*(?:include|import|from|extends)\s+["']([^"']+)["']/g)) queue.push(`src/_includes/${name}`);
  }
  // Data, fonts and helpers the build reads directly.
  for (const rel of [
    "src/_data/islandOutline.json",
    "src/_data/properties-fallback.json",
    "src/assets/js/photo-lightbox.js",
    "src/assets/fonts",
    "src/css/guest-fonts.css",
    "scripts/enforcement/generated-output-path.js",
    "scripts/enforcement/home-count-word.js",
    "scripts/fonts/manifest.json",
    "scripts/property-amenity-items.js",
    "scripts/amenity-inventory.js",
    "scripts/hostaway-amenities.json",
    "scripts/design/design-sync",
  ]) sources.add(rel);
  return [...sources].sort();
}

function git(args, cwd = ROOT) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}

// The full id of a commit that is on origin/main, else null.
function mergedCommit(commit, cwd = ROOT) {
  const full = git(["rev-parse", "--verify", "--quiet", `${commit}^{commit}`], cwd);
  return full && git(["merge-base", "--is-ancestor", full, "origin/main"], cwd) !== null ? full : null;
}

// A draft export is useful for local review but cannot certify a published revision.
function cleanRevision(cwd = ROOT) {
  // An isolated detached checkout of origin/main also leaves the user's main untouched.
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], cwd);
  if (branch !== "main" && branch !== "HEAD") return null;
  const status = git(["status", "--porcelain", "--untracked-files=all"], cwd);
  if (status !== "") return null;
  const head = git(["rev-parse", "HEAD"], cwd);
  return head && head === git(["rev-parse", "origin/main"], cwd) ? head : null;
}

function recordableRevision(manifest, cwd = ROOT) {
  const current = cleanRevision(cwd);
  if (!current || manifest.cleanRevision !== current) return null;
  return mergedCommit(manifest.commit, cwd) === current ? current : null;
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
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, ".design-sync/out/_sync-manifest.json"), "utf8"));
    const { generatedAt } = manifest;
    const merged = recordableRevision(manifest);
    if (!merged) {
      console.error(`Not recorded: rebuild from clean current origin/main, push and verify the remote copy first.`);
      process.exit(1);
    }
    fs.writeFileSync(RECORD, `${JSON.stringify({ commit: merged, date: generatedAt.slice(0, 10) }, null, 2)}\n`);
  }
  console.log(message(checkSync()));
}

module.exports = { cleanRevision, recordableRevision, bundleSources, checkSync, mergedCommit, message };
