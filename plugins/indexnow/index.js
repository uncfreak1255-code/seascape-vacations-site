"use strict";

const { runIndexNow } = require("./runner");

// Netlify only accepts plugin event names as exports from this file.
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
  }
};
