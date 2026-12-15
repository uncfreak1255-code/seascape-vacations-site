"use strict";

const fs = require("node:fs");
const { createHash } = require("node:crypto");

// Netlify serves built files byte for byte, with one exception. In a form it
// collects (one with a form-name field) it rewrites the opening tag, dropping
// its own attributes, and fills in the reCAPTCHA box. Only those two parts are
// normalized. The live side does not normalize an unprocessed form, so a form
// Netlify never picked up, whose leads would be lost, does not match.
const FORM_RE = /<form\b[^>]*>[\s\S]*?<\/form>/gi;
const OPEN_TAG_RE = /^<form\b[^>]*>/i;
const FORM_NAME_RE = /<input\b[^>]*\bname=["']form-name["']/i;
const ATTRIBUTE_RE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const NETLIFY_ATTRIBUTES = new Set(["data-netlify", "netlify", "netlify-honeypot", "data-netlify-honeypot"]);
const EMPTY_RECAPTCHA = '<div data-netlify-recaptcha="true"></div>';
const FILLED_RECAPTCHA_RE = /<div><script src='https:\/\/www\.google\.com\/recaptcha\/api\.js'><\/script>\s*<div class='g-recaptcha' data-sitekey='[^']+'><\/div>\s*<noscript>[\s\S]*?<\/noscript>\s*<\/div>/g;
const RECAPTCHA = "[recaptcha]";

function attributes(openTag) {
  return [...openTag.replace(/^<form/i, "").replace(/>$/, "").matchAll(ATTRIBUTE_RE)]
    .map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare ?? ""])
    .sort(([a], [b]) => (a < b ? -1 : 1));
}

function builtForm(form) {
  const openTag = attributes(form.match(OPEN_TAG_RE)[0]);
  if (!openTag.some(([name]) => name === "data-netlify" || name === "netlify")) return form;
  if (!FORM_NAME_RE.test(form)) throw new Error("a form Netlify collects needs its own form-name field");
  const served = JSON.stringify(openTag.filter(([name]) => !NETLIFY_ATTRIBUTES.has(name)));
  return form.replace(OPEN_TAG_RE, () => served).replaceAll(EMPTY_RECAPTCHA, RECAPTCHA);
}

function liveForm(form) {
  if (!FORM_NAME_RE.test(form)) return form;
  const served = JSON.stringify(attributes(form.match(OPEN_TAG_RE)[0]));
  return form.replace(OPEN_TAG_RE, () => served).replace(FILLED_RECAPTCHA_RE, RECAPTCHA);
}

function hash(body) {
  return createHash("sha256").update(body).digest("hex").slice(0, 32);
}

module.exports = {
  builtFingerprint: (body) => hash(body.replace(FORM_RE, builtForm)),
  liveFingerprint: (body) => hash(body.replace(FORM_RE, liveForm)),
  // Identifies these rules, so a manifest written under other rules is reported
  // as that instead of as a site full of changed pages.
  FINGERPRINT_RULES: hash(fs.readFileSync(__filename, "utf8"))
};
