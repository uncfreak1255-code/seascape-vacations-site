#!/usr/bin/env node
// Puts a guest flow into a named state in a local browser and saves the evidence.
// The server, browser targets and network fixture are the e2e suite's own.

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { parseArgs } = require("node:util");

const projectRoot = path.resolve(__dirname, "..", "..");
const FLOWS = ["booking"];

class UsageError extends Error {}

/** Every state name guest.js can hand to renderBooking, in source order. */
function bookingStatesFromSource(source) {
  const states = new Set();
  for (const [, firstArgument] of source.matchAll(/renderBooking\(([^,]+),/g)) {
    for (const [, name] of firstArgument.matchAll(/'([a-z-]+)'/g)) states.add(name);
  }
  return [...states];
}

async function loadChoices() {
  // Otherwise the property data, here and in the build this starts, reads Hostaway's public calendar.
  process.env.SEASCAPE_DISABLE_PUBLIC_AVAILABILITY = "1";
  const [{ bookingRecipes }, { default: config }] = await Promise.all([
    import("../../tests/e2e/booking-states.ts"),
    import("../../e2e.config.ts"),
  ]);
  const properties = await require("../../src/_data/properties")();
  const source = fs.readFileSync(path.join(projectRoot, "src/assets/js/guest.js"), "utf8");
  return {
    config,
    homes: properties.map(({ slug, guests }) => ({ slug, guests })),
    states: bookingStatesFromSource(source).map((name) => ({ name, how: bookingRecipes[name]?.how })),
    devices: config.targets.map(({ name }) => ({ name: name.replace(/-chromium$/, "").replace(/^mobile$/, "phone"), target: name })),
  };
}

function helpText() {
  return `Put the booking flow on a home's page into a named state and save the evidence.

Usage:
  npm run drive -- booking --home <home> --state <state> --device <device>
  npm run drive -- --list

Example:
  npm run drive -- booking --home blue-house --state booked --device phone

Options:
  --home <home>      home page to open
  --state <state>    booking state to reach; --list says what each one means
  --device <device>  phone or desktop
  --out-dir <path>   evidence folder (default: artifacts/drive/booking-<home>-<state>-<device>)
  --skip-build       reuse _site from the last build; without it the site is rebuilt first
  --list             print the valid homes, states and devices
  --help             print this text

Evidence, replaced on each run:
  screenshot.png     one screen: the booking panel on desktop, the top of the page
                     with the bottom booking bar on a phone
  receipt.json       state reached, the page's message and whether this device
                     displays it, checkout or listing link, every booking button
                     and where it sits, analytics events with their values,
                     requests blocked, checkout requests (always empty), commit

Some states look the same on a phone, because the page does not display the
message there. The receipt, not the picture, proves which state was reached.
"Visible" means displayed somewhere on the page, not only in the screenshot.

Exit codes: 0 reached the state, 1 did not (the output names the state reached), 2 bad arguments.

Everything is local and simulated: the clock is fixed at 2026-10-04, availability
answers are invented, other sites are blocked, and no booking button is pressed.
Price quotes are not simulated, so an open stay reports its quote as unavailable.
A checkout link exists only in the open state; elsewhere the page's hidden
booking link holds the home's listing page, or nothing.
A run takes about 20 seconds, or 10 with --skip-build. Run one at a time per
working copy: each run rebuilds and serves the same _site.`;
}

function listText({ homes, states, devices }) {
  const width = Math.max(...[...homes.map((home) => home.slug), ...states.map((state) => state.name)].map((name) => name.length)) + 2;
  return [
    "Homes (--home)",
    ...homes.map(({ slug, guests }) => `  ${slug.padEnd(width)}sleeps ${guests}`),
    "", "Booking states (--state)",
    ...states.map(({ name, how }) => `  ${name.padEnd(width)}${how || "no recipe yet: add one in tests/e2e/booking-states.ts"}`),
    "", "Devices (--device)",
    ...devices.map(({ name }) => `  ${name}`),
  ].join("\n");
}

function readOptions(argv) {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        home: { type: "string" }, state: { type: "string" }, device: { type: "string" },
        "out-dir": { type: "string" }, "skip-build": { type: "boolean" },
        list: { type: "boolean" }, help: { type: "boolean", short: "h" },
      },
    });
    return { ...values, flow: positionals };
  } catch (error) {
    throw new UsageError(error.message);
  }
}

function checkOptions(options, { homes, states, devices }) {
  const problems = [];
  if (options.flow.length !== 1 || !FLOWS.includes(options.flow[0])) {
    problems.push(`flow: ${options.flow.length ? `"${options.flow.join(" ")}" is not valid` : "missing"}. Valid: ${FLOWS.join(", ")}`);
  }
  const check = (name, valid) => {
    if (!valid.includes(options[name])) {
      problems.push(`--${name}: ${options[name] ? `"${options[name]}" is not valid` : "missing"}. Valid: ${valid.join(", ")}`);
    }
  };
  check("home", homes.map((home) => home.slug));
  check("state", states.filter((state) => state.how).map((state) => state.name));
  check("device", devices.map((device) => device.name));
  if (problems.length) throw new UsageError(problems.join("\n"));
}

