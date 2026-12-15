// Shared by live smoke; keep the approved offer, catalog size and authority confirmation intact.
const { homeOperator } = require("../enforcement/home-count-word");

module.exports = function hasOwnerOfferSurface(body, homeCountWord) {
  return new RegExp(`\\b${homeCountWord} homes\\. One local team\\.`, "i").test(body)
    && body.includes(homeOperator(homeCountWord))
    && /name=["']property_address["']/.test(body)
    && /name=["']phone_or_email["']/.test(body)
    && body.includes("tel:+19417048545")
    && /name=["']owner-revenue-teardown["']/.test(body)
    && body.includes('href="#owner-cta"');
};
