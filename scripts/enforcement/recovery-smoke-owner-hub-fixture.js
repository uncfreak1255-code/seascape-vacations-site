"use strict";

const FEE_PASSAGE =
  "Vacation rental management fees in Bradenton and Sarasota. Seascape Vacations charges most homes a 20% management fee on net rent, not gross. A separate admin fee of $85 a month pays for booking and accounting software. Listing on Airbnb, Vrbo, Google, our direct website and more. You get a monthly owner statement and payout, with tourism and sales taxes remitted for you. Fee details as of December 11, 2026. Sawyer and Patrick answer at (941) 704-8545.";

function ownerHubBody({
  formName = '"owner-revenue-teardown"',
  whyTitle = "Why an eight-home operator",
  prefix = "",
  includeForm = true,
  extraMain = ""
} = {}) {
  const form = includeForm
    ? `<form name=${formName} method="POST">
      <input type="text" name="property_address" required>
      <input type="text" name="name" required>
      <input type="text" name="phone_or_email" required>
      <button type="submit">Get my review</button>
      <a href="tel:+19417048545" data-placement="hero-call-text">Prefer to call or text? (941) 704-8545</a>
    </form>`
    : "";
  return `${prefix}
    <main>
      <h2>Is Seascape a local alternative to Vacasa or Evolve?</h2>
      <p>Seascape Vacations is an owner-operated vacation rental manager. Most homes pay a 20% management fee on net rent, not gross, plus $85 a month for booking and accounting software.</p>
      <a href="#owner-cta" data-placement="local-alternative">Request your 48-hour revenue review</a>
      <h1>Know what your home earned <em>and what needs attention.</em></h1>
      <p>Eight homes. One local team.</p>
      <h2>Vacation rental management fees in Bradenton and Sarasota</h2>
      <p>${FEE_PASSAGE}</p>
      <a href="#owner-cta">Get my review</a>
      ${form}
      <h2>What we do for your home</h2>
      <h2>${whyTitle}</h2>
      <h2>The homes we manage</h2>
      ${extraMain}
    </main>
  `;
}

module.exports = { FEE_PASSAGE, ownerHubBody };
