// Fails a release range that edits a page still settling after a published SEO
// change, unless a commit in the range carries a "Settle-Override: <reason>"
// trailer. Rankings take weeks to respond, so a second edit inside the window
// makes the first one impossible to evaluate. The ledger is read at the range
// base, so the PR that ships a change and adds its entry is not blocked.
// Fact-fix liveChecks live in LIVE_CHECKS_PATH; this gate does not read them.
const { spawnSync } = require("child_process");
const { logRangeFor } = require("./assertion-removal-gate");

const LEDGER_PATH = "docs/status/page-ledger.json";
const LIVE_CHECKS_PATH = "docs/status/page-ledger-live-checks.json";
const TRAILER_PATTERN = /^Settle-Override:\s*\S.*$/im;
const DAY_MS = 24 * 60 * 60 * 1000;

function git(args, cwd, env) {
  return spawnSync("git", args, { cwd, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function capture(args, cwd, env) {
  const result = git(args, cwd, env);
  if (result.status !== 0) {
    throw new Error(result.stderr || `git ${args.join(" ")} failed`);
  }
  return result.stdout;
}

// Holds come from the base side of the range: its tip (holds added to the target
// branch after this branch was cut) and the merge-base. The head's own ledger is
// never read, so an entry added by the shipping PR does not block that PR.
function baseRevsFor(range, cwd, env) {
  const value = String(range || "").trim();
  let left;
  let right;
  if (value.includes("...")) {
    [left, right] = value.split("...");
  } else if (value.includes("..")) {
    [left, right] = value.split("..");
  } else {
    left = value;
  }
  left = left || "HEAD";
  const mergeBase = capture(["merge-base", left, right || "HEAD"], cwd, env).trim();
  return [...new Set([left, mergeBase])];
}

function readLedgerAt(rev, cwd, env) {
  const result = git(["show", `${rev}:${LEDGER_PATH}`], cwd, env);
  if (result.status !== 0) {
    return { settleDays: 0, pages: [] };
  }
  const ledger = JSON.parse(result.stdout);
  if (!ledger.verdictsFile) {
    return ledger;
  }
  // Closed rows keep holding their sources until their settle window ends.
  const closed = JSON.parse(capture(["show", `${rev}:${ledger.verdictsFile}`], cwd, env));
  if (!Array.isArray(closed.pages)) {
    throw new Error(`${ledger.verdictsFile}: pages array is required`);
  }
  return { ...ledger, pages: [...(ledger.pages || []), ...closed.pages] };
}

function settlingEntries(ledger, now) {
  const settleDays = Number(ledger.settleDays) || 0;
  return (ledger.pages || [])
    // An entry recorded before publication has no shipped date yet and holds nothing.
    .filter((entry) => entry.shipped !== undefined && entry.shipped !== null && entry.shipped !== "")
    .map((entry) => {
      const shipped = Date.parse(`${entry.shipped}T00:00:00Z`);
      if (Number.isNaN(shipped)) {
        throw new Error(`${LEDGER_PATH}: ${entry.route} has an invalid shipped date "${entry.shipped}"`);
      }
      return { ...entry, until: new Date(shipped + settleDays * DAY_MS) };
    })
    .filter((entry) => now < entry.until);
}

// ledgerRevs: extra revisions whose ledger holds also apply, such as the target
// branch when range starts at an older merge base.
function assertNoSettlingPageEdits({
  range,
  ledgerRevs = [],
  cwd = process.cwd(),
  env = process.env,
  now = new Date()
} = {}) {
  if (!range) {
    throw new Error("page settle gate requires a non-empty range");
  }

  const seen = new Set();
  const settling = [...new Set([...baseRevsFor(range, cwd, env), ...ledgerRevs])]
    .flatMap((rev) => settlingEntries(readLedgerAt(rev, cwd, env), now))
    .filter((entry) => {
      const key = `${entry.route}|${entry.shipped}`;
      return seen.has(key) ? false : seen.add(key);
    });
  if (settling.length === 0) {
    return { status: "passed", touched: [] };
  }

  const changed = new Set(
    capture(["diff", "--name-only", "--no-renames", range], cwd, env).split("\n").filter(Boolean)
  );
  const touched = settling.filter((entry) => (entry.sources || []).some((source) => changed.has(source)));
  if (touched.length === 0) {
    return { status: "passed", touched: [] };
  }

  const messages = capture(["log", "--format=%B", logRangeFor(range)], cwd, env);
  if (TRAILER_PATTERN.test(messages)) {
    return { status: "acknowledged", touched: touched.map((entry) => entry.route) };
  }

  const lines = touched.map(
    (entry) =>
      `- ${entry.route} (PR #${entry.pr}, shipped ${entry.shipped}) settles until ${entry.until
        .toISOString()
        .slice(0, 10)}`
  );
  throw new Error(
    [
      "This range edits pages still settling after a published SEO change:",
      ...lines,
      "Wait for the window to end, or, for a real break (wrong fact, broken page, a rescue the",
      'readback supports), add a commit trailer "Settle-Override: <reason>" and say so in the PR body.',
    ].join("\n")
  );
}

module.exports = {
  LEDGER_PATH,
  LIVE_CHECKS_PATH,
  assertNoSettlingPageEdits,
  baseRevsFor,
  settlingEntries,
};
