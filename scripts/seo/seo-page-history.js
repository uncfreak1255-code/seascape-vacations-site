"use strict";

/**
 * Per-entry modification history for the data-driven owner and stay pages.
 *
 * gitLastModifiedDate() resolves the mtime of whole FILES. Every owner page is
 * generated from the same three files, so all 27 owner URLs used to emit one
 * identical <lastmod>, and all 58 stay URLs another. This module resolves the
 * last commit that touched each entry's own JSON in seoPages.json instead, by
 * walking that file's history once and comparing serialized entries against
 * the actual first parent of each revision.
 *
 * Correctness notes, each of which exists because a review caught the naive
 * version being wrong:
 *
 * - The walk uses `git log --first-parent`. Plain `git log -- <path>` interleaves
 *   sibling commits from merged branches, and consecutive rows are then not
 *   parent/child, so a blob diff between them attributes one branch's change to
 *   its sibling's timestamp. First-parent rows on the deployed branch ARE
 *   consecutive states of that branch, so the comparison is sound, and a side
 *   branch's changes land with its merge commit's date - which is when they
 *   actually reached the deployed branch.
 *
 * - A SHALLOW clone exposes only the truncated tip of history. Walking it would
 *   fabricate one uniform date for every entry while looking healthy. In that
 *   case this module returns an empty map so callers fall back to the old
 *   per-file behaviour: degraded but honest, never invented.
 *
 * - Resolve object IDs once, then load and parse each distinct blob in a
 *   small window of revisions. Keep the batch processes that replaced
 *   per-revision `git show` and avoid holding the whole history in memory.
 */

const { execFileSync } = require("node:child_process");

const SEO_PAGES_PATH = "src/_data/seoPages.json";
const SEO_PAGE_GROUPS = ["owner", "vacationer"];
const REVISIONS_PER_BATCH = 12;

// Git hooks export repo-location variables (GIT_DIR, GIT_INDEX_FILE, ...).
// Inherited, they override `cwd` discovery and silently point every git call
// here at the HOOK'S repository instead of the requested one — which is how a
// pre-commit run once aimed a caller's `git init` at the main repo and flipped
// its config to bare=true. Location vars are stripped; everything else
// (credentials, tracing) passes through.
const GIT_LOCATION_VARS = new Set([
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_OBJECT_DIRECTORY",
  "GIT_COMMON_DIR",
]);

function cleanGitEnv() {
  return Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !GIT_LOCATION_VARS.has(key))
  );
}

function git(cwd, args, options = {}) {
  return execFileSync("git", args, { cwd, encoding: "utf8", env: cleanGitEnv(), ...options });
}

function isShallowRepository(cwd) {
  try {
    return git(cwd, ["rev-parse", "--is-shallow-repository"]).trim() === "true";
  } catch {
    return false;
  }
}

// Resolve many git objects in a single subprocess. `git cat-file --batch`
// takes one revision spec per line on stdin and replies with
// "<oid> <type> <size>\n<contents>\n" per hit, or "<spec> missing\n".
// Returns contents positionally, with null for anything missing.
function readBlobBatch(cwd, specs, { failFast = false } = {}) {
  if (!specs.length) {
    return [];
  }

  let stdout;
  try {
    stdout = execFileSync("git", ["cat-file", "--batch"], {
      cwd,
      input: `${specs.join("\n")}\n`,
      maxBuffer: 512 * 1024 * 1024,
      env: cleanGitEnv(),
    });
  } catch (error) {
    if (failFast) throw error;
    return specs.map(() => null);
  }

  const results = [];
  let cursor = 0;
  for (let index = 0; index < specs.length; index += 1) {
    const newline = stdout.indexOf(0x0a, cursor);
    if (newline === -1) {
      results.push(null);
      continue;
    }

    const header = stdout.toString("utf8", cursor, newline);
    if (header.endsWith(" missing")) {
      results.push(null);
      cursor = newline + 1;
      continue;
    }

    const size = Number.parseInt(header.slice(header.lastIndexOf(" ") + 1), 10);
    if (!Number.isFinite(size)) {
      results.push(null);
      cursor = newline + 1;
      continue;
    }

    const start = newline + 1;
    results.push(stdout.toString("utf8", start, start + size));
    cursor = start + size + 1; // trailing newline after contents
  }

  return results;
}

