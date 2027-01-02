const { test, expect } = require("@playwright/test");

const GUIDE = "/guides/anna-maria-island-beaches/";
const top = (page, id) => page.locator(id).evaluate((el) => el.getBoundingClientRect().top / innerHeight);
/* The page times three small frames, then three larger ones, and keeps a still sky if the larger ones are too slow.
   That depends on how busy the machine is, so each test says how long they take. The email popup stays out of the way. */
const device = (target, frame = 14) => target.addInitScript((ms) => {
  localStorage.setItem("seascape_email_popup_shown", String(Date.now()));
  window.timedFrames = 0;
  WebGLRenderingContext.prototype.readPixels = () => {
    window.timedFrames++;
    const end = performance.now() + (window.timedFrames > 3 ? ms : 0);
    while (performance.now() < end);
  };
  const ask = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...args) { window.seaAsked = true; return ask.apply(this, args); };
}, frame);
const phone = async (browser, options, frame) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...options });
  await device(context, frame);
  return context;
};
/* The page updates in its next drawn frame, which can be slow on a shared machine, so wait for frames and fades, not for time. */
const settle = (page) => page.evaluate(async () => {
  for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  await Promise.allSettled(document.querySelector(".day").getAnimations({ subtree: true }).map((a) => a.finished));
});

test.beforeEach(({ page }) => device(page));

test("src/_includes/partials/photo-day.njk keeps every beach, the comparison and the homes without the script", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(GUIDE);
  await expect(page.locator("h1")).toHaveText("The Best Beaches on Anna Maria Island");
  await expect(page.locator(".day-lead")).toHaveText("Before 10, Manatee. After 10, Coquina.");
  await expect(page.locator(".day-sheet tbody tr")).toHaveCount(5);
  await expect(page.locator(".day-sheet tbody tr").last()).toContainText("Do not swim here");
  for (const card of await page.locator(".day-card").all()) await expect(card).toBeVisible();
  await expect(page.locator(".day-homes b")).toHaveText(["Dockside Dreams", "The Oasis", "River House"]);
  await expect(page.locator(".day-homes .day-dates").last()).toHaveAttribute("href", "/properties/river-house/#check-availability");
  await expect(page.locator(".day-dial")).toBeHidden();
  await context.close();
});

test("src/assets/js/sun-day.js moves the page with the sun and pauses the water", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(GUIDE);
  await expect(page.locator(".day-dial")).toBeVisible();
  const sun = page.locator(".day-dial input");
  await expect(sun).toHaveAttribute("aria-valuetext", "8:00am");
  await sun.focus();
  await page.keyboard.press("ArrowRight");
  await expect(sun).toHaveAttribute("aria-valuetext", "8:20am");
  await page.keyboard.press("End");
  await expect(sun).toHaveAttribute("aria-valuetext", "9:00pm");
  await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
  await expect(sun).toHaveAttribute("aria-valuetext", "8:00am");
  await page.locator('.day-dial a[href="#pg-4"]').click();
  await expect.poll(() => top(page, "#pg-4")).toBeLessThan(0.2);
  await expect(sun).toHaveAttribute("aria-valuetext", "3:45pm");
  await page.locator(".day-pause").click();
  await expect(page.locator(".day-pause")).toHaveAttribute("aria-pressed", "true");
  for (const link of await page.locator(".day-homes a, .day-stay a").all()) await link.click({ trial: true });
});

test("src/assets/js/sun-day-scene.js draws the sea, and without it the page reads with no slider or errors", async ({ page }) => {
  await page.goto(GUIDE);
  expect(await page.evaluate(() => window.sunDayScene.includes("void main"))).toBe(true);
  await expect(page.locator(".day-stage")).toHaveClass(/is-drawn/);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/assets/js/sun-day-scene.js*", (route) => route.abort());
  await page.goto(GUIDE);
  await page.waitForFunction(() => window.seaAsked); // the script has started, and stops here without the drawing
  await settle(page);
  await expect(page.locator(".day-dial")).toBeHidden();
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".day-card")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("a device too slow for the sea keeps the still sky, with no slider", async ({ browser }) => {
  const context = await phone(browser, {}, 70);
  const page = await context.newPage();
  await page.goto(GUIDE);
  await page.waitForFunction(() => window.timedFrames === 6);
  await settle(page);
  await expect(page.locator(".day-stage")).not.toHaveClass(/is-drawn/);
  await expect(page.locator(".day-dial")).toBeHidden();
  await expect(page.locator(".day-card")).toHaveCount(5);
  await context.close();
});

test("a thumb swiping up over the slider scrolls the page, and a tap or sideways slide still moves the sun", async ({ browser }) => {
  const context = await phone(browser);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const swipe = async (x, dx, dy) => {
    await page.goto(GUIDE);
    await expect(page.locator(".day-dial")).toBeVisible();
    const box = await page.locator(".day-dial input").boundingBox();
    const y = box.y + box.height / 2;
    let timestamp = Date.now() / 1000; // evenly timed, or a busy machine makes Chromium misjudge the speed and coast backwards
    const touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints, timestamp: timestamp += 0.016 });
    await touch("touchStart", [{ x, y }]);
    for (let i = 1; i <= 15 && (dx || dy); i++) await touch("touchMove", [{ x: x + dx * i / 15, y: y + dy * i / 15 }]);
    for (let i = 0; i < 8 && (dx || dy); i++) await touch("touchMove", [{ x: x + dx, y: y + dy + i % 2 }]); // the finger stops before it lifts
    await touch("touchEnd", []);
    let last = -1, same = 0; // done once the page has stopped moving and the sun is let go
    await expect.poll(async () => {
      await settle(page);
      const now = await page.evaluate(() => scrollY);
      same = now === last ? same + 1 : 0;
      last = now;
      return same >= 3 && await page.locator(".is-held").count() === 0;
    }, { intervals: [200] }).toBe(true);
    return last;
  };
  for (const x of [200, 300]) {
    const end = await swipe(x, 0, -300);
    expect(end).toBeGreaterThan(150);
    expect(end).toBeLessThan(450);
  }
  expect(await swipe(200, 0, 0)).toBeGreaterThan(3000);
  expect(await swipe(41, 160, 0)).toBeGreaterThan(3000);
  await context.close();
});

