"use strict";

// Warning-only overlap detector. Compares changed paths across open PRs and
// never treats a hit as a merge failure. CI always exits 0.

const COMMENT_MARKER = "<!-- seascape-pr-file-overlap -->";
const LOCKFILE_NAMES = new Set([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "composer.lock",
  "Gemfile.lock",
  "poetry.lock",
  "Cargo.lock",
  "go.sum",
]);

function basename(filePath) {
  const parts = String(filePath).split("/");
  return parts[parts.length - 1];
}

function isLockfile(filePath) {
  return LOCKFILE_NAMES.has(basename(filePath));
}

function isDependabot(pr) {
  const login = pr?.user?.login || pr?.author || "";
  return login === "dependabot[bot]" || login === "dependabot";
}

function isEligible(pr) {
  return Boolean(pr) && pr.draft !== true && !isDependabot(pr) && pr.state !== "closed";
}

function changedPaths(files) {
  const paths = new Set();
  for (const file of files || []) {
    if (typeof file === "string") {
      paths.add(file);
      continue;
    }
    if (file?.filename) paths.add(file.filename);
    if (file?.previous_filename) paths.add(file.previous_filename);
  }
  return paths;
}

function meaningfulOverlap(pathsA, pathsB) {
  const overlap = [];
  for (const filePath of pathsA) {
    if (pathsB.has(filePath) && !isLockfile(filePath)) overlap.push(filePath);
  }
  return overlap.sort();
}

function findOverlaps(subject, others) {
  if (!isEligible(subject)) return [];
  const subjectPaths = changedPaths(subject.files);
  const hits = [];
  for (const other of others || []) {
    if (!other || other.number === subject.number || !isEligible(other)) continue;
    const files = meaningfulOverlap(subjectPaths, changedPaths(other.files));
    if (files.length === 0) continue;
    hits.push({
      number: other.number,
      title: other.title || "",
      html_url: other.html_url || other.url || "",
      files,
    });
  }
  hits.sort((a, b) => a.number - b.number);
  return hits;
}

function formatComment(prNumber, overlaps) {
  const lines = [
    COMMENT_MARKER,
    "## Open PR file overlap",
    "",
    "This warning does not block merge. Other open pull requests change the same files:",
    "",
  ];
  for (const hit of overlaps) {
    const label = hit.html_url
      ? `[#${hit.number}](${hit.html_url}) ${hit.title}`.trim()
      : `#${hit.number} ${hit.title}`.trim();
    lines.push(`### ${label}`);
    for (const filePath of hit.files) lines.push(`- \`${filePath}\``);
    lines.push("");
  }
  lines.push("Read those pull requests and coordinate before continuing.");
  return lines.join("\n");
}

function formatSummary(prNumber, overlaps, extras = []) {
  const lines = [`# PR file overlap for #${prNumber}`, ""];
  if (overlaps.length === 0) {
    lines.push("No overlapping open pull requests.");
  } else {
    lines.push("Warning only. This check never blocks merge.", "");
    for (const hit of overlaps) {
      lines.push(`- #${hit.number} ${hit.title}`.trim());
      for (const filePath of hit.files) lines.push(`  - ${filePath}`);
    }
  }
  for (const extra of extras) lines.push("", extra);
  lines.push("");
  return lines.join("\n");
}

function annotationLines(overlaps) {
  return overlaps.map((hit) => {
    const files = hit.files.join(", ");
    return `::warning title=Open PR file overlap::#${hit.number} also changes ${files}`;
  });
}