function entryMap(doc) {
  const entries = new Map();
  for (const group of SEO_PAGE_GROUPS) {
    for (const entry of doc?.[group] || []) {
      if (entry?.slug) {
        entries.set(`${group}/${entry.slug}`, JSON.stringify(entry));
      }
    }
  }
  return entries;
}

/**
 * Map of "group/slug" -> ISO timestamp of the newest first-parent revision in
 * which that entry's serialized JSON differs from the previous revision.
 * Returns an empty map (with `degraded: true` on the result) when history is
 * unavailable or shallow, so callers can fall back rather than fabricate.
 */
function buildSeoPageHistory({ cwd, seoPagesPath = SEO_PAGES_PATH, warn = () => {} } = {}) {
  const history = new Map();

  if (isShallowRepository(cwd)) {
    warn(
      `seo-page-history: ${cwd} is a shallow clone; per-entry lastmod dates cannot be derived ` +
        "from truncated history. Falling back to per-file dates. Fetch full history " +
        "(git fetch --unshallow) to restore per-page discrimination."
    );
    history.degraded = true;
    return history;
  }

  let log;
  try {
    log = git(cwd, ["log", "--first-parent", "--format=%H %P %cI", "--", seoPagesPath], {
      maxBuffer: 16 * 1024 * 1024,
    }).trim();
  } catch {
    history.degraded = true;
    return history;
  }
  if (!log) {
    history.degraded = true;
    return history;
  }

  const revisions = log.split("\n").map((line) => {
    const parts = line.trim().split(/\s+/);
    return {
      sha: parts[0],
      parents: parts.slice(1, -1),
      iso: parts[parts.length - 1],
    };
  });

  const comparisons = revisions.map(({ sha, parents, iso }) => ({
    current: `${sha}:${seoPagesPath}`,
    parent: parents[0] ? `${parents[0]}:${seoPagesPath}` : null,
    iso,
  }));
  const specs = [...new Set(comparisons.flatMap(({ current, parent }) =>
    parent ? [current, parent] : [current]
  ))];

  let objects;
  try {
    objects = git(cwd, ["cat-file", "--batch-check=%(objectname) %(objecttype)"], {
      input: `${specs.join("\n")}\n`,
      maxBuffer: 16 * 1024 * 1024,
    }).trimEnd().split("\n");
  } catch {
    return history;
  }
  const oidBySpec = new Map(specs.map((spec, index) => {
    const object = objects[index];
    return [spec, object?.endsWith(" blob") ? object.slice(0, -5) : null];
  }));

  for (let offset = 0; offset < comparisons.length; offset += REVISIONS_PER_BATCH) {
    const batch = comparisons.slice(offset, offset + REVISIONS_PER_BATCH);
    const oids = [...new Set(batch.flatMap(({ current, parent }) =>
      [oidBySpec.get(current), oidBySpec.get(parent)]
    ).filter(Boolean))];
    let blobs;
    try {
      blobs = readBlobBatch(cwd, oids, { failFast: true });
    } catch {
      // A failed batch must not leave a plausible-looking partial history.
      history.clear();
      return history;
    }
    const documentsByOid = new Map();
    for (const [index, oid] of oids.entries()) {
      if (!blobs[index]) continue;
      let document;
      try {
        document = JSON.parse(blobs[index]);
      } catch {
        continue;
      }
      documentsByOid.set(oid, { document });
    }

    // A path-limited log does not establish parent relationships. Compare
    // with the actual parent, and skip a revision when its parent is missing.
    for (const { current, parent, iso } of batch) {
      const currentDoc = documentsByOid.get(oidBySpec.get(current));
      const parentDoc = documentsByOid.get(oidBySpec.get(parent));
      if (!currentDoc || (parent && !parentDoc)) {
        continue;
      }
      const currentEntries = currentDoc.entries ??= entryMap(currentDoc.document);
      const parentEntries = parentDoc
        ? (parentDoc.entries ??= entryMap(parentDoc.document))
        : new Map();
      for (const [key, value] of currentEntries) {
        if (parentEntries.get(key) !== value && !history.has(key)) {
          history.set(key, iso);
        }
      }
    }
  }

  return history;
}

module.exports = {
  SEO_PAGES_PATH,
  SEO_PAGE_GROUPS,
  buildSeoPageHistory,
  isShallowRepository,
  readBlobBatch,
};
