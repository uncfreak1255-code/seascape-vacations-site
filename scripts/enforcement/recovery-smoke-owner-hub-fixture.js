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
      <p>Seascape Vacations is an owner-operated vacation rental manager</p>
      <a href="#owner-cta" data-placement="local-alternative">Request your 48-hour revenue review</a>
      <h1>Local vacation rental management</h1>
      <p>Eight homes. One local team. The two owners run it themselves, with no account manager in between.</p>
      <p>Three quick details. Sawyer or Patrick reads your request and sends back a one-page review.</p>
      <ol class="g-owner-rows">
        <li id="listing">01</li><li id="pricing">02</li><li id="guest-screening">03</li><li id="cleaning-maintenance">04</li><li id="payouts">05</li>
      </ol>
      <details><summary>How do you screen guests?</summary><p>Guest screening, messaging and the stay itself are handled by a local person, not a call center. You reach the people who run your home.</p></details>
      <details><summary>Where is my home listed, and how do you fill the calendar?</summary><p>We list your home on Airbnb, Vrbo and our own booking site.</p></details>
      <details><summary>When do I get paid, and how do I see how the home is doing?</summary><p>You are paid monthly once stay payouts land.</p></details>
      <h2>Vacation rental management fees in Bradenton and Sarasota</h2>
      <p>${FEE_PASSAGE}</p>
      <a href="#owner-cta">Get my review</a>
      <a href="/property-management/airbnb-management-services-sarasota/">Airbnb management in Sarasota</a>
      ${form}
      <h2>What we do for your home</h2>
      <h2>${whyTitle}</h2>
      <h2>The homes we manage</h2>
      ${extraMain}
    </main>
  `;
}

module.exports = { FEE_PASSAGE, ownerHubBody };
