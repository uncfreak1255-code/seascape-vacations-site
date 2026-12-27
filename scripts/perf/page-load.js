"use strict";

const fs = require("node:fs");
const path = require("node:path");

const { withWorktreeLock } = require("../enforcement/worktree-lock");
const { startStaticServer, closeServer } = require("../enforcement/serve-static");

const LIMIT_MS = 1000;
const OBSERVE_MS = 1100;
const VIEWPORTS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1365, height: 900 }, deviceScaleFactor: 1 },
};

function checkedOrigin(value) {
  const url = new URL(value);
  const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  const live = url.origin === "https://seascape-vacations.com";
  if ((!local && !live) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("Origin must be loopback HTTP or https://seascape-vacations.com");
  }
  return url.origin;
}

function htmlRoutes(root) {
  const routes = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith(".html")) {
        const relative = path.relative(root, full).split(path.sep).join("/");
        routes.push("/" + (relative === "index.html" ? "" : relative.endsWith("/index.html")
          ? relative.slice(0, -"index.html".length) : relative));
      }
    }
  }
  walk(root);
  if (!routes.includes("/")) throw new Error("Built homepage missing");
  return routes.sort();
}

function blockedRequest(value) {
  let host;
  try { host = new URL(value).hostname.toLowerCase(); } catch { return true; }
  return /(^|\.)(airbnb\.[a-z.]+|google-analytics\.com|googletagmanager\.com|analytics\.google\.com)$/.test(host);
}

function passes(row) {
  return !row.error && row.status === 200
    && Number.isFinite(row.loadMs) && row.loadMs > 0 && row.loadMs < LIMIT_MS
    && Number.isFinite(row.lcpMs) && row.lcpMs > 0 && row.lcpMs < LIMIT_MS;
}

async function measure(browser, origin, route, viewport) {
  const row = { route, viewport };
  let context;
  try {
    context = await browser.newContext(VIEWPORTS[viewport]);
    // Block guest traffic and analytics in dedicated test contexts.
    await context.route("**/*", (request) => blockedRequest(request.request().url())
      ? request.abort() : request.continue());
    await context.addInitScript(() => {
      window.__pageLoadLcp = null;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__pageLoadLcp = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    const page = await context.newPage();
    const url = new URL(route, origin);
    if (origin.startsWith("https:")) url.searchParams.set("sv_developer", "1");
    const response = await page.goto(url.href, { waitUntil: "load", timeout: 15000 });
    row.status = response?.status() ?? null;
    const final = new URL(page.url());
    if (final.origin !== origin || final.pathname !== url.pathname) throw new Error("Unexpected redirect");
    await page.waitForFunction((ms) => performance.now() >= ms, OBSERVE_MS, { timeout: 5000 });
    const metrics = await page.evaluate(() => ({
      loadMs: performance.getEntriesByType("navigation")[0]?.loadEventEnd ?? null,
      lcpMs: window.__pageLoadLcp,
    }));
    Object.assign(row, metrics);
  } catch (error) {
    row.error = error.message;
  } finally {
    if (context) await context.close();
  }
  return { ...row, pass: passes(row) };
}

async function main(args) {
  const options = { origin: null, root: "_site", concurrency: 4 };
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, "");
    if (!Object.hasOwn(options, key) || !args[i + 1]) throw new Error("Use --origin, --root or --concurrency with a value");
    options[key] = args[i + 1];
  }
  const target = options.origin && checkedOrigin(options.origin);
  const concurrency = Number(options.concurrency);
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) throw new Error("Concurrency must be 1–8");
  const jobs = htmlRoutes(options.root).flatMap((route) => Object.keys(VIEWPORTS).map((viewport) => ({ route, viewport })));
  const rows = new Array(jobs.length);
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  let server;
  let origin = target;
  let next = 0;
  try {
    if (!origin) {
      server = await startStaticServer({ root: options.root, port: 0 });
      origin = server.url;
    }
    await Promise.all(Array.from({ length: origin.startsWith("https:") ? 1 : concurrency }, async () => {
      while (next < jobs.length) {
        const index = next++;
        rows[index] = await measure(browser, origin, jobs[index].route, jobs[index].viewport);
      }
    }));
  } finally {
    await Promise.all([browser.close(), server && closeServer(server.server)]);
  }
  const failed = rows.filter((row) => !row.pass).length;
  console.log(JSON.stringify({ origin, limitMs: LIMIT_MS, observationMs: OBSERVE_MS, rows,
    summary: { measured: rows.length, passed: rows.length - failed, failed } }, null, 2));
  for (const row of rows.filter((row) => !row.pass)) {
    console.error(row.viewport, row.route, row.error || JSON.stringify(row));
  }
  if (failed) process.exitCode = 1;
}

if (require.main === module) withWorktreeLock({ name: "repo-build" }, () => main(process.argv.slice(2))).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

module.exports = { checkedOrigin, htmlRoutes, blockedRequest, passes };
