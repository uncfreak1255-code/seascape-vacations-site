const moneyRoutes = [
  {slug:"guide-weather",path:"/guides/anna-maria-island-weather/",readySelector:".climate-plots"},
  {slug:"stay-family-pool", path:"/stays/family-vacation-rentals-anna-maria-island/", readySelector:"main h1"},
  {slug:"guide-ami-vs-longboat",path:"/guides/anna-maria-island-vs-longboat-key/",readySelector:"main h1"},
  {slug:"guide-ami-vs-clearwater",path:"/guides/anna-maria-island-vs-clearwater-beach/",readySelector:"main h1"},
  {slug:"guides-index", path:"/guides/", readySelector:"main h1"},
  {slug:"about-seascape", path:"/about-us/", readySelector:"main h1"},
  {slug:"stay-bradenton-near-beaches", path:"/stays/bradenton-vacation-rentals-near-beaches/", readySelector:"main h1"},
  ...["dockside-dreams", "the-oasis", "sarasota-luxe", "river-house", "bradenton-pool-home", "blue-house", "coastal-stay"].map(slug => ({slug, path:`/properties/${slug}/`, readySelector:"[data-property-page] h1"})),
  {
    slug: "home",
    path: "/",
    // The hero H1 is visually hidden on phones, so wait for the home cards, which every width shows.
    readySelector: ".g-postcard",
  },
  {
    slug: "property-management",
    path: "/property-management/",
    readySelector: "#owner-title",
    screenshot: {
      maxDiffPixels: 30_000,
      maxDiffPixelRatio: 0.003,
      timeout: 20_000,
    },
  },
  {
    slug: "owner-fee-revenue-leak-benchmark-2026",
    path: "/research/owner-fee-revenue-leak-benchmark-2026/",
    readySelector: "main h1",
  },
  {
    slug: "how-seascape-protects-owner-net-2026",
    path: "/research/how-seascape-protects-owner-net-2026/",
    readySelector: "main h1",
    screenshot: {
      maxDiffPixels: 15_000,
      maxDiffPixelRatio: 0.012,
    },
  },
  {
    slug: "properties-catalog",
    path: "/properties/",
    readySelector: "main h1",
  },
  {
    slug: "guide-rainy-day",
    path: "/guides/rainy-day-activities-bradenton-sarasota/",
    readySelector: "main h1",
  },
  {
    slug: "guide-bradenton-vs-sarasota",
    path: "/guides/bradenton-vs-sarasota/",
    readySelector: "main h1",
  },
  {
    slug: "guide-ami-vs-siesta-key",
    path: "/guides/anna-maria-island-vs-siesta-key/",
    readySelector: "main h1",
  },
  {
    slug: "guide-siesta-vs-ami-families",
    path: "/guides/siesta-key-vs-anna-maria-island-families/",
    readySelector: "h1",
  },
  {
    slug: "guide-ami-vacation-cost",
    path: "/guides/anna-maria-island-vacation-cost/",
    readySelector: "main h1",
  },
  {
    slug: "guide-ami-need-a-car",
    path: "/guides/do-you-need-a-car-anna-maria-island/",
    readySelector: "main h1",
  },
  {
    slug: "guide-ami-how-to-get-to",
    path: "/guides/how-to-get-to-anna-maria-island/",
    readySelector: "main h1",
  },
  {
    slug: "guide-ami-flights",
    path: "/guides/flights-to-anna-maria-island/",
    readySelector: "main h1",
  },
  {
    slug: "guide-ami-srq",
    path: "/guides/srq-airport-to-anna-maria-island/",
    readySelector: "main h1",
  },
  {
    slug: "guide-shelling-florida",
    path: "/guides/shelling-guide-florida/",
    readySelector: ".journal-cover h1",
  },
  {
    // One of the 26 routes generated from property-management.njk. Its header
    // CTA comes from per-page data, so the template needs its own coverage;
    // testing only /property-management/ missed a header that overflowed every
    // phone width across the whole family.
    slug: "owner-airbnb-management-sarasota",
    path: "/property-management/airbnb-management-services-sarasota/",
    readySelector: "main h1",
  },
  {
    slug: "guest-support",
    path: "/guest-support/",
    readySelector: "main h1",
  },
  {
    slug: "concierge-services",
    path: "/services/concierge-services/",
    readySelector: "main h1",
  },
  {
    slug: "stay-fishing-vacation-rentals-bradenton",
    path: "/stays/fishing-vacation-rentals-bradenton/",
    readySelector: "main h1",
  },
];

module.exports = {
  moneyRoutes,
};
