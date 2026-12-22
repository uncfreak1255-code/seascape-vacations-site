const fs = require("fs");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");

// Netlify applies the first rule whose source path matches, so a catch-all
// placed above specific rules silently wins. This walks src/_redirects in order.
function parseRules(source) {
  return source
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [from, to] = line.split(/\s+/);
      return { from, to };
    });
}

function matches(from, requestPath) {
  const pattern = from
    .split("/")
    .map((segment) => {
      if (segment === "*") return ".*";
      if (segment.startsWith(":")) return "[^/]+";
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return new RegExp(`^${pattern}/?$`).test(requestPath);
}

function firstTarget(rules, requestPath) {
  const rule = rules.find((candidate) => matches(candidate.from, requestPath));
  return rule ? rule.to : null;
}

test("old /destinations/<town> URLs reach their town guide, not the guides hub", () => {
  const rules = parseRules(fs.readFileSync(path.join(projectRoot, "src", "_redirects"), "utf8"));
  const expected = {
    "siesta-key": "/guides/siesta-key-area-guide/",
    sarasota: "/guides/sarasota-area-guide/",
    bradenton: "/guides/bradenton-area-guide/",
    "anna-maria-island": "/guides/anna-maria-island-area-guide/"
  };

  for (const [town, target] of Object.entries(expected)) {
    for (const requestPath of [`/destinations/${town}`, `/destinations/${town}/`, `/destinations/${town}/beaches/`]) {
      assert.equal(firstTarget(rules, requestPath), target, `${requestPath} should redirect to ${target}`);
    }
  }
});

test("unknown /destinations URLs still fall back to the guides hub", () => {
  const rules = parseRules(fs.readFileSync(path.join(projectRoot, "src", "_redirects"), "utf8"));
  for (const requestPath of ["/destinations", "/destinations/", "/destinations/longboat-key/"]) {
    assert.equal(firstTarget(rules, requestPath), "/guides/", `${requestPath} should redirect to /guides/`);
  }
});
