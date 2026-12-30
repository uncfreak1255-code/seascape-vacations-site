const path = require("node:path");
const localizedProviderStyles = new Set(Object.values(require("../../scripts/fonts/upstream.json").stylesheets)
  .map(entry => entry.output));
const STABLE_VISUAL_DATE = "2026-06-01";
const STABLE_VISUAL_DATE_LABEL = "June 1, 2026";
const STABLE_PROPERTY_AVAILABILITY_NOW = new Date("2026-05-17T16:00:00.000Z");

const HERO_WEATHER_RESPONSE = {
  current: {
    temperature_2m: 78.2,
    weather_code: 1,
  },
};

const HERO_SUNSET_RESPONSE = {
  daily: {
    sunset: ["2026-05-16T19:58"],
  },
};

async function registerStableNetwork(page) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());

    if (url.hostname === "api.open-meteo.com") {
      const isWeatherRequest = url.searchParams.has("current");
      const body = isWeatherRequest ? HERO_WEATHER_RESPONSE : HERO_SUNSET_RESPONSE;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
      return;
    }

    if (url.protocol === "data:" || url.protocol === "blob:") {
      await route.continue();
      return;
    }

    if ((url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.pathname === "/.netlify/functions/booking-availability") {
      const homes = ["dockside-dreams","the-oasis","sarasota-luxe","river-house","bradenton-pool-home","blue-house","coastal-stay","relaxing-oasis"].map((slug) => ({
        slug,
        bookable: true,
        reason: null,
        minimumStay: 2
      }));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          arrive: url.searchParams.get("arrive"),
          depart: url.searchParams.get("depart"),
          homes
        }),
      });
      return;
    }

    if ((url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.pathname === "/.netlify/images") {
      const sourcePath = url.searchParams.get("url");
      if (sourcePath && sourcePath.startsWith("/images/")) {
        await route.fulfill({
          status: 200,
          contentType: "image/jpeg",
          path: path.join(process.cwd(), sourcePath.slice(1)),
        });
        return;
      }
    }

    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") {
      // These baselines were recorded with the original Google stylesheets blocked.
      // Preserve that network fixture after localization; real-font equivalence
      // is proved separately by scripts/fonts/compare.js against frozen originals.
      if (localizedProviderStyles.has(url.pathname)) {
        await route.abort();
        return;
      }
      await route.continue();
      return;
    }

    await route.abort();
  });
}

async function waitForFonts(page) {
  await page.evaluate(async () => {
    if (!document.fonts || document.fonts.status === "loaded") {
      return;
    }

    await document.fonts.ready;
  });
}

async function waitForStableLayout(page) {
  await page.waitForFunction(async () => {
    const readHeight = () => Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );
    let previousHeight = readHeight();
    let stableFrames = 0;

    while (stableFrames < 6) {
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      const nextHeight = readHeight();
      if (nextHeight === previousHeight) {
        stableFrames += 1;
      } else {
        stableFrames = 0;
        previousHeight = nextHeight;
      }
    }

    return true;
  });
}

async function stabilizeVisualFreshnessCopy(page) {
  await page.evaluate(({ stableDate, stableLabel }) => {
    for (const timeNode of document.querySelectorAll("time")) {
      const text = (timeNode.textContent || "").trim();
      if (!text.startsWith("Last Updated:")) {
        continue;
      }

      // Freeze mutable freshness copy so visual baselines track layout, not git timestamps.
      timeNode.setAttribute("datetime", stableDate);
      timeNode.textContent = `Last Updated: ${stableLabel}`;
    }
  }, {
    stableDate: STABLE_VISUAL_DATE,
    stableLabel: STABLE_VISUAL_DATE_LABEL,
  });
}

// On phones the trip form lives in the "Dates and guests" bottom sheet (src/assets/js/trip-sheet.js).
// These open and close it when it is there and do nothing on wider screens, so one test covers both widths.
async function openTripSheet(page) {
  const pill = page.locator(".ts-pill").first();
  const dialog = page.locator("dialog[data-trip-sheet]");
  if (!(await pill.isVisible()) || (await dialog.evaluate(node => node.open))) return;
  await pill.click();
  await dialog.waitFor({ state: "visible" });
}

async function closeTripSheet(page) {
  const dialog = page.locator("dialog[data-trip-sheet]");
  if (!(await dialog.count()) || !(await dialog.evaluate(node => node.open))) return;
  await page.locator("[data-trip-sheet-close]").click();
  await dialog.waitFor({ state: "hidden" });
}

