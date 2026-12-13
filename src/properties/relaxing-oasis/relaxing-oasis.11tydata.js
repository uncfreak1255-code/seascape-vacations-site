// Share verified facts with the homepage and catalog.
const fallbackProperties = require("../../_data/properties-fallback.json");
const { normalizeProperties } = require("../../_data/properties");

const slug = "relaxing-oasis";
const verified = fallbackProperties.find((property) => property.slug === slug);
// VacationRental schema fields come from the same normalizer as every other home.
const { schemaIdentifier, latitude, longitude, postalCode } = normalizeProperties([verified])[0];

module.exports = {
  propertyDetails: { ...verified, schemaIdentifier, latitude, longitude, postalCode }
};
