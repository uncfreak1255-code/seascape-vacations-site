"use strict";

const {execFileSync} = require("node:child_process");
const fs = require("node:fs");

function checkIssue(files, text) {
  if (!files.some(file => /^(?:scripts\/booking|netlify\/functions|src\/assets\/js)\/(?:dockside|catalog)-quote\.m?js$|^scripts\/live\/(?:stay-price.*|verify-pricing\.js)$/.test(file))) return;
  const closes = /\b(?:clos(?:e[sd]?|ing)|fix(?:es|ed)?|resolv(?:e[sd]?|ing))\b:?\s*(?:(?:[\w.-]+\/[\w.-]+)?#\d+|https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+)/i;
  if (closes.test(text)) throw new Error("Use Refs #123 for pricing issues. Attach all eight live checkout results before closing.");
}

if (require.main === module) {
  const pr = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")).pull_request;
  const git = (...args) => execFileSync("git", args, {encoding:"utf8"});
  const files = git("diff", "--name-only", "-z", "--no-renames", process.env.RANGE).split("\0");
  const messages = git("log", "--format=%B", pr.base.sha + ".." + pr.head.sha);
  checkIssue(files, [pr.title, pr.body, messages].join("\n"));
}
module.exports = {checkIssue};
