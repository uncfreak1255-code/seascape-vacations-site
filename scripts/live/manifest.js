"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { builtFingerprint, FINGERPRINT_RULES } = require("./page-fingerprint");

const MANIFEST_PATH = "/live-manifest.json";
const TEXT_FILE_RE = /\.(?:html|txt|json|xml|js|css|svg|webmanifest)$/;

function routeFor(root, file) {
  return `/${path.relative(root, file).split(path.sep).join("/")}`.replace(/\/index\.html$/, "/");
}

function buildManifest(root, commit) {
  const pages = {};
  for (const entry of fs.readdirSync(root, { withFileTypes: true, recursive: true })) {
    const file = path.join(entry.parentPath, entry.name);
    const route = routeFor(root, file);
    if (!entry.isFile() || !TEXT_FILE_RE.test(entry.name) || route === MANIFEST_PATH) continue;
    pages[route] = builtFingerprint(fs.readFileSync(file, "utf8"));
  }
  if (!pages["/"]) throw new Error(`live manifest: ${root} has no homepage`);
  return { commit, rules: FINGERPRINT_RULES, pages: Object.fromEntries(Object.entries(pages).sort(([a], [b]) => (a < b ? -1 : 1))) };
}

function buildCommit(env = process.env) {
  // Netlify sets COMMIT_REF. The live check rejects a manifest with no commit.
  if (env.COMMIT_REF) return env.COMMIT_REF;
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

function writeManifest(root = "_site") {
  const manifest = buildManifest(root, buildCommit());
  fs.writeFileSync(path.join(root, MANIFEST_PATH), `${JSON.stringify(manifest)}\n`);
  console.log(`live manifest: ${Object.keys(manifest.pages).length} files at ${manifest.commit}`);
}

if (require.main === module) writeManifest();

module.exports = { MANIFEST_PATH, buildManifest, buildCommit, writeManifest };