async function githubRequest(token, url, { method = "GET", body } = {}) {
  const response = await fetch(url, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "seascape-pr-file-overlap",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  return { ok: response.ok, status: response.status, data, headers: response.headers };
}

function nextLink(headers) {
  const link = headers.get("link") || "";
  for (const part of link.split(",")) {
    const match = part.trim().match(/^<([^>]+)>;\s*rel="next"$/);
    if (match) return match[1];
  }
  return null;
}

async function paginate(token, startUrl) {
  const items = [];
  let url = startUrl;
  while (url) {
    const result = await githubRequest(token, url);
    if (!result.ok) {
      const error = new Error(`GitHub ${result.status} for ${url}`);
      error.status = result.status;
      throw error;
    }
    if (!Array.isArray(result.data)) {
      throw new Error(`GitHub list response was not an array for ${url}`);
    }
    items.push(...result.data);
    url = nextLink(result.headers);
  }
  return items;
}

async function loadOpenPulls(token, repo) {
  const pulls = await paginate(
    token,
    `https://api.github.com/repos/${repo}/pulls?state=open&per_page=100`
  );
  const detailed = [];
  for (const pull of pulls) {
    const files = await paginate(
      token,
      `https://api.github.com/repos/${repo}/pulls/${pull.number}/files?per_page=100`
    );
    detailed.push({
      number: pull.number,
      title: pull.title,
      html_url: pull.html_url,
      draft: pull.draft,
      state: pull.state,
      user: pull.user,
      base: pull.base?.ref,
      files,
      fileCountCapped: files.length >= 3000,
    });
  }
  return detailed;
}

async function listIssueComments(token, repo, number) {
  return paginate(
    token,
    `https://api.github.com/repos/${repo}/issues/${number}/comments?per_page=100`
  );
}

function findMarkerComments(comments) {
  return (comments || []).filter((comment) =>
    typeof comment.body === "string" && comment.body.includes(COMMENT_MARKER)
  );
}

async function upsertWarningComment(token, repo, number, body) {
  const existing = findMarkerComments(await listIssueComments(token, repo, number));
  if (existing.length === 0) {
    const created = await githubRequest(
      token,
      `https://api.github.com/repos/${repo}/issues/${number}/comments`,
      { method: "POST", body: { body } }
    );
    if (!created.ok) throw new Error(`Could not create overlap comment on #${number}: ${created.status}`);
    return "created";
  }
  const [keep, ...extras] = existing;
  if (keep.body !== body) {
    const updated = await githubRequest(
      token,
      `https://api.github.com/repos/${repo}/issues/comments/${keep.id}`,
      { method: "PATCH", body: { body } }
    );
    if (!updated.ok) throw new Error(`Could not update overlap comment on #${number}: ${updated.status}`);
  }
  for (const extra of extras) {
    await githubRequest(
      token,
      `https://api.github.com/repos/${repo}/issues/comments/${extra.id}`,
      { method: "DELETE" }
    );
  }
  return keep.body === body ? "unchanged" : "updated";
}

async function clearWarningComment(token, repo, number) {
  const existing = findMarkerComments(await listIssueComments(token, repo, number));
  for (const comment of existing) {
    const deleted = await githubRequest(
      token,
      `https://api.github.com/repos/${repo}/issues/comments/${comment.id}`,
      { method: "DELETE" }
    );
    if (!deleted.ok && deleted.status !== 404) {
      throw new Error(`Could not delete overlap comment on #${number}: ${deleted.status}`);
    }
  }
  return existing.length;
}

function sameBase(pr, baseRef) {
  if (!baseRef) return true;
  return !pr.base || pr.base === baseRef;
}

async function runLive({
  token,
  repo,
  prNumber,
  dryRun = false,
  stdout = process.stdout,
  stderr = process.stderr,
  writeSummary,
} = {}) {
  const started = Date.now();
  const extras = [];
  let overlaps = [];
  try {
    if (!token) throw new Error("GITHUB_TOKEN is required for a live overlap read");
    if (!repo) throw new Error("GITHUB_REPOSITORY is required for a live overlap read");

    const pulls = await loadOpenPulls(token, repo);
    const current = pulls.find((pr) => pr.number === Number(prNumber));
    const baseRef = current?.base;
    const comparable = pulls.filter((pr) => sameBase(pr, baseRef));

    if (comparable.some((pr) => pr.fileCountCapped)) {
      extras.push("At least one open PR hit GitHub's 3,000-file list cap; overlap coverage may be incomplete.");
    }

    const reportTargets = comparable.filter(isEligible);
    for (const subject of reportTargets) {
      const hits = findOverlaps(subject, comparable);
      if (subject.number === Number(prNumber)) overlaps = hits;
      if (dryRun) continue;
      try {
        if (hits.length === 0) await clearWarningComment(token, repo, subject.number);
        else await upsertWarningComment(token, repo, subject.number, formatComment(subject.number, hits));
      } catch (commentError) {
        extras.push(`Could not update the sticky comment on #${subject.number}: ${commentError.message}`);
      }
    }

    if (!dryRun) {
      for (const skipped of comparable.filter((pr) => !isEligible(pr))) {
        try {
          await clearWarningComment(token, repo, skipped.number);
        } catch (commentError) {
          extras.push(`Could not clear the sticky comment on #${skipped.number}: ${commentError.message}`);
        }
      }
    }

    if (current && !isEligible(current)) {
      extras.push(`PR #${prNumber} is a draft, Dependabot, or closed PR, so it is not warned.`);
      overlaps = [];
    } else if (!current && prNumber) {
      extras.push(`PR #${prNumber} is not in the open list; remaining open PRs were still refreshed.`);
      if (!dryRun) {
        try {
          await clearWarningComment(token, repo, Number(prNumber));
        } catch (commentError) {
          extras.push(`Could not clear the sticky comment on #${prNumber}: ${commentError.message}`);
        }
      }
    }
  } catch (error) {
    extras.push(`Overlap coverage is unknown: ${error.message}`);
    overlaps = [];
  }

  const elapsedMs = Date.now() - started;
  extras.push(`Elapsed ${elapsedMs}ms.`);
  const summary = formatSummary(prNumber || "unknown", overlaps, extras);
  if (typeof writeSummary === "function") writeSummary(summary);
  stdout.write(summary);
  for (const line of annotationLines(overlaps)) stdout.write(`${line}\n`);
  if (extras.some((line) => line.startsWith("Overlap coverage is unknown"))) {
    stdout.write("::warning title=Open PR file overlap::Overlap coverage is unknown; this check still does not block merge.\n");
  }
  stderr.write(`pr-file-overlap: ${overlaps.length} overlapping PR(s) in ${elapsedMs}ms\n`);
  return { overlaps, elapsedMs, extras };
}

function parseArgs(argv) {
  const options = { dryRun: false, fixture: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--fixture") {
      options.fixture = argv[i + 1];
      i += 1;
    } else if (arg === "--help" || arg === "-h") options.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

async function main(argv = process.argv.slice(2), env = process.env) {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write("Usage: node scripts/enforcement/pr-file-overlap.js [--dry-run] [--fixture file.json]\n");
    return 0;
  }

  const fs = require("node:fs");
  if (options.fixture) {
    const fixture = JSON.parse(fs.readFileSync(options.fixture, "utf8"));
    const subject = fixture.subject;
    const overlaps = findOverlaps(subject, fixture.others || []);
    process.stdout.write(formatSummary(subject.number, overlaps));
    for (const line of annotationLines(overlaps)) process.stdout.write(`${line}\n`);
    return 0;
  }

  const summaryPath = env.GITHUB_STEP_SUMMARY;
  await runLive({
    token: env.GITHUB_TOKEN || env.GH_TOKEN,
    repo: env.GITHUB_REPOSITORY,
    prNumber: env.PR_NUMBER || env.GITHUB_PR_NUMBER,
    dryRun: options.dryRun || env.PR_FILE_OVERLAP_DRY_RUN === "1",
    writeSummary: summaryPath
      ? (text) => fs.appendFileSync(summaryPath, text)
      : undefined,
  });
  return 0;
}

if (require.main === module) {
  main().then(
    () => {
      process.exitCode = 0;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 0;
    }
  );
}

module.exports = {
  COMMENT_MARKER,
  LOCKFILE_NAMES,
  annotationLines,
  changedPaths,
  findOverlaps,
  formatComment,
  formatSummary,
  isDependabot,
  isEligible,
  isLockfile,
  meaningfulOverlap,
  parseArgs,
  runLive,
};
