"use strict";
// The desktop booking panel and the phone booking bar, as the live property pages show them.
// Both read the property sheets guest.njk loads, in its order, so a CSS change on the site
// reaches the cards without a hand edit.
const PROPERTY_SHEETS = ["property-desktop", "property-phone", "property-sheets"];
const DESKTOP = 1280;

// Resolves min/max-width media queries for one page width. A card frame is narrower than the
// desktop page it pictures, so the browser would otherwise apply the phone rules to it.
function atWidth(css, width) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let out = "";
  let i = 0;
  while (i < src.length) {
    const at = src.indexOf("@media", i);
    if (at < 0) return out + src.slice(i);
    out += src.slice(i, at);
    const open = src.indexOf("{", at);
    let depth = 1;
    let end = open + 1;
    while (depth > 0) {
      if (open < 0 || end >= src.length) throw new Error("Unbalanced @media block");
      if (src[end] === "{") depth += 1;
      if (src[end] === "}") depth -= 1;
      end += 1;
    }
    const query = src.slice(at + 6, open).trim();
    const body = src.slice(open + 1, end - 1);
    i = end;
    if (!/(?:min|max)-width/.test(query)) {
      out += src.slice(at, end);
      continue;
    }
    if (query.includes(",")) throw new Error(`Width query with a list is not supported: ${query}`);
    const rest = [];
    let applies = true;
    for (const part of query.split(/\s+and\s+/)) {
      const m = /^\((min|max)-width:\s*([\d.]+)px\)$/.exec(part);
      if (m) applies = applies && (m[1] === "min" ? width >= Number(m[2]) : width <= Number(m[2]));
      else if (/-width/.test(part)) throw new Error(`Unsupported width query: ${part}`);
      else rest.push(part);
    }
    if (applies) out += rest.length ? `@media ${rest.join(" and ")}{${body}}` : body;
  }
  return out;
}

// What property-trip-picker.js and guest.js add on load: the "Add date" buttons and the trip text.
function asLoaded(booking) {
  let hits = 0;
  const html = booking
    .replace(/(<label[^>]*>)([^<]+)(<\/label>\s*<input\b[^>]*type="date"[^>]*>)/g, (_, open, name, rest) => {
      hits += 1;
      return `${open}${name}${rest}<button type="button" class="g-dates-hit" aria-label="${name}: Add date. Choose dates"><span>Add date</span></button>`;
    })
    .replace(/(<p data-trip-summary>)[^<]*/, "$1Flexible dates");
  if (hits !== 2) throw new Error(`Booking panel should hold 2 date fields; found ${hits}`);
  return html;
}

module.exports = function propertyBookingCards({ card, GUEST, read, booking, mobileBooking }) {
  const property = PROPERTY_SHEETS.map((name) => read(`src/css/${name}.css`));
  card({
    file: "booking-panel.html",
    group: "Components",
    name: "Property booking panel",
    subtitle: "Desktop, as on the live property pages · phones use the sticky booking bar",
    viewport: [428, 640],
    css: [...GUEST, ...property].map((css) => atWidth(css, DESKTOP)),
    body: `<div class="g-sheets-ready" style="padding:24px">${asLoaded(booking)}</div>`,
  });
  card({
    file: "sticky-cta.html",
    group: "Components",
    name: "Mobile sticky booking bar",
    subtitle: "393px · fixed bottom · must not cover form, nav or content",
    viewport: [393, 200],
    css: [...GUEST, ...property],
    body: `<div style="padding:20px 20px 90px"><p class="g-label">Property page, mobile</p><p class="g-small">The bar appears once the booking panel scrolls out of view. Its button is ink on white.</p></div>${mobileBooking}`,
  });
};
module.exports.atWidth = atWidth;
module.exports.asLoaded = asLoaded;

module.exports.PROPERTY_SHEETS = PROPERTY_SHEETS;
