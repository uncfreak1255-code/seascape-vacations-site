"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const {
  DEFAULT_HOST,
  DEFAULT_KEY,
  chooseSubmissionUrls,
  parseSitemapUrls,
  submitBatches
} = require("../../scripts/indexnow/lib");

function readChangedPublishPaths({ cachedRef, commitRef, publishDir, logger }) {
  if (!cachedRef || !commitRef || cachedRef === commitRef) return null;
  try {
    const out = execFileSync("git", ["diff", "--name-only", cachedRef, commitRef], {
      encoding: "utf8"
    });
    const names = out.split("\n").map((line) => line.trim()).filter(Boolean);
    // Prefer built HTML under the publish dir when present in the diff.
    // Source paths still help via normalizePublishPath in chooseSubmissionUrls.
    return names.map((name) => {
      if (name.startsWith("_site/")) return name;
      if (name.startsWith("src/") && (name.endsWith(".njk") || name.endsWith(".html") || name.endsWith(".md"))) {
        return name;
      }
      const published = path.join(publishDir, name.replace(/^src\//, "").replace(/\.(njk|md)$/i, ".html"));
      return fs.existsSync(published) ? published : name;
    });
  } catch (error) {
    logger.log(`[indexnow] changed-path diff unavailable: ${error.message}`);
    return null;
  }
}

async function runIndexNow({
  context,
  publishDir,
  cachedRef,
  commitRef,
  host = DEFAULT_HOST,
  key = DEFAULT_KEY,
  fetchImpl = globalThis.fetch,
  logger = console,
  now = Date.now()
}) {
  if (context !== "production") {
    logger.log(`[indexnow] skip: context is ${context || "unset"}`);
    return { skipped: true, reason: "non-production" };
  }

  const sitemapPath = path.join(publishDir, "sitemap.xml");
  if (!fs.existsSync(sitemapPath)) {
    logger.log(`[indexnow] skip: missing sitemap at ${sitemapPath}`);
    return { skipped: true, reason: "missing-sitemap" };
  }

  let sitemapEntries = [];
  try {
    sitemapEntries = parseSitemapUrls(fs.readFileSync(sitemapPath, "utf8"));
  } catch (error) {
    logger.log(`[indexnow] skip: could not read sitemap (${error.message})`);
    return { skipped: true, reason: "sitemap-read-error" };
  }

  const changedPaths = readChangedPublishPaths({ cachedRef, commitRef, publishDir, logger });
  const selection = chooseSubmissionUrls({
    sitemapEntries,
    changedPaths,
    now,
    host
  });

  logger.log(
    `[indexnow] strategy=${selection.strategy} candidates=${selection.urls.length} sitemap=${sitemapEntries.length}`
  );

  try {
    const result = await submitBatches({
      urlList: selection.urls,
      host,
      key,
      fetchImpl,
      logger
    });
    logger.log(
      `[indexnow] done: submitted=${result.submitted} batches=${result.batches} statuses=${result.statuses.join(",") || "none"}`
    );
    return { skipped: false, strategy: selection.strategy, ...result };
  } catch (error) {
    logger.log(`[indexnow] failed soft: ${error.message}`);
    return { skipped: false, ok: false, error: error.message };
  }
}

module.exports = {
  onSuccess: async ({ constants, utils }) => {
    const logger = utils && utils.status ? {
      log: (message) => {
        console.log(message);
        try {
          utils.status.show({ title: "IndexNow", summary: String(message).slice(0, 200) });
        } catch {
          // status reporting is best-effort
        }
      }
    } : console;

    try {
      await runIndexNow({
        context: process.env.CONTEXT,
        publishDir: constants.PUBLISH_DIR,
        cachedRef: process.env.CACHED_COMMIT_REF,
        commitRef: process.env.COMMIT_REF,
        logger
      });
    } catch (error) {
      // Never fail the deploy for IndexNow.
      console.log(`[indexnow] failed soft outside runner: ${error.message}`);
    }
  },
  runIndexNow,
  readChangedPublishPaths
};
