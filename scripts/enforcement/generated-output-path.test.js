const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { validateGeneratedOutputPath } = require("./generated-output-path");

test("generated output requires a dedicated directory", () => {
  const root = path.resolve(__dirname, "../..");
  assert.equal(validateGeneratedOutputPath(root, ".design-sync", ".design-sync/out"),
    path.join(root, ".design-sync", "out"));
  assert.throws(() => validateGeneratedOutputPath(root, ".design-sync", ".design-sync"));
  assert.throws(() => validateGeneratedOutputPath(root, ".design-sync", ".design-sync-other/out"));
  assert.equal(validateGeneratedOutputPath(root, "artifacts/visual-proof", "artifacts/visual-proof", { allowBoundary: true }),
    path.join(root, "artifacts/visual-proof"));
});
