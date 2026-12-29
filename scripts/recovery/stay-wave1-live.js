"use strict";

// Stay Wave 1 (approved start 2027-01-05): 12 zero-click stay pages forward to their closest remaining page.
const FORWARDED = {
  "4-bedroom-vacation-rentals-florida": "/stays/large-group-vacation-rentals-bradenton/",
  "affordable-vacation-rentals-florida-gulf-coast": "/stays/bradenton-vacation-rentals/",
  "anna-maria-island-beachfront-rentals": "/stays/anna-maria-island-vacation-rentals/",
  "beach-house-rentals-florida-gulf-coast": "/stays/bradenton-vacation-rentals-near-beaches/",
  "florida-gulf-coast-vacation-rentals": "/properties/",
  "family-vacation-rentals-anna-maria-island": "/stays/vacation-rentals-near-anna-maria-island/",
  "large-group-vacation-rentals-anna-maria-island": "/stays/large-group-vacation-rentals-bradenton/",
  "kayaking-vacation-rentals-bradenton": "/stays/bradenton-waterfront-vacation-rentals/",
  "multigenerational-vacation-rentals-florida": "/stays/large-group-vacation-rentals-bradenton/",
  "romantic-getaway-anna-maria-island": "/stays/honeymoon-rentals-anna-maria-island/",
  "week-long-vacation-rentals-florida": "/properties/",
  "bradenton-vacation-rentals-with-hot-tub": "/stays/vacation-rentals-with-pool-and-hot-tub/"
};

const STAY_WAVE1_REDIRECT_TARGETS = Object.entries(FORWARDED).map(([slug, location]) => ({
  path: "/stays/" + slug + "/",
  status: 301,
  followRedirects: false,
  location
}));

module.exports = { STAY_WAVE1_REDIRECT_TARGETS };