function build() {
  console.log("[drive] building the site, then opening the page (about 20 seconds)");
  const result = spawnSync(process.execPath, ["scripts/enforcement/build-site.js"], { cwd: projectRoot, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`site build failed\n${`${result.stdout}${result.stderr}`.slice(-4000)}`);
}

function git(...args) {
  return spawnSync("git", args, { cwd: projectRoot, encoding: "utf8" }).stdout.trim();
}

/** What the terminal says about a run, and its exit code. */
function report(receipt) {
  const { requested_state: wanted, reached_state: reached, home, device } = receipt;
  const ok = reached === wanted;
  const buttons = receipt.booking_buttons.filter((item) => item.visible);
  const events = receipt.analytics_events.map(({ event, availability_result: availability, quote_status: quote }) => (
    availability || quote ? `${event} (${availability || quote})` : event
  ));
  const noCheckout = receipt.listing_link ? `none; hidden link holds the listing page ${receipt.listing_link}` : "none";
  return {
    code: ok ? 0 : 1,
    text: [
      ok ? `[drive] reached "${wanted}" on ${home} (${device})`
        : `[drive] NOT REACHED: asked for "${wanted}" on ${home} (${device}), page reached "${reached}"`,
      `  message (simulated answer${receipt.message_visible ? "" : "; not displayed on this device"}): ${receipt.message}`,
      ...buttons.map(({ where, text, href }) => `  visible button, ${where}: "${text}"${href ? ` -> ${href}` : ""}`),
      `  checkout link: ${receipt.checkout_link || noCheckout}`,
      `  analytics events: ${events.join(", ") || "none"}`,
      `  blocked requests: ${receipt.blocked_requests.join(", ") || "none attempted"}`,
    ].join("\n"),
  };
}

async function drive(options, { config, homes, devices }) {
  const { home: slug, state, device } = options;
  const outDir = path.resolve(projectRoot, options["out-dir"] || `artifacts/drive/booking-${slug}-${state}-${device}`);
  const screenshotPath = path.join(outDir, "screenshot.png");
  const receiptPath = path.join(outDir, "receipt.json");
  fs.mkdirSync(outDir, { recursive: true });
  // An earlier run's evidence must not outlive a run that fails.
  for (const file of [screenshotPath, receiptPath]) fs.rmSync(file, { force: true });

  if (!options["skip-build"]) build();
  else if (!fs.existsSync(path.join(projectRoot, "_site"))) throw new UsageError("--skip-build needs a built _site; run without it once");

  process.env.E2E_TELEMETRY_DISABLED = "1";
  const { openHost } = await import("e2e/runner");
  const { driveBooking, readBooking } = await import("../../tests/e2e/booking-states.ts");
  const { createNetworkState, installFixtureClock, installLocalOnlyRoutes } = await import("../../tests/e2e/site-flows-network.ts");

  const interrupt = new AbortController();
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => interrupt.abort());

  const network = createNetworkState();
  const host = await openHost({
    cwd: projectRoot, config, signal: interrupt.signal,
    target: devices.find((item) => item.name === device).target,
  });
  let session;
  let release = () => {};
  let receipt;
  try {
    session = await host.openSession({ name: `drive booking ${slug} ${state}`, signal: interrupt.signal });
    const { app, browser } = session.fixtures;
    await installFixtureClock(browser);
    await installLocalOnlyRoutes(browser, network);
    const maxGuests = homes.find((home) => home.slug === slug).guests;
    const driven = await driveBooking({ app, browser }, network, { home: slug, maxGuests, state });
    release = driven.release;
    // Desktop keeps the booking panel below the first screen; a phone shows its bottom bar instead.
    await browser.evaluate(() => {
      const panel = document.querySelector(".g-booking");
      if (panel?.getClientRects().length) panel.scrollIntoView({ block: "center", behavior: "instant" });
    });
    fs.copyFileSync(await app.screenshot(state), screenshotPath);
    // Read after the screenshot, so a page that moved on meanwhile is caught.
    const evidence = await readBooking(browser);
    receipt = {
      flow: "booking", home: slug, device, path: driven.path,
      requested_state: state,
      reached_state: evidence.reached,
      message: evidence.message,
      message_visible: evidence.messageVisible,
      checkout_link: evidence.checkoutLink,
      listing_link: evidence.listingLink,
      booking_buttons: evidence.controls,
      analytics_events: evidence.events,
      blocked_requests: network.blockedExternalRequests,
      checkout_requests: network.checkoutRequests,
      simulated: "availability answers, clock (2026-10-04) and checkout; not live data",
      commit: git("rev-parse", "HEAD"),
      uncommitted_changes: git("status", "--porcelain") !== "",
      built: options["skip-build"] ? "reused an existing _site, which may be older than the source" : "this run",
    };
    fs.writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);
  } finally {
    release();
    await session?.close();
    await host.close();
  }

  const show = (file) => path.relative(process.cwd(), file);
  const { code, text } = report(receipt);
  console.log(text);
  console.log(`  evidence: ${show(screenshotPath)}, ${show(receiptPath)}`);
  return code;
}

async function main(argv) {
  const options = readOptions(argv);
  if (options.help || !argv.length) {
    console.log(helpText());
    return options.help ? 0 : 2;
  }
  const choices = await loadChoices();
  if (options.list) {
    console.log(listText(choices));
    return 0;
  }
  checkOptions(options, choices);
  return drive(options, choices);
}

if (require.main === module) {
  main(process.argv.slice(2)).then(
    (code) => { process.exitCode = code; },
    (error) => {
      const usage = error instanceof UsageError;
      console.error(`[drive] ${error instanceof Error ? error.message : error}`);
      if (usage) console.error("Run `npm run drive -- --list` for every valid value, or --help.");
      process.exitCode = usage ? 2 : 1;
    },
  );
}

module.exports = { bookingStatesFromSource, checkOptions, listText, loadChoices, report };
