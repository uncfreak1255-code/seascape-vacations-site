// Phrase lists for the content lint that live outside content-voice.test.js so that
// file stays under the size gate. content-voice.test.js applies both to reader copy.

// Funnel mechanics, page meta-commentary and owner shorthand written as reader copy.
const READER_PHRASE_PATTERNS = [
  /\bfastest path into direct dates\b/i,
  /\bmove straight from comparison into live availability\b/i,
  /\bfilter by fit\b/i,
  /\bjump into direct dates\b/i,
  /\bwith the tradeoff stated clearly\b/i,
  /\bwithout pretending every stay is on-island\b/i,
  /\binstead of assuming the collection disappeared\b/i,
  /\bshort booking windows?\b/i,
  /\brouted through\b/i,
  /\bOTA drag\b/i,
  /\brate power\b/i,
  /\bfee stack\b/i
];

const SECTION_B_HARDBLOCK_PATTERNS = [
  /\bbest of both worlds\b/i,
  /\bthe term ["“][^"”]+["”] captures\b/i,
  /\bnothing says\b/i,
  /\bpicture (?:this|yourself)\b/i,
  /\bthe result\?\b/i,
  /\bthere(?:'|’)s nothing (?:better|quite like)\b/i
];

module.exports = { READER_PHRASE_PATTERNS, SECTION_B_HARDBLOCK_PATTERNS };
