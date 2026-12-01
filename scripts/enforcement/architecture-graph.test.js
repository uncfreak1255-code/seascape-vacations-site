const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { dependencyGraph, firstCycle } = require("./architecture-graph");

test("the scanner finds a transitive cycle and ignores import-shaped strings", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "site-graph-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q"], { cwd: root });
  fs.writeFileSync(path.join(root, "package.json"), '{"scripts":{}}');
  fs.writeFileSync(path.join(root, "app.js"), 'require("./left"); require("./right");');
  fs.writeFileSync(path.join(root, "left.js"), 'require("./leaf");');
  fs.writeFileSync(path.join(root, "right.js"), 'require("./leaf");');
  const leaf = path.join(root, "leaf.js");
  fs.writeFileSync(leaf, "module.exports = 'require(\"./left\")';");
  fs.mkdirSync(path.join(root, "scripts"));
  fs.writeFileSync(path.join(root, "scripts/check.js"), "");
  fs.writeFileSync(path.join(root, "scripts/check.sh"), "echo 'Usage: scripts/check.sh'\nnode scripts/check.js\n");
  execFileSync("git", ["add", "--", "."], { cwd: root });

  const { graph } = dependencyGraph(root);
  assert.deepEqual(graph["scripts/check.sh"], ["scripts/check.js"]);
  assert.equal(firstCycle(graph, ["app.js"]), null);
  fs.writeFileSync(leaf, 'export * from "./left.js";');
  assert.deepEqual(firstCycle(dependencyGraph(root).graph, ["app.js"]), ["left.js", "leaf.js", "left.js"]);
});

test("application and template dependencies stay acyclic and functions stay independent of build tools", () => {
  const { graph, dynamic, unresolved, unparsed } = dependencyGraph(path.resolve(__dirname, "../.."));
  const app = Object.keys(graph).filter(file => /^(netlify\/functions\/|scripts\/(booking|cache)\/|src\/|eleventy\.config\.js$)/.test(file));
  assert.ok(app.includes("netlify/functions/booking-availability.js"));
  assert.ok(graph["netlify/functions/booking-availability.js"].includes("scripts/booking/stay-availability.js"));
  assert.ok(graph["src/_includes/layouts/guest.njk"].includes("src/_includes/partials/guest-header.njk"));
  for (const file of app) assert.equal(unparsed[file], undefined, file);
  assert.equal(firstCycle(graph, app), null);

  const pending = app.filter(file => file.startsWith("netlify/functions/"));
  const visited = new Set();
  for (const file of pending) {
    if (visited.has(file)) continue;
    visited.add(file);
    assert.doesNotMatch(file, /^(scripts\/enforcement\/|tests\/|src\/_includes\/)/);
    assert.equal(unparsed[file], undefined, file);
    assert.equal(unresolved[file], undefined, `Unresolved local imports in ${file}`);
    assert.equal(dynamic[file], undefined, `Computed module load in ${file} needs a traceable dependency`);
    pending.push(...(graph[file] || []));
  }
});
