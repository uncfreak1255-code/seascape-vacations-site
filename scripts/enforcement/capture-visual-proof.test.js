"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "capture-visual-proof.js"), "utf8");

test("visual proof still captures every money route on desktop and mobile", () => {
  assert.match(source, /moneyRoutes/);
  assert.match(source, /projectName: "desktop-chromium"/);
  assert.match(source, /projectName: "mobile-chromium"/);
  assert.match(source, /viewport: \{ width: 1440, height: 900 \}/);
  assert.match(source, /devices\["Pixel 5"\]/);
  assert.match(source, /fullPage: true/);
  assert.match(source, /Promise\.all\(/);
});

test("visual proof refuses an unknown argument instead of capturing nothing", () => {
  const { spawnSync } = require("node:child_process");
  const result = spawnSync(process.execPath, [path.join(__dirname, "capture-visual-proof.js"), "--nope"], {
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown argument: --nope/);
});
