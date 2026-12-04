const fs = require("fs");
const path = require("path");

const FORBIDDEN_SOURCE_PATH_PATTERNS = [
  /^DEPLOY THIS FOLDER TO NETLIFY\//,
  // Generated output. It is gitignored, so only a forced add reaches here.
  /^_site\//,
  /^index\.html$/,
  /^stays\//,
  /^property-management\//
];
const DEPLOY_SENSITIVE_PATH_PATTERNS = [
  /^src\//,
  /^netlify\.toml$/,
  /^eleventy\.config\.(?:js|cjs|mjs)$/,
  /^package\.json$/,
  /^package-lock\.json$/,
  /^scripts\/enforcement\//
];

const PROTECTED_REMOTE_REFS = new Set(["refs/heads/main"]);
const PLACEHOLDER_ANALYTICS_PATTERN = /G-XXXXXXXXXX/;
const STANDALONE_SHELL_MARKERS = ['id="page-home"', "showPage("];
const TEMPLATE_LEAK_MARKERS = ["{{", "{%"];
const FORBIDDEN_PUBLIC_RUNTIME_PATTERN = /\/\.netlify\/functions\/get-properties|api\.hostaway\.com|images\.unsplash\.com/;

function findMarkerMatches(contents, markers) {
  return (markers || []).filter((marker) => String(contents || "").includes(marker));
}

function parsePushRefs(input) {
  return String(input || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [localRef, localSha, remoteRef, remoteSha] = line.split(/\s+/);
      return { localRef, localSha, remoteRef, remoteSha };
    });
}

function isProtectedPush(refs) {
  return refs.some((ref) => PROTECTED_REMOTE_REFS.has(ref.remoteRef));
}

function findForbiddenSourcePaths(changedFiles) {
  if (!Array.isArray(changedFiles) || changedFiles.length === 0) {
    throw new Error("findForbiddenSourcePaths requires a non-empty changed-files list");
  }

  return changedFiles.filter((file) =>
    FORBIDDEN_SOURCE_PATH_PATTERNS.some((pattern) => pattern.test(file))
  );
}

function findDeploySensitivePaths(changedFiles) {
  return changedFiles.filter((file) =>
    DEPLOY_SENSITIVE_PATH_PATTERNS.some((pattern) => pattern.test(file))
  );
}

function findPlaceholderAnalyticsPaths(rootDir) {
  return findMatchingContentPaths(rootDir, PLACEHOLDER_ANALYTICS_PATTERN);
}

function findForbiddenPublicRuntimePaths(rootDir) {
  return findMatchingContentPaths(rootDir, FORBIDDEN_PUBLIC_RUNTIME_PATTERN);
}

function findMatchingContentPaths(rootDir, pattern) {
  const matches = [];

  function walk(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }

      const content = fs.readFileSync(fullPath, "utf8");
      if (pattern.test(content)) {
        matches.push(fullPath);
      }
    }
  }

  walk(rootDir);
  return matches;
}

function findStandaloneShellMarkers(contents) {
  return findMarkerMatches(contents, STANDALONE_SHELL_MARKERS);
}

function findTemplateLeakMarkers(contents) {
  return findMarkerMatches(contents, TEMPLATE_LEAK_MARKERS);
}

module.exports = {
  findDeploySensitivePaths,
  findForbiddenSourcePaths,
  findMarkerMatches,
  findForbiddenPublicRuntimePaths,
  findMatchingContentPaths,
  findPlaceholderAnalyticsPaths,
  findTemplateLeakMarkers,
  findStandaloneShellMarkers,
  isProtectedPush,
  parsePushRefs
};
