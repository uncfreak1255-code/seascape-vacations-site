"use strict";

const { execFileSync } = require("node:child_process");
const { isSkippablePath } = require("../enforcement/netlify-ignore-build");
const { MANIFEST_PATH } = require("./manifest");
const { liveFingerprint, FINGERPRINT_RULES } = require("./page-fingerprint");

const CONCURRENCY = 8;
const COMMIT_RE = /^[0-9a-f]{40}$/;

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function readProductionCommit() {
  return git(["ls-remote", "origin", "refs/heads/production"]).split(/\s/)[0];
}

function ensureCommit(sha) {
  try {
    git(["cat-file", "-e", `${sha}^{commit}`]);
  } catch {
    // Only a clone that is already shallow (CI) may fetch shallowly: --depth
    // in a full clone would cut its history.
    const shallow = git(["rev-parse", "--is-shallow-repository"]) === "true";
    git(["fetch", "--quiet", "--no-tags", ...(shallow ? ["--depth=1"] : []), "origin", sha]);
  }
}

function readChangedFiles(from, to) {
  [from, to].forEach(ensureCommit);
  return git(["diff", "--name-only", "--no-renames", from, to]).split("\n").filter(Boolean);
}

function parseManifest(response) {
  if (response.statusCode !== 200) throw new Error(`${MANIFEST_PATH} expected 200, got ${response.statusCode}`);
  let manifest;
  try {
    manifest = JSON.parse(response.body);
  } catch {
    throw new Error(`${MANIFEST_PATH} is not valid JSON`);
  }
  if (!COMMIT_RE.test(manifest?.commit || "")) throw new Error(`${MANIFEST_PATH} does not name the commit it was built from`);
  if (manifest.rules !== FINGERPRINT_RULES) {
    throw new Error("the live build was fingerprinted with other rules than this checkout; run again after the next publish");
  }
  if (!manifest.pages?.["/"]) throw new Error(`${MANIFEST_PATH} lists no homepage`);
  return manifest;
}

// The live build may trail production only by files Netlify skips on purpose.
function findStaleDeploy(liveCommit, { productionCommit, changedFiles }) {
  const production = productionCommit();
  if (!COMMIT_RE.test(production)) throw new Error("could not read the production branch commit");
  if (liveCommit === production) return null;
  const unpublished = changedFiles(liveCommit, production).filter((file) => !isSkippablePath(file));
  if (unpublished.length === 0) return null;
  return `live site was built from ${liveCommit}, but production is ${production}; not live: ${unpublished.slice(0, 5).join(", ")}`;
}

async function checkLiveSite(baseUrl, { request, productionCommit = readProductionCommit, changedFiles = readChangedFiles }) {
  const manifest = parseManifest(await request(baseUrl, MANIFEST_PATH));
  const problems = [findStaleDeploy(manifest.commit, { productionCommit, changedFiles })].filter(Boolean);

  const queue = Object.entries(manifest.pages);
  const checked = queue.length;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [route, expected] = next;
      const response = await request(baseUrl, route).catch((error) => ({ error }));
      if (response.error) problems.push(`${route} could not be read: ${response.error.message}`);
      else if (response.statusCode !== 200) problems.push(`${route} expected 200, got ${response.statusCode}`);
      else if (liveFingerprint(response.body) !== expected) problems.push(`${route} is not the file that was built`);
    }
  }));

  if (problems.length) throw new Error(`live site does not match its build:\n- ${problems.join("\n- ")}`);
  return { checked, commit: manifest.commit };
}

module.exports = { checkLiveSite };