async function gotoMarketingRoute(page, routeConfig) {
  await registerStableNetwork(page);
  if (routeConfig.slug === "properties-catalog") {
    await page.clock.setFixedTime(STABLE_PROPERTY_AVAILABILITY_NOW);
  }
  // The config-level `use.reducedMotion` does not reach matchMedia inside the
  // page in this Playwright version (probed 2026-09-10: matchMedia reported
  // false on both projects), so scripts that gate animation on the media query
  // still animate. That silently made the homepage hero-contrast checks measure
  // a caption at ~4-10% opacity. Emulate it explicitly on every route.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const separator = routeConfig.path.includes("?") ? "&" : "?";
  const response = await page.goto(`${routeConfig.path}${separator}visual-test=1`, { waitUntil: "networkidle" });
  // The static server serves the branded /404.html (with its own main h1) for
  // missing paths, so a vanished route would otherwise produce green proof
  // against the 404 page. Fail loudly on any non-200 instead.
  if (!response || response.status() !== 200) {
    throw new Error(
      `[visual] route ${routeConfig.path} returned HTTP ${response ? response.status() : "no response"} — refusing to capture proof against a non-200 page`
    );
  }
  await page.evaluate((slug) => {
    document.documentElement.dataset.visualRoute = slug;
  }, routeConfig.slug);

  const readySelector = routeConfig.readySelector || "main h1";
  await page.locator(readySelector).first().waitFor({ state: "visible" });
  await waitForFonts(page);
  await stabilizeVisualFreshnessCopy(page);
}

async function assertRoutePhotosLoad(page) {
  await page.evaluate(async () => {
    for (const image of document.images) {
      if (image.loading === "lazy") {
        image.loading = "eager";
      }
    }

    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    const step = Math.max(Math.floor(window.innerHeight * 0.75), 480);

    for (let top = 0; top <= maxScroll; top += step) {
      window.scrollTo(0, top);
      await new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
    }

    window.scrollTo(0, 0);
  });

  await page.waitForFunction(() =>
    Array.from(document.images).every((image) => {
      if (image.closest(".g-gallery") && image.dataset.src && !image.getAttribute("src")) {
        return true;
      }
      const isRendered = image.getClientRects().length > 0;
      if (!isRendered && !image.currentSrc) {
        return true;
      }

      return image.complete && (!image.currentSrc || image.naturalWidth > 0);
    })
  );
  const badPhotos = await page.locator("[data-property-photo]").evaluateAll(nodes => nodes
    .filter(node => {
      if (!node.getClientRects().length) return false;
      const homePath = "/images/homes/" + node.dataset.propertyPhoto + "/";
      if (node.tagName === "IMG" && node.closest(".g-gallery") && node.dataset.src && !node.getAttribute("src")) {
        return !new URL(node.dataset.src, location.href).pathname.startsWith(homePath);
      }
      return node.tagName !== "IMG" || !node.naturalWidth || node.dataset.photoFailed || !new URL(node.currentSrc, location.href).pathname.startsWith(homePath);
    })
    .map(node => ({property: node.dataset.propertyPhoto, src: node.currentSrc || node.dataset.src || "unavailable"})));
  if (badPhotos.length) throw new Error("Refusing visual proof: property photos missing or mismatched " + JSON.stringify(badPhotos));
}

// The phone property pages' slim bar (property-topbar.js) follows an IntersectionObserver, which reports
// some time after the page moves, so it can still be on right after the scroll back to the top.
// A new observer's first report comes after the page's older ones for the same frame: wait for it,
// then for the bar to be hidden.
async function waitForTopbarHidden(page) {
  await page.evaluate(() => new Promise((resolve) => {
    const observer = new IntersectionObserver(() => {
      observer.disconnect();
      resolve();
    });
    observer.observe(document.body);
  }));
  await page.waitForFunction(() => {
    const bar = document.querySelector("[data-topbar]");
    // Wider screens do not render the bar at all.
    return !bar || !bar.getClientRects().length || (!bar.classList.contains("is-on") && getComputedStyle(bar).visibility === "hidden");
  });
}

async function prepareFullPageScreenshot(page) {
  await assertRoutePhotosLoad(page);
  await waitForFonts(page);
  await waitForStableLayout(page);

  // Warm up full-page reflow. Only the subsequent lossless baseline capture is compared.
  await page.screenshot({ fullPage: true, scale: "css", type: "jpeg", quality: 1 });
  await waitForStableLayout(page);
  await waitForTopbarHidden(page);
}

// A phone photo strip scrolls inside its card link, and a focusable element is
// not allowed inside a link. Its extra photos are decorative (empty alt) and the
// link itself is the keyboard path to the home, so the strip is exempt from
// scrollable-region-focusable only; every other rule still checks it.
function withoutPhotoStrips(violation) {
  if (violation.id !== "scrollable-region-focusable") return violation;
  return { ...violation, nodes: violation.nodes.filter((node) => !node.html.includes("data-ts-strip")) };
}

// Axe helpers: drop photo-strip nodes from scrollable-region-focusable (see withoutPhotoStrips).
function axeBlocking(violations) {
  return violations.map(withoutPhotoStrips).filter((violation) => violation.nodes.length);
}

module.exports = {
  assertRoutePhotosLoad,
  axeBlocking,
  withoutPhotoStrips,
  closeTripSheet,
  gotoMarketingRoute,
  openTripSheet,
  prepareFullPageScreenshot,
  registerStableNetwork,
};
