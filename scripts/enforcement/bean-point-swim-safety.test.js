const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

// Swimmers drowned at Bean Point in August 2025 and the city posted current warnings.
// Guides must not describe it as calm, gentle or good for children to swim.
const SRC = path.join(__dirname, "..", "..", "src");
const INVITES = /\b(calm(est)?|gentle|shallow|wading|toddlers?|nervous swimmers?|perfect for (kids|children|families)|great for (kids|children|families)|wonderful for families)\b/i;
const WARNS = /\b(not to swim|do not (plan to )?swim|don't swim|dangerous currents|not for a swim|not at Bean Point)\b/i;

function offending(text) {
  return text
    .replace(/<\/(p|li|td|h\d|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .flatMap((block) => {
      if (!/bean point/i.test(block) || WARNS.test(block)) return [];
      const parts = block.split(/(?<=[.!?])\s+/);
      return parts.filter((s, i) => INVITES.test(s) && /bean point/i.test(`${parts[i - 1] || ""} ${s}`));
    });
}

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return files(p);
    return /\.(html|njk|json|md|txt)$/.test(e.name) ? [p] : [];
  });
}

test("the check catches the wording that was live in December 2026", () => {
  for (const bad of [
    "Bean Point is wonderful for families. The calm waters are shallow and gentle.",
    "<li><strong>Coquina Beach and Bean Point</strong> — typically the calmest water in the area.</li>",
  ]) assert.ok(offending(bad).length, bad);
  assert.deepEqual(offending("Bean Point: walk here, but do not swim. The water can look calm."), []);
});

test("no page invites swimmers into the water at Bean Point", () => {
  const found = files(SRC).flatMap((f) =>
    offending(fs.readFileSync(f, "utf8")).map((s) => `${path.relative(SRC, f)}: ${s.trim().slice(0, 200)}`));
  assert.deepEqual(found, []);
});
