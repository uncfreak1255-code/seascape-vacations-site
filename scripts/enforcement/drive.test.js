const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { bookingStatesFromSource, listText, loadChoices, report } = require("./drive");

const projectRoot = path.resolve(__dirname, "..", "..");
const read = (file) => fs.readFileSync(path.join(projectRoot, file), "utf8");
const run = (...args) => spawnSync(process.execPath, ["scripts/enforcement/drive.js", ...args], { cwd: projectRoot, encoding: "utf8" });
const firstWords = (text, heading) => text.split(`${heading}\n`)[1].split("\n\n")[0].trimEnd().split("\n").map((line) => line.trim().split(/\s+/)[0]);

test("drive --list names exactly the homes, booking states and devices the source has", async () => {
  const result = run("--list");
  assert.equal(result.status, 0, result.stderr);

  // Each side comes from a different file than the one drive.js reads.
  const pages = fs.readdirSync(path.join(projectRoot, "src/properties"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  assert.deepEqual(firstWords(result.stdout, "Homes (--home)").sort(), pages.sort());

  const tableStates = read("docs/architecture/state-machines.md")
    .match(/## 2\. Property booking[\s\S]*?States: ([^,]+),/)[1].replace(/\s/g, "").split("/");
  assert.deepEqual(firstWords(result.stdout, "Booking states (--state)").sort(), tableStates.sort());
  assert.doesNotMatch(result.stdout, /no recipe yet/, "a booking state in guest.js has no recipe in tests/e2e/booking-states.ts");

  const targets = [...read("e2e.config.ts").matchAll(/name: "(desktop|mobile)-chromium"/g)].map(([, name]) => (name === "mobile" ? "phone" : name));
  assert.deepEqual(firstWords(result.stdout, "Devices (--device)"), targets);
});

test("a booking state added to guest.js appears in the list, and recipes name no state guest.js lacks", async () => {
  const source = `${read("src/assets/js/guest.js")}\nrenderBooking(late?'waitlisted':'booked','x');`;
  const states = bookingStatesFromSource(source);
  assert.ok(states.includes("waitlisted"));

  const choices = await loadChoices();
  const text = listText({ ...choices, states: [...choices.states, { name: "waitlisted" }] });
  assert.match(text, /waitlisted\s+no recipe yet/);

  const { bookingRecipes } = await import("../../tests/e2e/booking-states.ts");
  assert.deepEqual(Object.keys(bookingRecipes).sort(), choices.states.map((state) => state.name).sort());
});

test("drive exits 1 and names the state reached when it is not the one asked for", () => {
  const receipt = { home: "blue-house", device: "phone", requested_state: "booked", booking_buttons: [], analytics_events: [], blocked_requests: [] };
  assert.equal(report({ ...receipt, reached_state: "booked" }).code, 0);
  for (const reached of ["open", null]) {
    const { code, text } = report({ ...receipt, reached_state: reached });
    assert.equal(code, 1);
    assert.match(text, new RegExp(`NOT REACHED: asked for "booked".*page reached "${reached}"`));
  }
});

test("drive --list opens no outside connection, even where the build would read the public calendar", () => {
  const trap = "const net=require('node:net');const real=net.Socket.prototype.connect;net.Socket.prototype.connect=function(...a){process.stderr.write('OUTBOUND '+JSON.stringify(a[0])+'\\n');return real.apply(this,a)};";
  const env = { ...process.env, NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(`import{createRequire}from"node:module";const require=createRequire("file:///");${trap}`)}` };
  delete env.GITHUB_ACTIONS;
  delete env.SEASCAPE_DISABLE_PUBLIC_AVAILABILITY;
  const list = spawnSync(process.execPath, ["scripts/enforcement/drive.js", "--list"], { cwd: projectRoot, encoding: "utf8", env });
  assert.equal(list.status, 0, list.stderr);
  assert.doesNotMatch(list.stderr, /OUTBOUND/);

  // The trap itself has to work, or the line above proves nothing.
  const control = spawnSync(process.execPath, ["-e", "require('node:net').connect(9,'127.0.0.1').on('error',()=>{})"], { encoding: "utf8", env });
  assert.match(control.stderr, /OUTBOUND/);
});

test("the proof:visual help names its --route option", () => {
  const result = spawnSync(process.execPath, ["scripts/enforcement/capture-visual-proof.js", "--help"], { cwd: projectRoot, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /--route/);
});

test("bad drive arguments exit 2 and list the valid values", () => {
  const result = run("booking", "--home", "blue-hose", "--state", "sold");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--home: "blue-hose" is not valid\. Valid: .*blue-house/);
  assert.match(result.stderr, /--state: "sold" is not valid\. Valid: .*booked/);
  assert.match(result.stderr, /--device: missing\. Valid: desktop, phone/);
  assert.equal(run("booking", "--colour", "red").status, 2);
  assert.equal(run("checkout", "--home", "blue-house", "--state", "open", "--device", "phone").status, 2);
});
