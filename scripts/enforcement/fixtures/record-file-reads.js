// Preloaded by design-sync-stale.test.js: appends every file the process reads or copies to READS_LOG.
const fs = require("fs");
const path = require("path");
const append = fs.appendFileSync;
const note = (file) => { if (typeof file === "string") append(process.env.READS_LOG, `${path.resolve(file)}\n`); };
for (const name of ["readFileSync", "copyFileSync"]) {
  const original = fs[name];
  fs[name] = (file, ...rest) => { note(file); return original(file, ...rest); };
}
