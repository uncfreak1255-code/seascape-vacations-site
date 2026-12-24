"use strict";

const getProperties = require("./properties");
const seoPages = require("./seoPages.json");
const { resolveSeoPagesProofStats } = require("../../scripts/enforcement/home-count-word");

// Owner landers paginate this collection so catalogHomeCount proofStats resolve
// at build time. seoPages.json stays the authored source and keeps the token.
module.exports = async function ownerPages() {
  const catalog = await getProperties();
  return resolveSeoPagesProofStats({ owner: seoPages.owner || [] }, catalog).owner;
};
