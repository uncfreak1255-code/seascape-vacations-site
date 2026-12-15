"use strict";

const { createHash } = require("node:crypto");

// Netlify serves built files byte for byte, except that it rewrites each
// detected form: attribute order and quoting change, its own attributes are
// removed, and a reCAPTCHA widget and hidden form-name field are added. A form
// is compared by its attributes, its fields' attributes and its visible text.
// Everything outside a form is compared byte for byte.
const FORM_RE = /<form\b[^>]*>[\s\S]*?<\/form>/gi;
const ATTRIBUTE_RE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const NETLIFY_FIELDS = new Set(["form-name", "g-recaptcha-response"]);

function attributes(tag) {
  const inner = tag.replace(/^<[a-z]+/i, "").replace(/\/?>$/, "");
  return [...inner.matchAll(ATTRIBUTE_RE)]
    .map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare ?? ""])
    .filter(([name]) => !name.includes("netlify"))
    .sort(([a], [b]) => (a < b ? -1 : 1));
}

function canonicalForm(form) {
  const markup = form.replace(/<(script|noscript|style)\b[\s\S]*?<\/\1>/gi, "");
  const openTag = markup.match(/^<form\b[^>]*>/i)[0];
  const fields = (markup.match(/<(?:input|select|option|textarea|button|a)\b[^>]*>/gi) || [])
    .map(attributes)
    .filter((field) => !field.some(([name, value]) => name === "name" && NETLIFY_FIELDS.has(value)));
  const text = markup.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return JSON.stringify([attributes(openTag), fields, text]);
}

function fingerprint(body) {
  return createHash("sha256").update(String(body).replace(FORM_RE, canonicalForm)).digest("hex").slice(0, 32);
}

module.exports = { canonicalForm, fingerprint };
