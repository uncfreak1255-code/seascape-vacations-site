// Keep the standalone design bundle's editorial references together.
// Every docs/design/*.md that DESIGN.md links to is copied to waterline/<name>.md,
// so a rule moved out of DESIGN.md (such as the phone surfaces) cannot be dropped.
// A copied doc's own links to a doc beside it (`](photo-lightbox.md)` in the catalog) are followed
// the same way, so no such link in the bundle is dead.
const fs = require("fs");
const path = require("path");

const read = (rel) => fs.readFileSync(path.resolve(__dirname, "../../..", rel), "utf8");

module.exports = function copyReferenceDocuments(copy, designMd, write) {
  const { CLAY_ICONS } = require("../../property-amenity-items");
  for (const icon of new Set(Object.values(CLAY_ICONS))) {
    const asset = `images/icons/clay/${icon}.webp`;
    copy(asset, asset);
  }
  // Flatten editorial references alongside the existing style files in Claude Design.
  if (write) {
    const content = read("CONTENT.md").replace(/docs\/(?:style|process|agents\/rules)\/([a-z-]+\.md)/g, "$1");
    write("waterline/CONTENT.md", content);
  } else {
    copy("CONTENT.md", "waterline/CONTENT.md");
  }
  copy("docs/process/content-quality-gate.md", "waterline/content-quality-gate.md");
  copy("docs/agents/rules/content-gate.md", "waterline/content-gate.md");
  copy("DESIGN.md", "waterline/DESIGN.md");
  // Each linked doc, with the file whose link brought it in: a dead link is reported with its holder.
  const holders = new Map([...designMd.matchAll(/docs\/design\/([a-z0-9-]+\.md)/g)].map((m) => [m[1], "DESIGN.md"]));
  if (!holders.has("cards-and-phone-surfaces.md")) throw new Error("DESIGN.md no longer links docs/design/cards-and-phone-surfaces.md; the link scan is broken");
  for (const queue = [...holders.keys()]; queue.length;) {
    const doc = `docs/design/${queue.pop()}`;
    if (!fs.existsSync(path.resolve(__dirname, "../../..", doc))) throw new Error(`${holders.get(path.basename(doc))} links ${doc}, which does not exist`);
    for (const [, name] of read(doc).matchAll(/\]\(([a-z0-9-]+\.md)(?:#[^)]*)?\)/g)) {
      if (holders.has(name)) continue;
      holders.set(name, doc);
      queue.push(name);
    }
  }
  const linked = new Set(holders.keys());
  const reserved = ["CONTENT.md", "content-quality-gate.md", "content-gate.md", "DESIGN.md", "design-review-workflow.md", "design-rules.md", "writing-style-guide.md", "voice.md", "banned-patterns.md", "approved-examples.md", "would-they-repeat-it.md"];
  for (const name of linked) if (reserved.includes(name)) throw new Error(`docs/design/${name} would overwrite waterline/${name}; rename one of them`);
  for (const name of [...linked].sort()) copy(`docs/design/${name}`, `waterline/${name}`);
  copy("docs/process/design-review-workflow.md", "waterline/design-review-workflow.md");
  copy("docs/agents/rules/design.md", "waterline/design-rules.md"); // design-review-workflow.md "Source Order" points here
  for (const name of ["writing-style-guide.md", "voice.md", "banned-patterns.md", "approved-examples.md", "would-they-repeat-it.md"]) {
    copy(`docs/style/${name}`, `waterline/${name}`);
  }
};
