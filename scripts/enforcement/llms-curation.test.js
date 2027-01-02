"use strict";

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "..", "..");
const llms = fs.readFileSync(path.join(projectRoot, "src", "llms.txt"), "utf8");

test("llms.txt keeps decision-stage owner pages and catalog hubs without dumping every stay", () => {
  for (const url of [
    "https://seascape-vacations.com/properties/",
    "https://seascape-vacations.com/stays/",
    "https://seascape-vacations.com/property-management/vacation-rental-management-fees-florida/",
    "https://seascape-vacations.com/property-management/switch-vacation-rental-management-company/",
    "https://seascape-vacations.com/property-management/vacation-rental-management-siesta-key/",
    "https://seascape-vacations.com/property-management/vacation-rental-management-longboat-key/"
  ]) {
    assert.equal(llms.includes(url), true, `llms.txt missing ${url}`);
  }

  const whyTrust = llms.split("## Why Trust Seascape")[1] || "";
  assert.match(whyTrust, /local operator in the Bradenton-Sarasota corridor/i);
  assert.equal(
    /^\s*-\s+(?!\[)/m.test(whyTrust),
    false,
    "Why Trust Seascape must not use plain bullets"
  );
  assert.doesNotMatch(whyTrust, /[—–;]/);

  const staysSection = llms.split("## Vacation Rental Search Pages")[1]?.split("## Optional")[0] || "";
  const stayLinks = Array.from(
    staysSection.matchAll(/\[[^\]]+\]\((https:\/\/seascape-vacations\.com\/stays\/[^)]*)\)/g),
    (match) => match[1]
  );
  assert.ok(stayLinks.includes("https://seascape-vacations.com/stays/"));
  assert.ok(
    stayLinks.length <= 9,
    `Vacation Rental Search Pages should stay curated, found ${stayLinks.length} stay links`
  );
});
