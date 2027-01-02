"use strict";

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { ALWAYS_SCANNED_PUBLIC_COPY_PATH_PATTERNS } = require("./content-voice-paths");
const { extractReaderSurfaceText } = require("./content-voice-reader-surface");
const { SITEWIDE_BANNED_WORD_PATTERNS } = require("./content-voice-reader-phrases");
const { readerVisibleSeoText } = require("./reader-visible-seo-text");
const seoPages = require("../../src/_data/seoPages.json");

const projectRoot = path.resolve(__dirname, "..", "..");

function bannedWords(text) {
  return SITEWIDE_BANNED_WORD_PATTERNS.map((pattern) => text.match(pattern)?.[0]).filter(Boolean);
}

test("no public page source uses a sitewide banned word", () => {
  const files = fs
    .readdirSync(path.join(projectRoot, "src"), { recursive: true })
    .map((file) => path.posix.join("src", file.split(path.sep).join("/")))
    .filter((file) => ALWAYS_SCANNED_PUBLIC_COPY_PATH_PATTERNS.some((pattern) => pattern.test(file)));
  assert.ok(files.length > 40, `expected the public page sources, found ${files.length}`);

  const violations = files.flatMap((file) =>
    bannedWords(extractReaderSurfaceText(fs.readFileSync(path.join(projectRoot, file), "utf8"))).map(
      (word) => `${file}: "${word}"`
    )
  );
  assert.deepEqual(violations, []);
});

test("no seoPages entry uses a sitewide banned word", () => {
  // Search descriptions are measured on their own schedule (page-ledger.json), so a
  // page-level `description` is left to the change that owns it.
  const entries = Object.values(seoPages).filter(Array.isArray).flat();
  assert.ok(entries.length > 40, `expected the stay and owner entries, found ${entries.length}`);

  const violations = entries.flatMap(({ description, ...entry }) =>
    bannedWords(readerVisibleSeoText(entry)).map((word) => `${entry.slug}: "${word}"`)
  );
  assert.deepEqual(violations, []);
});

test("the sitewide check catches a planted word", () => {
  assert.deepEqual(bannedWords(extractReaderSurfaceText("<p>That means local handoffs.</p>")), ["handoffs"]);
  assert.deepEqual(bannedWords(extractReaderSurfaceText("<p>A nearby water proxy.</p>")), ["proxy"]);
  assert.deepEqual(bannedWords(extractReaderSurfaceText('<a data-weekly-handoff href="/">Book</a>')), []);
});
