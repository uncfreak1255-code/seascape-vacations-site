const path = require("node:path");
const { defineConfig, devices } = require("@playwright/test");

const isCI = Boolean(process.env.CI);
const visualBaseUrl = process.env.PLAYWRIGHT_VISUAL_BASE_URL || "http://127.0.0.1:4173";
const useManagedVisualBaseUrl = Boolean(process.env.PLAYWRIGHT_VISUAL_BASE_URL);

module.exports = defineConfig({
  testDir: "./tests/visual",
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 1,
  reporter: isCI
    ? [["github"], ["html", { open: "never" }], ["json", { outputFile: "artifacts/visual-results.json" }]]
    : [["list"], ["html", { open: "never" }], ["json", { outputFile: "artifacts/visual-results.json" }]],
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
      maxDiffPixels: 100,
      stylePath: path.join(__dirname, "tests", "visual", "screenshot.css"),
      pathTemplate: "{testDir}/__screenshots__{/projectName}/{testFilePath}/{arg}{ext}",
    },
  },
  use: {
    baseURL: visualBaseUrl,
    colorScheme: "light",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    trace: "on-first-retry",
    video: "off",
  },
  webServer: useManagedVisualBaseUrl
    ? undefined
    : {
        command: "SEASCAPE_VISUAL_TEST=1 npm run build && SEASCAPE_VISUAL_TEST=1 node scripts/enforcement/serve-static.js --root _site --port 4173",
        url: `${visualBaseUrl}/__health`,
        reuseExistingServer: false,
        stdout: "ignore",
        stderr: "pipe",
        timeout: 120_000,
      },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-chromium",
      use: {
        ...devices["Pixel 5"],
      },
    },
  ],
});
