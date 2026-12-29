const fs = require("fs");
const os = require("os");
const path = require("path");
const test = require("node:test");
const assert = require("node:assert/strict");

const { assertSearchDecisionBriefContract, findOpenSeoEvidenceProblem } = require("./search-brief-gate");

function createFixture(files) {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "seascape-search-brief-gate-"));

  for (const [relativePath, content] of Object.entries(files)) {
    const absolutePath = path.join(rootDir, relativePath);
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    const fixtureContent = relativePath.startsWith("docs/briefs/")
      ? withCompletedAttackReceipt(content)
      : content;
    fs.writeFileSync(absolutePath, fixtureContent);
  }

  return rootDir;
}

const COMPLETED_ATTACK_ROWS = `| Attack status | completed |
| Query variants inspected | anna maria island rentals, AMI vacation rentals |
| SERP source | Live web SERP observed 2026-06-20. |
| Competitor URLs inspected | https://example.com/competitor-guide |
| Content gap and Seascape answer | Answer the local trip decision with a faster comparison. |
| Design/format strategy | Preserve the answer block and use one scannable comparison table. |
| Seascape proof available | Current dated analytics and existing page source. |
| Tools/plugins used | GSC receipt, DataForSEO, browser inspection, and repo gates. |
| Decision and reason | Rescue the existing winner because the current URL already owns the query. |`;

function withCompletedAttackReceipt(content) {
  if (!content.includes("## Gate 0") || content.includes("| Attack status |")) {
    return content;
  }

  return `${content.trimEnd()}\n${COMPLETED_ATTACK_ROWS}\n`;
}

const REPORT = "ac07a434-5522-44c7-b9d2-29fa22873446";
const gate0With = (value) => `## Gate 0 Search\n\n| Field | Required answer |\n| --- | --- |\n${value ? `| OpenSEO evidence | ${value} |\n` : ""}`;

test("a guide brief must name dated OpenSEO evidence or a reasoned skip", () => {
  for (const good of [
    `Report ${REPORT}, 2026-12-29: lead with Manatee or Coquina`,
    "get_search_console_performance, 2026-12-29: keep the parking section",
    "skipped: corrects one closing time only",
  ]) assert.equal(findOpenSeoEvidenceProblem(gate0With(good)), "", good);

  for (const bad of ["", "TBD", "OpenSEO was used", `Report ${REPORT}`, "skipped:", "skipped: not needed", "good keywords, 2026-12-29", "get_report, 2026-12-29", "get_report, 2026-12-29: keep"]) {
    assert.match(findOpenSeoEvidenceProblem(gate0With(bad)), /OpenSEO evidence/, bad);
  }
});

function guideBrief(evidence) {
  const fields = {
    "Target query family": "island beaches", "Searcher intent": "planning", "Current Seascape URL": "/guides/example/",
    "SERP observed date": "2026-12-29", "SERP stale after": "2027-01-28", "Current proof": "10 impressions, 2026-12-26",
    "Top visible competitors": "example.com", "Competitor angle": "lists", "Visual/format gap": "photos", "Seascape gap": "a pick",
    "Search fit": "guide", "Local/GBP proof": "N/A, organic guide", "AEO/readback note": "answer first", Recommendation: "improve",
  };
  if (evidence) fields["OpenSEO evidence"] = evidence;
  const rows = Object.entries(fields).map(([field, value]) => `| ${field} | ${value} |`).join("\n");
  return `# Brief\n\n## Gate 0 Search\n\n| Field | Required answer |\n| --- | --- |\n${rows}\n`;
}

test("the release gate blocks a guide change without OpenSEO evidence and leaves other pages alone", () => {
  const run = (evidence, page) => assertSearchDecisionBriefContract({
    rootDir: createFixture({ "docs/briefs/example.md": guideBrief(evidence), [page]: "<h1>Example</h1>" }),
    changedFiles: [page, "docs/briefs/example.md"],
  });

  assert.throws(() => run("", "src/guides/example.html"), /OpenSEO evidence/);
  assert.equal(run(`Report ${REPORT}, 2026-12-29: lead with the pick`, "src/guides/example.html").status, "passed");
  assert.throws(() => run("get_report, 2026-01-02: lead with the pick", "src/guides/example.html"), /older than 90 days/);
  assert.equal(run("", "src/stays/example.njk").status, "passed");
});

test("search decision gate accepts multiple valid briefs when each search surface is named", () => {
  const rootDir = createFixture({
    "docs/briefs/example-stay.md": `# Brief: Stay Example

## Page Builder Tasks

- source files likely to change: \`src/_data/seoPages.json\`

## Gate 0 Search Block

| Field | Required answer |
| --- | --- |
| Target query family | Anna Maria Island vacation rentals |
| Searcher intent | guest booking |
| Current Seascape URL | /stays/anna-maria-island-vacation-rentals/ |
| SERP observed date | 2026-06-20 |
| SERP stale after | 2026-06-27 |
| Current proof | 12 clicks and 88 impressions in the dated 2026-06-09 to 2026-06-16 read. |
| Top visible competitors | Anna Maria Life Vacation Rentals, AMI Locals, and SeaBreeze Vacation. |
| Competitor angle | on-island inventory depth and local trust |
| Visual/format gap | Competitors lean on larger property grids; Seascape should keep the format focused on matching homes and tradeoffs. |
| Seascape gap | faster near-island explanation |
| Search fit | Query is guest booking intent, and the stay money URL is the right page. |
| Local/GBP proof | N/A for this organic stay-money read; no local service map-pack action needed. |
| AEO/readback note | Not an AI-answer expansion; keep the stay page extractable. |
| Recommendation | tighten the existing money page |
`,
    "docs/briefs/example-guide.md": `# Brief: Guide Example

## Page Builder Tasks

- source files likely to change: \`src/guides/example.html\`

## Gate 0 Search Block

| Field | Required answer |
| --- | --- |
| Target query family | Sarasota airport to Anna Maria Island |
| Searcher intent | travel guide |
| Current Seascape URL | /guides/example/ |
| SERP observed date | 2026-06-20 |
| SERP stale after | 2026-06-27 |
| Current proof | 2026-06-20 SERP read shows route-planner competitors and a current Seascape guide. |
| Top visible competitors | Rome2rio, Visit Florida, and AMI Chamber. |
| Competitor angle | route planner and official visitor guidance |
| Visual/format gap | Competitors use route tables and maps; Seascape should keep travel options scannable. |
| Seascape gap | stale freshness and mixed route-cost language |
| Search fit | Existing guide should win the route query and hand readers to stay pages. |
| Local/GBP proof | Not a GBP action because this is organic route-guide intent. |
| AEO/readback note | No direct AI observation row yet; treat AI answer visibility as unproven. |
| Recommendation | update the existing guide source |
| OpenSEO evidence | get_search_console_performance, 2026-06-20: keep the comparison |
`
  });

  const result = assertSearchDecisionBriefContract({
    rootDir,
    changedFiles: [
      "src/_data/seoPages.json",
      "src/guides/example.html",
      "docs/briefs/example-stay.md",
      "docs/briefs/example-guide.md",
    ]
  });

  assert.equal(result.status, "passed");
  assert.deepEqual(result.briefPaths, [
    "docs/briefs/example-stay.md",
    "docs/briefs/example-guide.md",
  ]);
});
