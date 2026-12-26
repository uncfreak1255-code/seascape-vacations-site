"use strict";

// Warning-only For Sawyer body check. Missing or empty input warns.
// CI always exits 0.

const HEADING_RE = /^(?:#{1,3}\s+|\*\*)?For Sawyer(?:\*\*)?\s*$/i;
const WHAT_RE = /^(?:[-*]\s+)?(?:\*\*)?What(?:\*\*)?\s*[:\u2014-]/i;
const RISK_RE = /^(?:[-*]\s+)?(?:\*\*)?Risk(?:\*\*)?\s*[:\u2014-]/i;
const YOU_RE = /^(?:[-*]\s+)?(?:\*\*)?You(?:\*\*)?\s*[:\u2014-]/i;

function stripLead(body) {
  let text = String(body || "").replace(/^\uFEFF/, "");
  for (;;) {
    const next = text
      .replace(/^\s+/, "")
      .replace(/^<!--[\s\S]*?-->\s*/, "");
    if (next === text) break;
    text = next;
  }
  return text;
}

function inspectBody(body) {
  const text = stripLead(body);
  if (!text) {
    return { ok: false, reason: "PR body is empty" };
  }
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!HEADING_RE.test(lines[0] || "")) {
    return { ok: false, reason: "PR body does not start with a For Sawyer block" };
  }
  const window = lines.slice(1, 8);
  const missing = [];
  if (!window.some((line) => WHAT_RE.test(line))) missing.push("What");
  if (!window.some((line) => RISK_RE.test(line))) missing.push("Risk");
  if (!window.some((line) => YOU_RE.test(line))) missing.push("You");
  if (missing.length) {
    return { ok: false, reason: `For Sawyer block is missing ${missing.join(", ")}` };
  }
  return { ok: true, reason: "For Sawyer block is present" };
}

function readEventBody(env = process.env) {
  if (typeof env.PR_BODY === "string") return env.PR_BODY;
  const eventPath = env.GITHUB_EVENT_PATH;
  if (!eventPath) return "";
  const fs = require("node:fs");
  const event = JSON.parse(fs.readFileSync(eventPath, "utf8"));
  return event?.pull_request?.body || "";
}

function main(env = process.env, stdout = process.stdout) {
  let result;
  try {
    result = inspectBody(readEventBody(env));
  } catch (error) {
    result = { ok: false, reason: `Could not read the PR body: ${error.message}` };
  }
  if (result.ok) {
    stdout.write(`pr-for-sawyer: ${result.reason}.\n`);
  } else {
    stdout.write(`::warning title=For Sawyer::${result.reason}. This check does not block merge.\n`);
    stdout.write(`pr-for-sawyer: WARN: ${result.reason}.\n`);
  }
  return 0;
}

if (require.main === module) {
  process.exitCode = main();
}

module.exports = { inspectBody, stripLead, main };
