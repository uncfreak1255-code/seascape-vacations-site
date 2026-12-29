const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const suite = /^(?:scripts\/(?:live|enforcement|fonts|recovery|evals|perf)\/[^/]+\.test\.js|tests\/(?:visual\/.+\.spec\.js|e2e\/.+\.e2e\.ts))$/;
const page = /^src\/(?!_|assets\/).+\.(?:njk|html|md|11ty\.js)$/i;
const script = /^src\/assets\/.+\.[cm]?[jt]s$/;
const endpoint = /^netlify\/functions\/(?!_).+\.[cm]?[jt]s$/;
const catalogs = new Set(["src/_data/seoPages.json", "src/_data/properties-fallback.json"]);

function routes(contents) {
  if (!contents) return [];
  const data = JSON.parse(contents);
  if (Array.isArray(data)) return data.map(home => "/properties/" + home.slug + "/");
  return Object.entries(data).flatMap(([group, pages]) =>
    pages.map(item => (group === "owner" ? "/property-management/" : "/stays/") + item.slug + "/"));
}

function interactions(text) {
  const counts = new Map();
  const pattern = /<(button|form|select|textarea|dialog|input)\b|\.addEventListener\s*\(\s*['"]([\w:-]+)['"]|\.createElement\s*\(\s*['"](button|form|select|textarea|dialog|input)['"]\s*\)|\bon(click|submit|change|input)\s*=/gi;
  const visible = text.replace(/<!--[\s\S]*?-->|\{#[\s\S]*?#\}/g, "");
  for (const [, tag, event, created, handler] of visible.matchAll(pattern)) {
    const key = event || handler ? "event:" + (event || handler) : (tag || created).toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function needsTest({ file, before, after }) {
  if (before === null && (page.test(file) || script.test(file) || endpoint.test(file))) return true;
  if (!/^src\/.+\.(?:html|njk|md|[cm]?[jt]s)$/.test(file)) return false;
  const old = interactions(before || "");
  return [...interactions(after)].some(([key, count]) => count > (old.get(key) || 0));
}

function observedAssertion(line) {
  const call = line.match(/^(?:await\s+)?(expect(?:\.poll)?|assert(?:\.\w+)?)\s*\(\s*(.*)/);
  if (!call) return false;
  const [, method, operand] = call;
  if (method.startsWith("expect") && !/\)\s*\.(?:not\.)?to[A-Z]\w*\s*\(/.test(operand)) return false;
  return /^(?:await\s+)?!*(?!true\b|false\b|null\b|undefined\b|NaN\b)[A-Za-z_$]/.test(operand);
}

function assertions(text) {
  const result = new Map();
  const code = text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const block of code.split(/(?=^[ \t]*(?:test|it)\s*[.(])/m)) {
    const title = block.match(/^\s*test\s*\(\s*["'\x60]([^"'\x60]+)["'\x60]\s*,/);
    if (!title || /\b(?:test\.skip|test\.fixme|(?:todo|skip)\s*:)/.test(block)) continue;
    const lines = block.slice(title[0].length).split("\n").map(line => line.trim()).filter(observedAssertion);
    if (lines.length) result.set(title[1], lines);
  }
  return result;
}

function exercises(line, key, change, testFile) {
  if (change) {
    for (const [, name] of line.matchAll(/\b(?:require|import)\(\s*["'](\.[^"']+)["']\s*\)/g)) {
      const target = path.posix.join(path.posix.dirname(testFile), name);
      if (target === key || target + ".js" === key) return true;
    }
  }
  if (!/\b(?:locator|getBy\w+|toHaveURL|toHaveText|toContainText|toHaveAttribute|querySelector|includes)\s*\(/.test(line)) return false;
  for (const [, literal] of line.matchAll(/["'\x60]([^"'\x60]+)["'\x60]/g)) {
    if (!change) {
      if (literal === key || literal.endsWith(key)) return true;
      continue;
    }
    const token = literal.replace(/^[.#]/, "").replace(/^\[([\w-]+)\]$/, "$1");
    if (token.length >= 3 && change.after.split(token).length > (change.before || "").split(token).length) return true;
  }
  return false;
}

function missingTests(changes) {
  const required = new Map();
  for (const change of changes) {
    if (catalogs.has(change.file)) {
      const known = new Set(routes(change.before));
      for (const route of routes(change.after)) if (!known.has(route)) required.set(route, null);
    } else if (needsTest(change)) required.set(change.file, change);
  }
  for (const { file, before, after } of changes.filter(change => suite.test(change.file))) {
    const old = assertions(before || "");
    const prior = new Set([...old.values()].flat());
    for (const [title, checks] of assertions(after)) {
      const previous = old.has(title) ? new Set(old.get(title)) : prior;
      for (const key of title.split(/\s+/)) {
        if (!required.has(key)) continue;
        if (checks.some(line => !previous.has(line) && exercises(line, key, required.get(key), file))) {
          required.delete(key);
        }
      }
    }
  }
  return [...required.keys()];
}

function assertFeatureTests(range, cwd = process.cwd()) {
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const [left, separator, right] = range.split(/(\.{2,3})/);
  const base = separator === "..." ? git("merge-base", left, right).trim() : left;
  const names = git("diff", "--no-renames", "--name-status", "-z", "--diff-filter=AM", range,
    "--", "src", "netlify/functions", "scripts", "tests").split("\0");
  const changes = [];
  for (let i = 0; i < names.length - 1; i += 2) {
    const file = names[i + 1];
    if (!suite.test(file) && !endpoint.test(file) && !catalogs.has(file) && !/^src\/.+\.(?:html|njk|md|[cm]?[jt]s)$/.test(file)) continue;
    changes.push({ file, before: names[i] === "A" ? null : git("show", base + ":" + file),
      after: right ? git("show", right + ":" + file) : fs.readFileSync(path.join(cwd, file), "utf8") });
  }
  const missing = missingTests(changes);
  if (missing.length) throw new Error("New Site behavior needs a changed assertion. Name each path in its test title and assert its selector, text, route or module (docs/process/site-rule-proof.md):\n" + missing.join("\n"));
}

module.exports = { assertFeatureTests, missingTests };
