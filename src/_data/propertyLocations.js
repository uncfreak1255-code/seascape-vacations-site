"use strict";

// Neighborhood maps for property pages. Centers are area-level (~1 mi radius),
// deliberately offset from any known house coordinate. Drive-time lines are
// only phrases that already exist in this repo's published copy.

module.exports = {
  "coastal-stay": {
    place: "Bradenton, Florida",
    areaLabel: "Village Green, west Bradenton",
    mapSrc: "/images/maps/coastal-stay.webp",
    mapWidth: 700,
    mapHeight: 520,
    // No approved drive-time line for Coastal in repo copy (skip Airbnb's AMI line).
    driveTime: null,
    center: { lat: 27.4938, lng: -82.6405 }
  },
  "dockside-dreams": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton",
    mapSrc: "/images/maps/dockside-dreams.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json label+value for Dockside Dreams.
    driveTime: "Bradenton Beach is 2.9 miles away — about 10 minutes via the Palma Sola Causeway",
    center: { lat: 27.4733, lng: -82.6644 }
  },
  "the-oasis": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/the-oasis.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json decision highlight value (exact wording).
    driveTime: "The Oasis is 5.1 miles from IMG - 10 minutes on a weekday morning",
    center: { lat: 27.4952, lng: -82.6414 }
  },
  "river-house": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/river-house.webp",
    mapWidth: 700,
    mapHeight: 520,
    // Skip the "15 minutes to Anna Maria Island" phrasing (Airbnb-sourced).
    driveTime: null,
    center: { lat: 27.5174, lng: -82.6265 }
  },
  "blue-house": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/blue-house.webp",
    mapWidth: 700,
    mapHeight: 520,
    driveTime: null,
    center: { lat: 27.5137, lng: -82.6362 }
  },
  "bradenton-pool-home": {
    place: "Bradenton, Florida",
    areaLabel: "Near IMG Academy",
    mapSrc: "/images/maps/bradenton-pool-home.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json stay-near-IMG copy.
    driveTime: "About 2.6 miles from IMG Academy, around 7 minutes by car",
    center: { lat: 27.4777, lng: -82.6048 }
  },
  "relaxing-oasis": {
    place: "Bradenton, Florida",
    // OpenStreetMap places the home's area-level point (27.49, -82.60) in West Bradenton.
    areaLabel: "West Bradenton",
    mapSrc: "/images/maps/relaxing-oasis.webp",
    mapWidth: 700,
    mapHeight: 520,
    driveTime: null,
    center: { lat: 27.4960, lng: -82.5930 }
  },
  "sarasota-luxe": {
    place: "Sarasota, Florida",
    areaLabel: "Downtown Sarasota",
    mapSrc: "/images/maps/sarasota-luxe.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json Sarasota Luxe FAQ wording.
    driveTime: "Lido Beach is 3 miles away (about 10 minutes). Siesta Key is 6 miles south, roughly 15-20 minutes",
    center: { lat: 27.3403, lng: -82.526 }
  }
};
