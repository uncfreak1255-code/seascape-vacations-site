const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

// Three people drowned near Bean Point in August 2025 and the city posted current warnings.
// Pages must not describe its water as calm or invite anyone, children above all, to swim there.
const SRC = path.join(__dirname, "..", "..", "src");
const BEAN_POINT = /\bbean point\b|\bswim[^.]*\bnorth(ern)? tip of (anna maria|ami|the island)\b/i;
const OTHER_BEACH = /\b(manatee|coquina|cortez|holmes|siesta|lido|bradenton) (public )?beach\b|\b(siesta key|coquina|beer can island|south lido)\b/i;
const INVITES = new RegExp([
  "\\b(calm(er|est)?|gentle|shallow)\\b[^.]{0,40}\\b(water|waters|gulf|surf|waves|shallows|wading|shallow|gentle|clear)\\b",
  "\\b(water|waters|gulf|surf|waves)\\b[^.]{0,30}\\b(calm(er|est)?|gentle|shallow)\\b",
  "\\b(is|stays|usually) (very |usually |always )?(calm|gentle|shallow|safe)(?=[.!,]|$)",
  "\\bwading\\b|\\bnervous swimmers?\\b|\\btoddlers?\\b|\\bbean point is family-friendly\\b",
  "\\bswim(ming)? (at(?! your own risk)|here|off)\\b",
  "\\b(place|spot|beach) (to|for) (swim|a swim|swimming|a dip)\\b|\\bswimming (spot|hole|beach)\\b|\\b(take|enjoy|have) a (dip|swim)\\b",
  "\\b(great|good|safe|ideal|perfect|wonderful|best) for (swimming|a swim|(young |small |little )?(kids|children|families))\\b",
  "\\bswim with caution\\b",
].join("|"), "i");
// Only wording that warns about this water excuses a sentence; a stray "never" or "skip" does not.
const FORBIDS = /\b(not|never|don't|do not)( \w+){0,2} (swim|swimming|calm|safe|wade)\b|\bnot (at |for )?(bean point|toddlers?|kids|children|swimming)\b|\b(skip|avoid) (bean point|swimming)\b|\bout of the water\b|\b(is|are) dangerous\b|\bdangerous currents\b|\btoo strong\b|\bcan look calm\b/i;
const QUESTION = /^\W*("question": ")?(is|are|can|could|should|does|do|what|which|where|how)\b.*\?\W*$/i;

// When one sentence compares beaches, only the clause about Bean Point counts.
function invites(sentence) {
  if (QUESTION.test(sentence.trim())) return false;
  const text = BEAN_POINT.test(sentence) && OTHER_BEACH.test(sentence)
    ? sentence.split(/[,;]/).filter((clause) => BEAN_POINT.test(clause)).join(", ")
    : sentence;
  return INVITES.test(text) && !FORBIDS.test(sentence);
}

// Sentences are about Bean Point from the one that names it until another beach takes over or a
// heading starts a new section. A subheading stays inside the section, a table row is one block,
// and a JSON answer belongs to the question on the line above it.
function offending(text, { lines = false } = {}) {
  const blocks = text
    .replace(/&nbsp;/gi, " ")
    .replace(/<h(\d)\b[^>]*>/gi, "\n\u0001$1")
    .replace(/<(li|p)\b[^>]*>\s*<(strong|b)\b[^>]*>/gi, "\n\u0002")
    .replace(/<\/t[dh]>\s*/gi, ", ")
    .replace(/<\/(p|li|h\d|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n");
  const found = [];
  let about = false;
  let sectionLevel = 9;
  let inSection = false;
  for (const block of blocks) {
    const level = block.startsWith("\u0001") ? Number(block[1]) : 0;
    if (level && level <= sectionLevel) {
      about = false;
      sectionLevel = level;
      inSection = BEAN_POINT.test(block.slice(2));
    }
    // Outside a Bean Point section, a bold label such as a restaurant name starts a new topic.
    if (block.startsWith("\u0002") && !inSection) about = false;
    if (lines && !/^\s*"answer":/.test(block)) about = false;
    for (const sentence of block.replace(/^(\u0001\d|\u0002)/, "").split(/(?<=[.!?])\s+/)) {
      if (BEAN_POINT.test(sentence)) about = true;
      else if (OTHER_BEACH.test(sentence)) about = false;
      if (about && invites(sentence)) found.push(sentence);
    }
  }
  return found;
}

// Guide copy also lives in src/_data/*.js. Neighboring strings on a line are read as one sentence,
// so a fact such as ['Best for', 'swimming'] is seen whole.
const DATA = path.join(SRC, "_data");
function check(name, text) {
  if (name.endsWith(".js")) return offending(text.replace(/(['"`]),[ \t]*\[?\1/g, " "));
  return offending(text, { lines: name.endsWith(".json") });
}

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return files(p);
    return /\.(html|njk|json|md|txt)$/.test(e.name) || (e.name.endsWith(".js") && dir.startsWith(DATA)) ? [p] : [];
  });
}

test("the check catches invitations to swim at Bean Point", () => {
  for (const bad of [
    "Bean Point is wonderful for families. The calm waters are shallow and gentle.",
    "<li><strong>Coquina Beach and Bean Point</strong> — typically the calmest water in the area.</li>",
    "<h2>Bean Point</h2><p>It is undeveloped.</p><p>At low tide you get shallow wading pools perfect for kids.</p>",
    "Bean Point is great for swimming.",
    "Take the kids swimming at Bean Point.",
    "Swim at Bean Point at low tide.",
    "Bean Point is safe for children.",
    "Bean Point has calm and shallow water. City signs warn of dangerous currents.",
    "Red flag means swim with caution at Bean Point.",
    "Bean Point is calm.",
    "Bean Point is a great place to swim.",
    "Bean Point is our favorite swimming spot.",
    "Enjoy a dip at Bean Point.",
    "Bean Point is family-friendly.",
    "You can swim at the north tip of Anna Maria Island.",
    "<tr><td>Bean Point</td><td>Calm, clear</td></tr>",
    "Skip the crowds and swim at Bean Point.",
    "Never a bad day to swim at Bean Point.",
    "Bean Point is great for swimming, right?",
    "<h2>Bean Point</h2><h3>Swimming</h3><p>The water is calm and shallow.</p>",
    "<h2>Bean Point</h2><ul><li><strong>Water:</strong> calm and shallow water.</li></ul>",
    "Bean&nbsp;Point is great for swimming.",
  ]) assert.ok(offending(bad).length, bad);
});

test("the check allows warnings and calm scenery", () => {
  for (const ok of [
    "Bean Point: walk here, but do not swim. The water can look calm.",
    "Bean Point is a calm place to watch the sunset.",
    "Skip Bean Point with toddlers.",
    "Swimming at Bean Point is dangerous.",
    "<p>Watch the sunset at Bean Point.</p><li><strong>The Waterfront Restaurant</strong> has bay views. Great for families.</li>",
    "Keep toddlers out of the water at Bean Point.",
    "Bean Point currents are too strong to swim, even when the water looks calm.",
    "<h2>Bean Point</h2><p>Walk here.</p><h2>Where to swim</h2><p>The water is calm and shallow.</p>",
    "Swim at Manatee or Coquina, not at Bean Point, where the currents are dangerous.",
    "Is Bean Point good for families?",
    "Bean Point signs read “Warning. Swim at Your Own Risk. No Lifeguards.”",
    "Bean Point is best for sunsets, Manatee Beach is the best for families.",
    "Walk at Bean Point. Beer Can Island is a sandbar. Shallow water, good shelling.",
    "Walk at Bean Point. Coquina Beach has shallow water.",
  ]) assert.deepEqual(offending(ok), [], ok);
});

test("a JSON answer is checked against the question above it", () => {
  const json = '"question": "Is Bean Point good for families?",\n"answer": "Yes. The water is calm."\n"other": "The water is calm."';
  assert.equal(offending(json, { lines: true }).length, 1);
});

// Telling a reader where to park at Bean Point sends them to its water, so the same FAQ answer has to
// carry the warning. An answer is a "text" or "answer" string, or the paragraph under a question heading.
const PARKS_THERE = /\bbean point\b[^.!?]*\bpark(ing)?\b|\bpark(ing)?\b[^.!?]*\bbean point\b/i;
const WARNS = /\bdo not (plan to )?swim at bean point\b/i;
function parkingWithoutWarning(text) {
  const plain = text.replace(/\\"/g, '"');
  const answers = [
    ...[...plain.matchAll(/"(?:text|answer)":\s*"([^"]*)"/g)].map((m) => m[1]),
    ...[...plain.matchAll(/<h[2-6]\b[^>]*>[^<]*\?<\/h[2-6]>\s*((?:<p\b[^>]*>[\s\S]*?<\/p>\s*)+)/gi)].map((m) => m[1].replace(/<[^>]+>/g, "")),
  ];
  return answers.filter((a) => PARKS_THERE.test(a) && !WARNS.test(a));
}

test("an FAQ answer about parking at Bean Point carries the swim warning", () => {
  const bare = "Bean Point has limited street parking.";
  const warned = `${bare} Do not swim at Bean Point, where the currents are dangerous.`;
  for (const wrap of [(a) => `<h3>Is there free parking?</h3>\n<p>${a}</p>`, (a) => `{"text": "${a}"}`, (a) => `{\\"text\\": \\"${a}\\"}`, (a) => `"answer": "${a}"`]) {
    assert.equal(parkingWithoutWarning(wrap(bare)).length, 1, wrap(bare));
    assert.deepEqual(parkingWithoutWarning(wrap(warned)), []);
  }
  // These answers on two other pages predate this rule. Remove each one when its page gets the warning.
  const known = ["_data/seoPages.json: Our nearest properties are 15", "guides/bradenton-vs-sarasota-beaches/index.html: Bean Point at the northern tip"];
  const found = files(SRC).flatMap((f) => parkingWithoutWarning(fs.readFileSync(f, "utf8")).map((a) => `${path.relative(SRC, f)}: ${a}`));
  assert.deepEqual(found.filter((a) => !known.some((k) => a.startsWith(k))), []);
});

test("guide copy in src/_data is read, and a bad sentence there is caught", () => {
  const guide = path.join(DATA, "beachDays.js");
  assert.ok(files(SRC).includes(guide));
  const copy = fs.readFileSync(guide, "utf8");
  const swap = (from, to) => { assert.ok(copy.includes(from), from); return check(guide, copy.replace(from, to)); };
  assert.ok(swap("Come for the light and the shells.", "The water is calm and shallow.").length);
  assert.ok(swap("Do not swim at Bean Point.", "Bean Point is great for swimming.").length);
  assert.ok(swap("['Bring', 'Everything. There are", "['Best for', 'swimming'], ['Bring', 'Everything. There are").length);
});

test("no page invites swimmers into the water at Bean Point", () => {
  const found = files(SRC).flatMap((f) =>
    check(f, fs.readFileSync(f, "utf8"))
      .map((s) => `${path.relative(SRC, f)}: ${s.trim().slice(0, 260)}`));
  assert.deepEqual(found, []);
});
