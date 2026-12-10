// Shared by live smoke; keep the approved offer, catalog size and authority confirmation intact.
const { homeOperator } = require("../enforcement/home-count-word");

module.exports = function hasOwnerOfferSurface(body, homeCountWord) {
  return /Know what your home earned <em>and what needs attention\.<\/em>/.test(body)
    && new RegExp(`\\b${homeCountWord} homes\\. One local team\\.`, "i").test(body)
    && body.includes("What we do for your home")
    && body.includes(`Why ${homeOperator(homeCountWord)}`)
    && body.includes("The homes we manage")
    && body.includes("Get my review")
    && /name=["']property_address["']/.test(body)
    && /name=["']phone_or_email["']/.test(body)
    && body.includes("tel:+19417048545")
    && /name=["']owner-revenue-teardown["']/.test(body)
    && body.includes('href="#owner-cta"');
};
