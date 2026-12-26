const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const projectRoot = path.resolve(__dirname, "../..");

test("june 12 404 alert routes redirect to current live destinations", () => {
  const redirects = fs.readFileSync(path.join(projectRoot, "src", "_redirects"), "utf8");

  for (const redirectRule of [
    "/book-direct/   /guides/booking-direct-vacation-rentals/   301",
    "/stays/book-direct-vs-airbnb-vrbo/   /guides/booking-direct-vacation-rentals/   301",
    "/stays/cortez-village-vacation-rentals/   /stays/bradenton-vacation-rentals-near-beaches/   301",
    "/stays/memorial-day-weekend-rentals-florida/   /properties/   301",
    "/stays/palmetto-vacation-rentals-florida/   /guides/bradenton-area-guide/   301",
    // 2026-07-24: repointed to indexable destinations — the previous targets are
    // in staysNoindexSlugs, so the 301s were dropping legacy equity entirely.
    "/stays/pet-friendly-vacation-rentals-anna-maria-island/   /guides/pet-friendly-anna-maria-island/   301",
    "/stays/spring-break-vacation-rentals-florida-gulf-coast/   /stays/family-vacation-rentals-anna-maria-island/   301",
    "/stays/sunset-cruise-vacation-rentals-bradenton/   /guides/things-to-do-bradenton-fl/   301",
    "/stays/vacation-rentals-with-outdoor-kitchen-florida/   /properties/   301",
    "/stays/vacation-rentals-with-private-pool-florida/   /stays/anna-maria-island-homes-with-pool/   301"
  ]) {
    assert.equal(redirects.includes(redirectRule), true, `Expected redirects to include ${redirectRule}`);
  }
});
