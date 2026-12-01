// Analyze source without running a module, including Netlify handlers and CLIs.
const { parse } = require("acorn");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");
const { execFileSync } = require("node:child_process");
const { createRequire, stripTypeScriptTypes } = require("node:module");

function imports(source, filename) {
  const refs = [];
  const provides = new Set();
  const uses = new Set();
  const dynamic = [];
  const browserName = (node) => node?.type === "MemberExpression" && node.object.name === "window"
    && /^Seascape[A-Z]/.test(node.property.name || "") && !node.computed ? node.property.name : null;
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (filename.startsWith("src/assets/js/")) {
      const name = browserName(node);
      if (name) uses.add(name);
      if (node.type === "AssignmentExpression" && node.operator === "=" && browserName(node.left)) {
        provides.add(browserName(node.left));
      }
    }
    let specifier;
    if (node.type === "CallExpression" && node.callee.type === "Identifier" && node.callee.name === "require") {
      specifier = node.arguments[0];
    } else if (["ImportDeclaration", "ImportExpression", "ExportAllDeclaration", "ExportNamedDeclaration"].includes(node.type)) {
      specifier = node.source;
    }
    if (specifier) {
      if (typeof specifier.value === "string") refs.push(specifier.value);
      else if (specifier.type === "TemplateLiteral" && !specifier.expressions.length) refs.push(specifier.quasis[0].value.cooked);
      else dynamic.push(node.loc.start.line);
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child?.type) visit(child);
    }
  }
  const js = filename.endsWith(".ts") ? stripTypeScriptTypes(source) : source;
  visit(parse(js, { ecmaVersion: "latest", sourceType: "module", locations: true, allowReturnOutsideFunction: true }));
  return { refs: [...new Set(refs)].sort(), dynamic, provides, uses };
}

