const fs = require("node:fs");
const path = require("node:path");

// Generated output may be cleared only under its dedicated directory. Reject
// symlinked path components before any removal or writes.
function validateGeneratedOutputPath(root, boundary, output, { allowBoundary = false } = {}) {
  const base = path.resolve(root, boundary);
  const target = path.resolve(root, output);
  const relative = path.relative(base, target);
  if ((!relative && !allowBoundary) || relative === ".." ||
      relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
    throw new Error(`Output must ${allowBoundary ? "be inside or equal to" : "be inside"} ${base}; got ${target}`);
  }
  const parts = path.relative(path.resolve(root), target).split(path.sep);
  let current = path.resolve(root);
  for (const part of parts) {
    current = path.join(current, part);
    try {
      const stat = fs.lstatSync(current);
      if (stat.isSymbolicLink() || !stat.isDirectory()) {
        throw new Error(`Output path must contain only directories, without symlinks: ${current}`);
      }
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  return target;
}

module.exports = { validateGeneratedOutputPath };
