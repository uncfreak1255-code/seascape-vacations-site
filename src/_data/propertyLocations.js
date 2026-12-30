"use strict";

// Neighborhood maps for property pages. Centers are area-level (~1 mi radius),
// deliberately offset from any known house coordinate. Drive-time lines are
// only phrases that already exist in this repo's published copy.
//
// zoom: OpenStreetMap tile zoom for scripts/maps/build-area-maps.js. Use 12–13
// so guests see island/beach context (AMI for Bradenton; Lido/Siesta for Sarasota).
// Centers sit on land so the neighborhood circle does not read as "in the water."

module.exports = {
  "coastal-stay": {
    place: "Bradenton, Florida",
    areaLabel: "Village Green, west Bradenton",
    mapSrc: "/images/maps/coastal-stay.webp",
    mapWidth: 700,
    mapHeight: 520,
    // No approved drive-time line for Coastal in repo copy (skip Airbnb's AMI line).
    driveTime: null,
    zoom: 13,
    center: { lat: 27.4905, lng: -82.6335 }
  },
  "dockside-dreams": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton",
    mapSrc: "/images/maps/dockside-dreams.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json label+value for Dockside Dreams.
    driveTime: "Bradenton Beach is 2.9 miles away — about 10 minutes via the Palma Sola Causeway",
    zoom: 13,
    // Center on the residential streets west of the wetland north of Cortez Road.
    center: { lat: 27.4661, lng: -82.6617 }
  },
  "the-oasis": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/the-oasis.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json decision highlight value (exact wording).
    driveTime: "The Oasis is 5.1 miles from IMG - 10 minutes on a weekday morning",
    zoom: 13,
    center: { lat: 27.4925, lng: -82.6340 }
  },
  "river-house": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/river-house.webp",
    mapWidth: 700,
    mapHeight: 520,
    // Skip the "15 minutes to Anna Maria Island" phrasing (Airbnb-sourced).
    driveTime: null,
    zoom: 12,
    // Land center south of the Manatee River shoreline.
    center: { lat: 27.5060, lng: -82.6280 }
  },
  "blue-house": {
    place: "Bradenton, Florida",
    areaLabel: "West Bradenton / Palma Sola",
    mapSrc: "/images/maps/blue-house.webp",
    mapWidth: 700,
    mapHeight: 520,
    driveTime: null,
    zoom: 12,
    center: { lat: 27.5055, lng: -82.6325 }
  },
  "bradenton-pool-home": {
    place: "Bradenton, Florida",
    areaLabel: "Near IMG Academy",
    mapSrc: "/images/maps/bradenton-pool-home.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json stay-near-IMG copy.
    driveTime: "About 2.6 miles from IMG Academy, around 7 minutes by car",
    zoom: 12,
    center: { lat: 27.4755, lng: -82.5975 }
  },
  "relaxing-oasis": {
    place: "Bradenton, Florida",
    // OpenStreetMap places the home's area-level point (27.49, -82.60) in West Bradenton.
    areaLabel: "West Bradenton",
    mapSrc: "/images/maps/relaxing-oasis.webp",
    mapWidth: 700,
    mapHeight: 520,
    driveTime: null,
    zoom: 12,
    center: { lat: 27.4935, lng: -82.5915 }
  },
  "sarasota-luxe": {
    place: "Sarasota, Florida",
    areaLabel: "Downtown Sarasota",
    mapSrc: "/images/maps/sarasota-luxe.webp",
    mapWidth: 700,
    mapHeight: 520,
    // seoPages.json Sarasota Luxe FAQ wording.
    driveTime: "Lido Beach is 3 miles away (about 10 minutes). Siesta Key is 6 miles south, roughly 15-20 minutes",
    zoom: 12,
    center: { lat: 27.3375, lng: -82.5315 }
  }
};
