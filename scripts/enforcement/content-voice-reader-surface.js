"use strict";

// Shared reader-surface extraction for content-voice. JSON-LD script bodies are
// machine markup, not visitor-facing copy, so schema-only edits stay out of the
// public-content brief gate.

function normalizeVisibleText(source) {
  return source
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/\{#[\s\S]*?#\}/g, " ")
    .replace(/\{%[\s\S]*?%\}/g, " ")
    .replace(/\{\{[\s\S]*?\}\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeJavaScriptString(value) {
  return value
    .replace(/\\n/g, " ")
    .replace(/\\(["'`\\])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function extractJavaScriptStrings(source) {
  const patterns = [
    /"((?:\\.|[^"\\])*)"/g,
    /'((?:\\.|[^'\\])*)'/g,
    /`((?:\\.|[^`\\])*)`/g
  ];

  return patterns
    .flatMap((pattern) =>
      Array.from(source.matchAll(pattern), (match) => decodeJavaScriptString(match[1]))
    )
    .filter(Boolean);
}

function extractScriptGeneratedReaderCopy(source) {
  const scriptBodies = Array.from(
    source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi),
    (match) => {
      const attrs = match[1] || "";
      if (/\btype\s*=\s*(["'])application\/ld\+json\1/i.test(attrs)) {
        return "";
      }
      return match[2];
    }
  ).filter(Boolean);

  return scriptBodies.flatMap(extractJavaScriptStrings).join(" ");
}

function extractComponentGeneratedReaderCopy(source) {
  const componentExpressions = Array.from(
    source.matchAll(/\{\{([\s\S]*?)\}\}/g),
    (match) => match[1]
  );

  return componentExpressions.flatMap(extractJavaScriptStrings).join(" ");
}

function extractReaderSurfaceText(source) {
  return [
    normalizeVisibleText(source),
    extractScriptGeneratedReaderCopy(source),
    extractComponentGeneratedReaderCopy(source)
  ]
    .filter(Boolean)
    .join(" ");
}

module.exports = {
  decodeJavaScriptString,
  extractComponentGeneratedReaderCopy,
  extractJavaScriptStrings,
  extractReaderSurfaceText,
  extractScriptGeneratedReaderCopy,
  normalizeVisibleText
};
