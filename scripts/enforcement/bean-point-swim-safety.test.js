const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

// Three people drowned near Bean Point in August 2025 and the city posted current warnings.
// Pages must not describe its water as calm or invite anyone, children above all, to swim there.
const SRC = path.join(__dirname, "..", "..", "src");
const OTHER_BEACH = /\b(manatee|coquina|cortez|holmes|siesta|lido|bradenton) (public )?beach\b|\b(siesta key|coquina|beer can island|south lido)\b/i;
const INVITES = new RegExp([
  "\\b(calm(er|est)?|gentle|shallow)\\b[^.]{0,40}\\b(water|waters|gulf|surf|waves|shallows|wading|shallow|gentle)\\b",
  "\\b(water|waters|gulf|surf|waves)\\b[^.]{0,30}\\b(calm(er|est)?|gentle|shallow)\\b",
  "\\bwading\\b|\\bnervous swimmers?\\b|\\btoddlers?\\b",
  "\\bswim(ming)? (at(?! your own risk)|here|off)\\b",
  "\\b(great|good|safe|ideal|perfect|wonderful|best) for (swimming|a swim|(young |small |little )?(kids|children|families))\\b",
  "\\bswim with caution\\b",
].join("|"), "i");
const FORBIDS = /\b(not|never|don't)\b[^.]{0,25}\b(swim|swimming|calm|safe|toddlers?|kids|children|bean point)\b|\b(skip|avoid)\b|\bdangerous currents\b|\bcurrents are dangerous\b|\bcan look calm\b/i;

// When one sentence compares beaches, only the clause about Bean Point counts.
function invites(sentence) {
  if (/\?\W*$/.test(sentence)) return false;
  const text = /bean point/i.test(sentence) && OTHER_BEACH.test(sentence)
    ? sentence.split(/[,;]/).filter((clause) => /bean point/i.test(clause)).join(", ")
    : sentence;
  return INVITES.test(text) && !FORBIDS.test(sentence);
}

// Sentences are about Bean Point from the one that names it until another beach or heading takes over.
function offending(text, { lines = false } = {}) {
  const blocks = text
    .replace(/<(h\d)\b[^>]*>/gi, "\n\u0001")
    .replace(/<\/(p|li|td|h\d|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n");
  const found = [];
  let about = false;
  for (const block of blocks) {
    if (lines || block.startsWith("\u0001")) about = false;
    for (const sentence of block.split(/(?<=[.!?])\s+/)) {
      if (/bean point/i.test(sentence)) about = true;
      else if (OTHER_BEACH.test(sentence)) about = false;
      if (about && invites(sentence)) found.push(sentence);
    }
  }
  return found;
}

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return files(p);
    return /\.(html|njk|json|md|txt)$/.test(e.name) ? [p] : [];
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
  ]) assert.ok(offending(bad).length, bad);
});

test("the check allows warnings and calm scenery", () => {
  for (const ok of [
    "Bean Point: walk here, but do not swim. The water can look calm.",
    "Bean Point is a calm place to watch the sunset.",
    "Skip Bean Point with toddlers.",
    "Swim at Manatee or Coquina, not at Bean Point, where the currents are dangerous.",
    "Is Bean Point good for families?",
    "Bean Point signs read “Warning. Swim at Your Own Risk. No Lifeguards.”",
    "Bean Point is best for sunsets, Manatee Beach is the best for families.",
    "Walk at Bean Point. Beer Can Island is a sandbar. Shallow water, good shelling.",
    "Walk at Bean Point. Coquina Beach has shallow water.",
  ]) assert.deepEqual(offending(ok), [], ok);
});

test("no page invites swimmers into the water at Bean Point", () => {
  const found = files(SRC).flatMap((f) =>
    offending(fs.readFileSync(f, "utf8"), { lines: f.endsWith(".json") })
      .map((s) => `${path.relative(SRC, f)}: ${s.trim().slice(0, 260)}`));
  assert.deepEqual(found, []);
});
