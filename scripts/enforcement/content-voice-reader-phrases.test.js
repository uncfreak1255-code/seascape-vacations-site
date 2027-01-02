const test = require("node:test");
const assert = require("node:assert/strict");
const { READER_PHRASE_PATTERNS } = require("./content-voice-reader-phrases");

// content-voice.test.js spreads READER_PHRASE_PATTERNS into its banned-phrase list, so a
// match here fails `npm run lint:content` for any changed public copy.
const BANNED = [
  "fastest path into direct dates",
  "move straight from comparison into live availability",
  "filter by fit",
  "jump into direct dates",
  "with the tradeoff stated clearly",
  "without pretending every stay is on-island",
  "instead of assuming the collection disappeared",
  "short booking window",
  "routed through",
  "OTA drag",
  "rate power",
  "fee stack",
  "cleaner handoffs",
  "a hand-off plan",
  "a nearby water proxy"
];

test("each funnel-mechanics, meta-commentary and owner shorthand phrase is banned", () => {
  for (const phrase of BANNED) {
    const sentence = `Guests get ${phrase} here.`;
    assert.ok(READER_PHRASE_PATTERNS.some((pattern) => pattern.test(sentence)), `expected "${phrase}" to be banned`);
  }
});

test("ordinary guest copy is not caught", () => {
  const sentence = "Book this week for the best dates, and bring the whole family through the front gate.";
  assert.deepEqual(READER_PHRASE_PATTERNS.filter((pattern) => pattern.test(sentence)), []);
});