test("the sun holds still for readers who ask for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(GUIDE);
  await expect(page.locator(".day-dial")).toBeVisible();
  await expect(page.locator(".day-pause")).toBeHidden();
  const sun = page.locator(".day-dial input");
  await sun.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('.day-dial a[href="#pg-2"]')).toHaveAttribute("aria-current", "true");
});

test("the pause button works by tap at the top of a phone or tablet, and nothing covers it further down", async ({ browser }) => {
  for (const [width, height] of [[390, 844], [768, 1024]]) {
    const context = await phone(browser, { viewport: { width, height }, reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.goto(GUIDE);
    const pause = page.locator(".day-pause");
    await expect(pause).toBeVisible();
    const box = await pause.boundingBox();
    await page.touchscreen.tap(box.x + 22, box.y + 22);
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    const { covered, reached } = await page.evaluate(async () => {
      const covered = [], button = document.querySelector(".day-pause"), end = document.querySelector(".day").offsetHeight - innerHeight;
      let reached = 0;
      const look = () => {
        if (button.classList.contains("is-away")) return "away";
        const b = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(b.x + 22, b.y + 22)) ? "reached" : "covered";
      };
      for (let y = 0; y < end && covered.length < 3; y += 150) {
        scrollTo({ top: y, behavior: "instant" });
        const limit = performance.now() + 3000;
        do await new Promise(requestAnimationFrame); while (look() === "covered" && performance.now() < limit);
        if (look() === "covered") covered.push(y);
        if (look() === "reached") reached++;
      }
      return { covered, reached };
    });
        expect(covered).toEqual([]);
    expect(reached).toBeGreaterThan(10); // stepping aside everywhere would not count
    await context.close();
  }
});

test("a returning guest on a phone gets the saved $50 offer right after the opening, and nobody else sees it", async ({ browser }) => {
  const context = await phone(browser);
  const page = await context.newPage();
  const topOf = (sel) => page.locator(sel).evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.goto(GUIDE);
  await expect(page.locator(".guide-save50-module")).toBeHidden();
  await expect(page.locator(".day .guide-save50-module")).toHaveCount(0);
  await page.goto(`${GUIDE}?utm_campaign=guest_social_proof`);
  const offer = page.locator(".guide-save50-module");
  await expect(offer).toBeVisible();
  expect(await topOf(".guide-save50-module")).toBeLessThan(1300);
  expect(await topOf(".guide-save50-module")).toBeGreaterThanOrEqual(844);
  await expect(offer.locator(".guide-save50-value")).toHaveCSS("color", "rgb(27, 27, 27)");
  await offer.locator(".guide-save50-copy").click({ trial: true });
  await context.close();
});

for (const [name, width, height, steps] of [["a laptop, after moving the sun", 1280, 800, 4], ["a narrow window", 640, 800, 0], ["a phone", 390, 844, 0]]) {
  test(`the keyboard reaches every beach in turn, and each focused link can be seen, on ${name}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height });
    await page.goto(GUIDE);
    await expect(page.locator(".day-dial")).toBeVisible();
    await page.locator(".day-dial input").focus();
    for (let i = 0; i < steps; i++) await page.keyboard.press("ArrowRight");
    for (const link of await page.locator(".day-dial a").all()) {
      await page.keyboard.press("Tab");
      await expect(page.locator(".day-dial")).not.toHaveClass(/is-held/); // only then can the slider step aside
      await settle(page);
      await expect(link).toBeFocused();
      const seen = await link.evaluate((el) => {
        const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return { opacity: getComputedStyle(el.parentElement).opacity, dial: getComputedStyle(el.closest(".day-dial")).opacity, onTop: el === hit };
      });
      expect(seen).toEqual({ opacity: "1", dial: "1", onTop: true });
      await expect(link).toHaveCSS("outline-color", "rgb(255, 255, 255)");
    }
  });
}

test("a mouse press that is never let go does not leave the sea over the beaches", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  const cdp = await page.context().newCDPSession(page);
  for (const [button, along] of [["right", 0], ["left", 0], ["left", 300]]) {
    await page.goto(GUIDE);
    await expect(page.locator(".day-dial")).toBeVisible();
    const box = await page.locator(".day-dial input").boundingBox();
    const at = { x: box.x + 21 + along, y: box.y + box.height / 2 };
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button, clickCount: 1 });
    if (along) await expect(page.locator(".day-dial")).toHaveClass(/is-held/);
    await settle(page);
    await page.evaluate(() => document.querySelector("#pg-1").scrollIntoView({ block: "start", behavior: "instant" }));
    await expect.poll(() => page.locator("#pg-1").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + 60, r.y + 200)) && !document.querySelector(".is-held");
    })).toBe(true);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button, clickCount: 1 });
  }
});