// Shell steps have variable expansion and conditionals. Record only references
// that match a tracked script path or an actual npm command.
function commandDependencies(command, tracked, scripts) {
  const deps = new Set();
  for (const match of command.matchAll(/(?:^|[\s"'])(?:\.\/)?(scripts\/[\w./*-]+)/g)) {
    const pattern = match[1];
    if (tracked.has(pattern)) deps.add(pattern);
    else if (pattern.includes("*")) {
      for (const file of tracked) if (path.matchesGlob(file, pattern)) deps.add(file);
    }
  }
  for (const [, name] of command.matchAll(/\bnpm (?:run(?: --silent)? )?([\w:-]+)/g)) {
    if (Object.hasOwn(scripts, name)) deps.add("npm:" + name);
  }
  return [...deps].sort();
}

function resolveLocalImport(ref, file, root, tracked, resolve) {
  try {
    const target = path.relative(root, resolve(ref));
    return tracked.has(target) ? target : null;
  } catch {
    const ts = path.normalize(path.join(path.dirname(file), ref + ".ts"));
    return file.endsWith(".ts") && tracked.has(ts) ? ts : null;
  }
}

function templateDependencies(source, file, tracked, deps, dynamic, unresolved) {
  for (const match of source.matchAll(/{%-?\s*(?:include|extends|from|import)\s+([^\s"'%][^%]*?)\s*-?%}/g)) {
    (dynamic[file] ??= []).push(source.slice(0, match.index).split("\n").length);
  }
  for (const match of source.matchAll(/{%-?\s*(?:include|extends|from|import)\s+["']([^"']+)["']|^layout:\s*["']?([\w./-]+)/gm)) {
    const target = "src/_includes/" + (match[1] || match[2]);
    if (tracked.has(target)) deps.add(target);
    else (unresolved[file] ??= []).push(target);
  }
  for (const match of source.matchAll(/(?:src|href)=["']\/(assets\/js\/[^"'?#]+\.js|css\/[^"'?#]+\.css)\b/g)) {
    if (tracked.has("src/" + match[1])) deps.add("src/" + match[1]);
  }
}

function dependencyGraph(root) {
  root = fs.realpathSync(root);
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
  const tracked = new Set(files);
  const graph = {};
  const external = {};
  const unresolved = {};
  const unparsed = {};
  const scripts = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).scripts;
  for (const [name, cmd] of Object.entries(scripts)) {
    const deps = commandDependencies(cmd, tracked, scripts);
    for (const hook of ["pre" + name, "post" + name]) {
      if (Object.hasOwn(scripts, hook)) deps.push("npm:" + hook);
    }
    graph["npm:" + name] = deps;
  }
  const dynamic = {};
  const providers = new Map();
  const browserUses = new Map();
  for (const file of files) {
    const filename = path.join(root, file);
    if (!fs.existsSync(filename)) continue;
    const js = /\.(?:[cm]?js|ts)$/.test(file);
    const template = file.startsWith("src/") && /\.(?:njk|html|css)$/.test(file);
    if (file.startsWith(".github/workflows/") && /\.ya?ml$/.test(file)) {
      const workflow = yaml.load(fs.readFileSync(path.join(root, file), "utf8"));
      const commands = Object.values(workflow.jobs || {}).flatMap(job => (job.steps || []).map(step => step.run || ""));
      graph[file] = commandDependencies(commands.join("\n"), tracked, scripts);
      continue;
    }
    if (file.endsWith(".sh") || file.startsWith(".githooks/") || file === "scripts/design/codex-seascape-design") {
      const commands = fs.readFileSync(filename, "utf8").split("\n")
        .filter(line => /^\s*(?:exec\s+)?(?:node\s|bash\s|sh\s|python3?\s|npm\s|(?:\.\/)?scripts\/)/.test(line));
      graph[file] = commandDependencies(commands.join("\n"), tracked, scripts);
      continue;
    }
    if (file.endsWith(".py")) {
      const deps = new Set();
      const source = fs.readFileSync(filename, "utf8");
      for (const [, name] of source.matchAll(/^\s*(?:from|import)\s+([\w.]+)/gm)) {
        const target = path.join(path.dirname(file), name.replaceAll(".", "/") + ".py");
        if (tracked.has(target)) deps.add(target);
      }
      graph[file] = [...deps].sort();
      continue;
    }
    if (!js && !template) continue;
    const source = fs.readFileSync(filename, "utf8");
    const deps = new Set();
    if (js) {
      let result;
      try {
        result = imports(source, file);
      } catch (error) {
        unparsed[file] = error.message;
        graph[file] = [];
        continue;
      }
      for (const name of result.provides) {
        if (!providers.has(name)) providers.set(name, []);
        providers.get(name).push(file);
      }
      if (result.uses.size) browserUses.set(file, result.uses);
      if (result.dynamic.length) dynamic[file] = result.dynamic;
      const resolve = createRequire(filename).resolve;
      for (const ref of result.refs) {
        if (!ref.startsWith(".")) {
          (external[file] ??= []).push(ref);
          continue;
        }
        const target = resolveLocalImport(ref, file, root, tracked, resolve);
        if (target) deps.add(target);
        else (unresolved[file] ??= []).push(ref);
      }
    } else {
      templateDependencies(source, file, tracked, deps, dynamic, unresolved);
    }
    graph[file] = [...deps].sort();
  }
  for (const [file, names] of browserUses) {
    const deps = new Set(graph[file]);
    for (const name of names) {
      for (const provider of providers.get(name) || []) if (provider !== file) deps.add(provider);
    }
    graph[file] = [...deps].sort();
  }
  return { trackedFiles: files, graph, external, dynamic, unresolved, unparsed };
}

// Follow all transitive imports from the selected roots, including shared helpers.
function firstCycle(graph, roots) {
  const seen = new Set();
  const active = new Set();
  const stack = [];
  function trace(file) {
    if (active.has(file)) return [...stack.slice(stack.indexOf(file)), file];
    if (seen.has(file)) return null;
    seen.add(file);
    active.add(file);
    stack.push(file);
    for (const next of graph[file] || []) {
      const cycle = trace(next);
      if (cycle) return cycle;
    }
    stack.pop();
    active.delete(file);
    return null;
  }
  for (const file of roots) {
    const cycle = trace(file);
    if (cycle) return cycle;
  }
  return null;
}

if (require.main === module) {
  process.stdout.write(JSON.stringify(dependencyGraph(process.cwd()), null, 2) + "\n");
}
module.exports = { dependencyGraph, firstCycle };
