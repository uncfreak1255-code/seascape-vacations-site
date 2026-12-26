// Scratch-directory safety for the ablation tools. Nothing here deletes a path it
// did not create in the same process: a directory that already exists is a refusal.
const fs = require("fs");
const path = require("path");

// Creates one new leaf directory. Throws if it, or anything at that path, already exists.
function createExclusiveDir(dir) {
  const resolved = path.resolve(dir);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  try {
    fs.mkdirSync(resolved);
  } catch (error) {
    if (error.code === "EEXIST") {
      throw new Error(`refusing to reuse ${resolved}: it already exists. Pick a new directory or move the old one aside yourself.`);
    }
    throw error;
  }
  return resolved;
}

function assertAbsent(target) {
  if (fs.existsSync(target)) {
    throw new Error(`refusing to overwrite ${path.resolve(target)}: it already exists. Pick a new directory or move the old one aside yourself.`);
  }
}

module.exports = { assertAbsent, createExclusiveDir };
