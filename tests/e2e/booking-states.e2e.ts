import { test } from "@e2e-dev/web";
import { expect } from "e2e";

import { bookingRecipes, driveBooking, readBooking } from "./booking-states";
import { createNetworkState, installFixtureClock, installLocalOnlyRoutes } from "./site-flows-network";

for (const state of Object.keys(bookingRecipes)) {
  test(`booking recipe reaches ${state}`, async ({ app, browser }) => {
    const network = createNetworkState();
    await installFixtureClock(browser);
    await installLocalOnlyRoutes(browser, network);
    const { release } = await driveBooking({ app, browser }, network, { home: "blue-house", maxGuests: 11, state });
    const evidence = await readBooking(browser);
    release();
    expect(evidence.reached).toBe(state);
    expect(/\/checkout\//.test(evidence.checkoutLink ?? "")).toBe(state === "open");
    expect(network.checkoutRequests).toEqual([]);
    expect(network.blockedExternalRequests).toEqual([]);
  });
}

test("a booking state the page never enters is reported as the state it did reach", async ({ app, browser }) => {
  const network = createNetworkState();
  await installFixtureClock(browser);
  await installLocalOnlyRoutes(browser, network);
  await driveBooking({ app, browser }, network, {
    home: "blue-house", maxGuests: 11, state: "booked", recipe: bookingRecipes.open, timeout: 1500,
  });
  expect((await readBooking(browser)).reached).toBe("open");
});
