const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const SEARCH_DECISION_PATH_PATTERNS = [
  /^src\/guides\/.+\.(html|njk)$/i,
  /^src\/research\/.+\.njk$/i,
  /^src\/property-management\/.+\.njk$/i,
  /^src\/stays\/.+\.njk$/i,
  /^src\/index\.njk$/i,
  /^src\/_data\/seoPages\.json$/i,
  /^src\/_redirects$/i,
  /^scripts\/redirects\/[^/]+$/i,
  /^src\/sitemap\.njk$/i
];

const BRIEF_PATH_PATTERN = /^docs\/briefs\/.+\.md$/i;
const BRIEF_TEMPLATE_PATH_PATTERN = /^docs\/briefs\/_template\.md$/i;
const REQUIRED_GATE0_FIELDS = [
  "Target query family",
  "Searcher intent",
  "Current Seascape URL",
  "SERP observed date",
  "SERP stale after",
  "Current proof",
  "Top visible competitors",
  "Competitor angle",
  "Visual/format gap",
  "Seascape gap",
  "Search fit",
  "Local/GBP proof",
  "AEO/readback note"
];
const ACTION_FIELD_ALIASES = ["Recommendation", "Recommended action"];
const REQUIRED_ATTACK_RECEIPT_FIELDS = [
  "Attack status",
  "Query variants inspected",
  "SERP source",
  "Competitor URLs inspected",
  "Content gap and Seascape answer",
  "Design/format strategy",
  "Seascape proof available",
  "Tools/plugins used",
  "Decision and reason"
];
const ALLOWED_ATTACK_STATUSES = new Set([
  "completed",
  "none found after named checks"
]);
const PLACEHOLDER_VALUE_PATTERN =
  /^(?:<.+>|tbd|todo|pending|fill(?:ed)? after|fill this in|to capture\b|capture in\b)/i;
const DATE_GATE0_FIELDS = new Set(["SERP observed date", "SERP stale after"]);
const EXPLAINED_NA_FIELDS = new Set(["Local/GBP proof", "AEO/readback note"]);
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TOKEN_PATTERN = /\b\d{4}-\d{2}-\d{2}\b/;
const BARE_NA_PATTERN = /^(?:n\/?a|not applicable)$/i;
const GENERIC_LATEST_PROOF_PATTERN = /\blatest\b/i;
const URL_PATTERN = /https?:\/\/[^\s,|)]+/i;
const REQUIRED_NAMED_CHECKS = [
  ["source", /\b(?:current\s+)?source\b/i],
  ["SERP", /\b(?:serp|search results?|dataforseo)\b/i],
  ["competitor-page", /\bcompetitor(?:s|\s+(?:page|pages|url|urls|guide|guides|site|sites))?\b/i]
];
const GUIDE_PATH_PATTERN = /^src\/guides\/.+\.(html|njk)$/i;
const OPENSEO_FIELD = "OpenSEO evidence";
const OPENSEO_MAX_AGE_DAYS = 90;
const REPORT_ID_PATTERN = /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i;
const OPENSEO_READ_PATTERN = /\b(?:get|research|inspect|list|find|run)_[a-z_]+\b/i;
const OPENSEO_SKIP_PATTERN = /^skipped:\s*(.*)$/i;
const AUTHORIZED_SOURCE_SECTION_PATTERN =
  /\b(?:source files?\s+(?:likely to change|changed(?:\s+in\s+this\s+batch)?)|changed public source files?)\b/i;

function capture(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    ...options
  });

  if (result.status !== 0) {
    const stderr = (result.stderr || "").trim();
    throw new Error(stderr || `Command failed: ${command} ${args.join(" ")}`);
  }

  return (result.stdout || "").trim();
}

function getChangedFiles(range, cwd = process.cwd()) {
  if (!range) {
    return [];
  }

  const output = capture("git", ["diff", "--name-only", "--no-renames", "--diff-filter=ACMRD", range], { cwd });
  return output ? output.split("\n").filter(Boolean) : [];
}

function findSearchDecisionFiles(changedFiles) {
  return (changedFiles || []).filter((relativePath) =>
    SEARCH_DECISION_PATH_PATTERNS.some((pattern) => pattern.test(relativePath))
  );
}

