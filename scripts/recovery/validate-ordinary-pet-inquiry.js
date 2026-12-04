// Ordinary-pet inquiry smoke for every current Seascape home page.
const PROPERTY_DETAIL_SMOKE_TARGETS = [
  { path: "/properties/the-oasis/", status: 200 },
  { path: "/properties/river-house/", status: 200 },
  { path: "/properties/sarasota-luxe/", status: 200 },
  { path: "/properties/dockside-dreams/", status: 200 },
  { path: "/properties/bradenton-pool-home/", status: 200 },
  { path: "/properties/blue-house/", status: 200 },
  { path: "/properties/coastal-stay/", status: 200 },
  { path: "/properties/relaxing-oasis/", status: 200 }
];

const PROPERTY_PET_INQUIRY_ROUTES = PROPERTY_DETAIL_SMOKE_TARGETS.map((target) => target.path);

const FAQ_SERVICE_ANIMAL_ROUTES = [
  "/properties/the-oasis/",
  "/properties/river-house/",
  "/properties/dockside-dreams/",
  "/properties/sarasota-luxe/",
  "/properties/bradenton-pool-home/",
  "/properties/blue-house/",
  "/properties/coastal-stay/"
];

const RELAXING_OASIS_SERVICE_ANIMAL_ROUTE = "/properties/relaxing-oasis/";

const STALE_ORDINARY_PET_MARKERS = [
  "One dog under 30 lb may stay",
  "Ask us to confirm pet approval",
  "Dog approval, boat size",
  "Bringing a dog",
  'value="pet approval"'
];

function validateOrdinaryPetInquiry(path, body, requireIncludes, requireExcludes) {
  if (!PROPERTY_PET_INQUIRY_ROUTES.includes(path)) {
    return;
  }

  requireExcludes(path, body, STALE_ORDINARY_PET_MARKERS);

  if (FAQ_SERVICE_ANIMAL_ROUTES.includes(path)) {
    requireIncludes(path, body, [
      "Pets are not permitted at this home.",
      "Service animals are welcome without a pet fee"
    ]);
  }

  if (path === RELAXING_OASIS_SERVICE_ANIMAL_ROUTE) {
    requireIncludes(path, body, [
      "Ordinary pets are not permitted.",
      "Contact us about service or assistance animals before booking."
    ]);
  }
}

module.exports = {
  PROPERTY_DETAIL_SMOKE_TARGETS,
  PROPERTY_PET_INQUIRY_ROUTES,
  FAQ_SERVICE_ANIMAL_ROUTES,
  RELAXING_OASIS_SERVICE_ANIMAL_ROUTE,
  STALE_ORDINARY_PET_MARKERS,
  validateOrdinaryPetInquiry
};
