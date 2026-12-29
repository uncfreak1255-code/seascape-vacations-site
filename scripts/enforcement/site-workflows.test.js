"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const yaml = require("js-yaml");

const directory = path.resolve(__dirname, "../../.github/workflows");
function workflow(file) {
  return yaml.load(fs.readFileSync(path.join(directory, file), "utf8"), { filename: file });
}

test("production batches main at 09:05 UTC with manual dispatch as the only other trigger", () => {
  const publish = workflow("publish-production.yml");
  assert.deepEqual(Object.keys(publish.on).sort(), ["schedule", "workflow_dispatch"]);
  assert.deepEqual(publish.on.schedule, [{ cron: "5 9 * * *" }]);
  const job = publish.jobs.publish;
  const checkout = job.steps.find(step => step.uses?.startsWith("actions/checkout@"));
  assert.equal(checkout.with.ref, "main");
  const commands = job.steps.map(step => step.run || "").join("\n");
  assert.match(commands, /^\s*main_sha="\$\(git rev-parse origin\/main\)"\s*$/m);
  assert.match(commands, /^\s*git push origin "\$main_sha:refs\/heads\/production"\s*$/m);
});