const SEARCH_META_NAMES = new Set([
  "description",
  "og:title",
  "og:description",
  "og:url",
  "twitter:title",
  "twitter:description",
]);

function extractSearchSignificantAttributes(tag) {
  const pieces = [];
  const relCanonical = /\brel\s*=\s*(["'])canonical\1/i.test(tag) || /\brel\s*=\s*canonical\b/i.test(tag);
  const href = tag.match(/\bhref\s*=\s*(["'])(.*?)\1/i);
  if (relCanonical && href) {
    pieces.push(href[2]);
  }

  const name = tag.match(/\b(?:name|property|itemprop)\s*=\s*(["'])(.*?)\1/i);
  const content = tag.match(/\bcontent\s*=\s*(["'])(.*?)\1/i);
  if (name && content && SEARCH_META_NAMES.has(name[2].toLowerCase())) {
    pieces.push(name[2], content[2]);
  }

  return pieces;
}

function extractSearchFacingText(source) {
  let text = String(source || "");
  const jsonLdBlocks = [];

  text = text.replace(
    /<script\b[^>]*type\s*=\s*(["'])application\/ld\+json\1[^>]*>([\s\S]*?)<\/script>/gi,
    (_, _quote, body) => {
      jsonLdBlocks.push(String(body || "").trim());
      return " ";
    }
  );

  text = text
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/\{#[\s\S]*?#\}/g, " ")
    .replace(/\{%[\s\S]*?%\}/g, " ");

  const preservedAttributes = [];
  text = text.replace(/<[^>]+>/g, (tag) => {
    const kept = extractSearchSignificantAttributes(tag);
    if (kept.length) {
      preservedAttributes.push(...kept);
    }
    return " ";
  });

  return [text, ...jsonLdBlocks, ...preservedAttributes]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasSearchFacingCopyDiff(baseSource, currentSource) {
  if (baseSource === null || baseSource === undefined) {
    return true;
  }

  return extractSearchFacingText(baseSource) !== extractSearchFacingText(currentSource);
}

function isAlwaysSearchDecisionFile(relativePath) {
  return /(?:^src\/_data\/seoPages\.json$|^src\/_redirects$|^scripts\/redirects\/[^/]+$|^src\/sitemap\.njk$)/i.test(
    String(relativePath || "")
  );
}

function readFileAtRangeBase(rootDir, relativePath, range) {
  if (!range) {
    return null;
  }

  const baseRef = String(range).split("...")[0].split("..")[0].trim();
  if (!baseRef) {
    return null;
  }

  const result = spawnSync("git", ["show", `${baseRef}:${relativePath}`], {
    cwd: rootDir,
    encoding: "utf8"
  });

  return result.status === 0 ? result.stdout : null;
}

function findSearchFacingCopyChanges(rootDir, searchDecisionFiles, range) {
  return (searchDecisionFiles || []).filter((relativePath) => {
    if (isAlwaysSearchDecisionFile(relativePath)) {
      return true;
    }

    const fullPath = path.join(rootDir, relativePath);
    if (!fs.existsSync(fullPath)) {
      return true;
    }

    const baseSource = readFileAtRangeBase(rootDir, relativePath, range);
    return hasSearchFacingCopyDiff(baseSource, fs.readFileSync(fullPath, "utf8"));
  });
}

function findChangedBriefFiles(changedFiles) {
  return (changedFiles || []).filter(
    (relativePath) => BRIEF_PATH_PATTERN.test(relativePath) && !BRIEF_TEMPLATE_PATH_PATTERN.test(relativePath)
  );
}

function extractAuthorizedSourceSectionText(briefContent) {
  const lines = String(briefContent || "").split(/\r?\n/);
  const collectedLines = [];
  let collecting = false;
  // A heading such as "## Source Files Changed" owns its whole section, so its
  // top-level bullets count. A bullet such as "- source files likely to
  // change:" owns only its indented children.
  let collectingHeadingSection = false;
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(?:```|~~~)/.test(trimmed)) {
      inCodeFence = !inCodeFence;
    }
    // A "# comment" inside a code fence is not a heading.
    const isHeading = !inCodeFence && /^#{1,6}\s+/.test(trimmed);

    // Inside a heading section every line up to the next heading counts, even
    // a nested "- source files likely to change:" bullet.
    if (collecting && collectingHeadingSection && !isHeading) {
      collectedLines.push(line);
      continue;
    }

    if (AUTHORIZED_SOURCE_SECTION_PATTERN.test(trimmed)) {
      collectedLines.push(line);
      collecting = true;
      collectingHeadingSection = isHeading;
      continue;
    }

    if (!collecting) {
      continue;
    }

    if (isHeading) {
      collecting = false;
      continue;
    }

    if (!trimmed) {
      collectedLines.push(line);
      continue;
    }

    if (/^\s+[-*]\s+/.test(line) || /^\s{2,}\S/.test(line)) {
      collectedLines.push(line);
      continue;
    }

    collecting = false;
  }

  return collectedLines.join("\n");
}

function briefMentionsSearchDecisionFile(briefContent, relativePath) {
  return extractAuthorizedSourceSectionText(briefContent).includes(relativePath);
}

function findUncoveredSearchDecisionFiles(rootDir, searchDecisionFiles, changedBriefFiles) {
  if (changedBriefFiles.length <= 1) {
    return [];
  }

  const briefContents = changedBriefFiles.map((briefPath) => read(rootDir, briefPath));

  return searchDecisionFiles.filter(
    (relativePath) =>
      !briefContents.some((briefContent) =>
        briefMentionsSearchDecisionFile(briefContent, relativePath)
      )
  );
}

function read(rootDir, relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), "utf8");
}

function extractGate0Section(briefContent) {
  const lines = String(briefContent || "").split(/\r?\n/);
  const startIndex = lines.findIndex((line) => /^## Gate 0\b/i.test(line.trim()));

  if (startIndex === -1) {
    return "";
  }

  const collectedLines = [];

  for (let index = startIndex; index < lines.length; index += 1) {
    const line = lines[index];
    if (index > startIndex && /^##\s+/i.test(line.trim())) {
      break;
    }

    collectedLines.push(line);
  }

  return collectedLines.join("\n").trim();
}

function normalizeValue(input) {
  return String(input || "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseGate0Rows(sectionContent) {
  const rows = [...String(sectionContent || "").matchAll(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|.*$/gm)];

  return rows
    .map((match) => ({
      field: normalizeValue(match[1]),
      value: normalizeValue(match[2]),
    }))
    .filter(({ field }) => field && field.toLowerCase() !== "field");
}

function findMissingGate0Fields(briefContent) {
  const gate0Section = extractGate0Section(briefContent);
  if (!gate0Section) {
    return ["Gate 0 block"];
  }

  const rows = parseGate0Rows(gate0Section);
  const rowMap = new Map(rows.map(({ field, value }) => [field.toLowerCase(), value]));
  const missingFields = [];
  const dateValues = {};

  for (const field of REQUIRED_GATE0_FIELDS) {
    const value = rowMap.get(field.toLowerCase());
    if (!value || PLACEHOLDER_VALUE_PATTERN.test(value)) {
      missingFields.push(field);
      continue;
    }

    if (DATE_GATE0_FIELDS.has(field) && !ISO_DATE_PATTERN.test(value)) {
      missingFields.push(`${field} (YYYY-MM-DD)`);
      continue;
    }

    if (DATE_GATE0_FIELDS.has(field)) {
      dateValues[field] = value;
    }

    if (EXPLAINED_NA_FIELDS.has(field) && BARE_NA_PATTERN.test(value)) {
      missingFields.push(`${field} (explain N/A)`);
    }

    if (
      field === "Current proof" &&
      GENERIC_LATEST_PROOF_PATTERN.test(value) &&
      !DATE_TOKEN_PATTERN.test(value)
    ) {
      missingFields.push("Current proof (dated receipt/window)");
    }
  }

  if (
    dateValues["SERP observed date"] &&
    dateValues["SERP stale after"] &&
    dateValues["SERP stale after"] < dateValues["SERP observed date"]
  ) {
    missingFields.push("SERP stale after (on/after observed date)");
  }

  const hasActionField = ACTION_FIELD_ALIASES.some((field) => {
    const value = rowMap.get(field.toLowerCase());
    return value && !PLACEHOLDER_VALUE_PATTERN.test(value);
  });

  if (!hasActionField) {
    missingFields.push("Recommendation or Recommended action");
  }

  for (const field of REQUIRED_ATTACK_RECEIPT_FIELDS) {
    const value = rowMap.get(field.toLowerCase());
    if (!value || PLACEHOLDER_VALUE_PATTERN.test(value)) {
      missingFields.push(field);
    }
  }

  const attackStatus = normalizeValue(rowMap.get("attack status")).toLowerCase();
  if (attackStatus && !ALLOWED_ATTACK_STATUSES.has(attackStatus)) {
    missingFields.push("Attack status (completed or none found after named checks)");
  }

  const competitorUrls = normalizeValue(rowMap.get("competitor urls inspected"));
  if (attackStatus === "completed" && competitorUrls && !URL_PATTERN.test(competitorUrls)) {
    missingFields.push("Competitor URLs inspected (include inspected URL)");
  }
  if (attackStatus === "none found after named checks" && competitorUrls) {
    for (const [label, pattern] of REQUIRED_NAMED_CHECKS) {
      if (!pattern.test(competitorUrls)) {
        missingFields.push(`Competitor URLs inspected (name ${label} check)`);
      }
    }
  }

  return missingFields;
}

// A changed guide names the OpenSEO report or read behind it, the date and the
// decision, or says why a small factual fix needed none.
function findOpenSeoEvidenceProblem(briefContent) {
  const rows = parseGate0Rows(extractGate0Section(briefContent));
  const row = rows.find(({ field }) => field.toLowerCase() === OPENSEO_FIELD.toLowerCase());
  const value = row ? row.value : "";
  if (!value || PLACEHOLDER_VALUE_PATTERN.test(value)) {
    return `${OPENSEO_FIELD} (report id or tool read, date, and the decision it informed)`;
  }
  const skip = value.match(OPENSEO_SKIP_PATTERN);
  if (skip) {
    return skip[1].split(/\s+/).filter(Boolean).length >= 4
      ? ""
      : `${OPENSEO_FIELD} (a skip needs its reason)`;
  }
  if (!REPORT_ID_PATTERN.test(value) && !OPENSEO_READ_PATTERN.test(value)) {
    return `${OPENSEO_FIELD} (name the report id or the tool read)`;
  }
  const date = value.match(DATE_TOKEN_PATTERN);
  if (!date) {
    return `${OPENSEO_FIELD} (add the YYYY-MM-DD date)`;
  }
  const decision = value.slice(date.index + date[0].length).split(/[^\w'-]+/).filter(Boolean);
  if (decision.length < 3) {
    return `${OPENSEO_FIELD} (after the date, say what it decided)`;
  }
  // Compared with the brief's own SERP date, not today, so a finished PR never expires.
  const observed = rows.find(({ field }) => field.toLowerCase() === "serp observed date");
  const ageDays = observed ? (Date.parse(observed.value) - Date.parse(date[0])) / 86400000 : 0;
  return ageDays > OPENSEO_MAX_AGE_DAYS
    ? `${OPENSEO_FIELD} (older than ${OPENSEO_MAX_AGE_DAYS} days at the SERP observed date)`
    : "";
}

function assertGuideOpenSeoEvidence(rootDir, searchDecisionFiles, changedBriefFiles) {
  const guides = searchDecisionFiles.filter((file) => GUIDE_PATH_PATTERN.test(file));
  const briefs = changedBriefFiles.map((briefPath) => ({ briefPath, content: read(rootDir, briefPath) }));
  const problems = new Set();

  for (const guide of guides) {
    const owners = briefs.length === 1
      ? briefs
      : briefs.filter(({ content }) => briefMentionsSearchDecisionFile(content, guide));
    const results = owners.map(({ briefPath, content }) => [briefPath, findOpenSeoEvidenceProblem(content)]);
    if (results.every(([, problem]) => problem)) {
      results.forEach(([briefPath, problem]) => problems.add(`- ${briefPath}: ${problem}`));
    }
  }

  if (problems.size > 0) {
    throw new Error(
      [
        "Every guide change needs its search research recorded in the active brief's Gate 0 table.",
        "Follow `docs/agents/rules/content-gate.md` -> Every guide starts with search research.",
        ...problems
      ].join("\n")
    );
  }
}

function assertSearchDecisionBriefContract({
  range,
  rootDir = process.cwd(),
  changedFiles = getChangedFiles(range, rootDir),
} = {}) {
  const searchDecisionFiles = findSearchFacingCopyChanges(
    rootDir,
    findSearchDecisionFiles(changedFiles),
    range
  );
  if (searchDecisionFiles.length === 0) {
    return {
      changedFiles,
      searchDecisionFiles,
      changedBriefFiles: [],
      briefPath: "",
      missingFields: [],
      status: "skipped",
    };
  }

  const changedBriefFiles = findChangedBriefFiles(changedFiles).filter((file) =>
    fs.existsSync(path.join(rootDir, file))
  );
  if (changedBriefFiles.length === 0) {
    throw new Error(
      [
        "Search-driven page, metadata, redirect, and sitemap edits must change at least one active brief.",
        "Found 0 changed active brief files.",
        ...searchDecisionFiles.map((relativePath) => `- ${relativePath}`)
      ].join("\n")
    );
  }

  for (const briefPath of changedBriefFiles) {
    const missingFields = findMissingGate0Fields(read(rootDir, briefPath));
    if (missingFields.length === 0) {
      continue;
    }

    throw new Error(
      [
        `Active brief \`${briefPath}\` is missing the Gate 0 search block required for search-driven source edits.`,
        "Fill the block from `docs/process/seo-competitor-operating-loop.md` or `docs/process/ranking-regression-rescue.md` with live competitor evidence.",
        `Missing: ${missingFields.join(", ")}`
      ].join("\n")
    );
  }

  const uncoveredSearchDecisionFiles = findUncoveredSearchDecisionFiles(
    rootDir,
    searchDecisionFiles,
    changedBriefFiles
  );
  if (uncoveredSearchDecisionFiles.length > 0) {
    throw new Error(
      [
        "Multiple active briefs changed, so each search-driven source edit must be named in at least one active brief.",
        "Add each source path under the matching brief's source-file/task section, or split the PR into one search lane.",
        ...uncoveredSearchDecisionFiles.map((relativePath) => `- ${relativePath}`)
      ].join("\n")
    );
  }

  assertGuideOpenSeoEvidence(rootDir, searchDecisionFiles, changedBriefFiles);

  return {
    changedFiles,
    searchDecisionFiles,
    changedBriefFiles,
    briefPath: changedBriefFiles.length === 1 ? changedBriefFiles[0] : "",
    briefPaths: changedBriefFiles,
    missingFields: [],
    status: "passed",
  };
}

module.exports = {
  ACTION_FIELD_ALIASES,
  ALLOWED_ATTACK_STATUSES,
  BARE_NA_PATTERN,
  BRIEF_PATH_PATTERN,
  BRIEF_TEMPLATE_PATH_PATTERN,
  DATE_GATE0_FIELDS,
  DATE_TOKEN_PATTERN,
  EXPLAINED_NA_FIELDS,
  GENERIC_LATEST_PROOF_PATTERN,
  ISO_DATE_PATTERN,
  PLACEHOLDER_VALUE_PATTERN,
  REQUIRED_ATTACK_RECEIPT_FIELDS,
  REQUIRED_GATE0_FIELDS,
  SEARCH_DECISION_PATH_PATTERNS,
  assertSearchDecisionBriefContract,
  extractGate0Section,
  extractAuthorizedSourceSectionText,
  extractSearchFacingText,
  findChangedBriefFiles,
  findMissingGate0Fields,
  findOpenSeoEvidenceProblem,
  findSearchDecisionFiles,
  findSearchFacingCopyChanges,
  findUncoveredSearchDecisionFiles,
  getChangedFiles,
  hasSearchFacingCopyDiff,
  parseGate0Rows,
};
