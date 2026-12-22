// How to put a property page into each booking state, through the local-only
// network fixture. Used by booking-states.e2e.ts and `npm run drive`.
// State names belong to src/assets/js/guest.js (renderBooking); the transition
// table is docs/architecture/state-machines.md section 2.
import type { App } from "e2e";
import type { Browser } from "@e2e-dev/web";

import type { AvailabilityReply, NetworkState } from "./site-flows-network";

// After the fixture clock's fixed "today", 2026-10-04. Seven nights.
const STAY = { arrive: "2026-11-07", depart: "2026-11-14" };

type Recipe = {
  how: string;
  /** Carried in the page URL, as a link from the catalog does. */
  guests?: (maxGuests: number) => number;
  /** Entered in the page's date fields. */
  dates?: { arrive: string; depart: string };
  reply?: AvailabilityReply;
  /** Leave the availability check unanswered until the caller releases it. */
  hold?: true;
};

const couple = () => 2;

export const bookingRecipes: Record<string, Recipe> = {
  none: { how: "no dates chosen" },
  invalid: { how: "departure before arrival", guests: couple, dates: { arrive: STAY.depart, depart: STAY.arrive } },
  oversized: { how: "one guest more than the home sleeps", guests: (max) => max + 1, dates: STAY },
  pending: { how: "availability answer held back", guests: couple, dates: STAY, hold: true },
  open: { how: "dates open, 2 guests", guests: couple, dates: STAY, reply: { bookable: true } },
  "needs-guests": { how: "dates open, no group size", dates: STAY, reply: { bookable: true } },
  booked: { how: "nights already booked", guests: couple, dates: STAY, reply: { bookable: false, reason: "booked" } },
  restricted: { how: "7 nights against a 10-night minimum", guests: couple, dates: STAY, reply: { bookable: false, reason: "minimum-stay", minimumStay: 10 } },
  failed: { how: "availability check answers 503", guests: couple, dates: STAY, reply: { status: 503, bookable: false } },
};

type Session = { app: App; browser: Browser };
type BookingControl = { text: string; where: string; href: string | null; visible: boolean };

export type BookingEvidence = {
  /** The state the page itself reports; null when the booking script never set one. */
  reached: string | null;
  message: string;
  /** False when the page sets the message but this device does not display it. */
  messageVisible: boolean;
  /** Set only when the page's checkout link really opens /checkout/. */
  checkoutLink: string | null;
  /** The same link when it falls back to the home's listing page. */
  listingLink: string | null;
  controls: BookingControl[];
  events: Array<Record<string, unknown>>;
};

/** Drives one home toward `state`. Stops when the page reports it, or at the timeout. */
export async function driveBooking(
  { app, browser }: Session,
  network: NetworkState,
  { home, maxGuests, state, recipe = bookingRecipes[state], timeout = 8000 }:
    { home: string; maxGuests: number; state: string; recipe?: Recipe; timeout?: number },
) {
  let release = () => {};
  const hold = recipe.hold ? new Promise<void>((resolve) => { release = resolve; }) : undefined;
  network.availabilityHomes = [home];
  network.availabilityReplies.push({ bookable: true, ...recipe.reply, hold });

  const path = `/properties/${home}/${recipe.guests ? `?guests=${recipe.guests(maxGuests)}` : ""}`;
  try {
    await app.open(path);
    if (recipe.dates) {
      // The same fields and events the phone's calendar Save uses (property-trip-calendar.js).
      await browser.evaluate(({ arrive, depart }) => {
        const form = document.querySelector("form[data-booking-url]")!;
        const fields = [[".g-arrive", arrive], [".g-depart", depart]].map(([selector, value]) => {
          const field = form.querySelector(selector) as HTMLInputElement;
          field.value = value;
          return field;
        });
        for (const field of fields) field.dispatchEvent(new Event("input", { bubbles: true }));
        fields[1].dispatchEvent(new Event("change", { bubbles: true }));
      }, recipe.dates);
    }
    await settle(browser, state, timeout);
  } catch (error) {
    release();
    throw error;
  }
  return { path, release };
}

const readState = (browser: Browser) => browser.evaluate(
  () => document.querySelector("form[data-booking-url]")?.getAttribute("data-availability-state") ?? null,
);

async function settle(browser: Browser, wanted: string, timeout: number) {
  const deadline = Date.now() + timeout;
  let seen = await readState(browser);
  while (Date.now() < deadline) {
    if (seen === wanted) {
      // A state the page only passes through does not count.
      await new Promise((resolve) => setTimeout(resolve, 250));
      seen = await readState(browser);
      if (seen === wanted) return seen;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
    seen = await readState(browser);
  }
  return seen;
}

/** Reads what the page shows now, in one evaluation, so the parts belong together. */
export function readBooking(browser: Browser): Promise<BookingEvidence> {
  return browser.evaluate(() => {
    const form = document.querySelector("form[data-booking-url]");
    const status = form?.querySelector(".g-form-status");
    const link = document.querySelector("[data-property-checkout]")?.getAttribute("href") ?? null;
    const opensCheckout = link !== null && new URL(link, location.href).pathname.startsWith("/checkout/");
    const layer = (window as typeof window & { dataLayer?: any[] }).dataLayer ?? [];
    return JSON.parse(JSON.stringify({
      reached: form?.getAttribute("data-availability-state") ?? null,
      message: status?.textContent?.trim() ?? "",
      messageVisible: (status?.getClientRects().length ?? 0) > 0,
      checkoutLink: opensCheckout ? link : null,
      listingLink: opensCheckout ? null : link,
      controls: [...document.querySelectorAll("[data-booking-action]")].map((control) => ({
        text: control.textContent?.trim() ?? "",
        where: control.closest(".g-mobile-booking") ? "bottom bar" : control.closest(".g-booking") ? "booking panel" : "page",
        href: control.getAttribute("href"),
        visible: control.getClientRects().length > 0,
      })),
      events: layer.filter((entry) => entry.event).map((entry) => ({ event: entry.event, ...entry.payload })),
    }));
  });
}
