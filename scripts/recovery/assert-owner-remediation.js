function assertOwnerHeroRemediation({ expectContains, expectNotContains, expectMatches }) {
  expectContains("_site/property-management/index.html", 'name="owner-revenue-teardown"');
  expectContains("_site/property-management/index.html", 'name="property_address"');
  expectContains("_site/property-management/index.html", 'name="name"');
  expectContains("_site/property-management/index.html", 'name="phone_or_email"');
  expectContains("_site/property-management/index.html", 'href="tel:+19417048545"');
  expectContains("_site/property-management/index.html", 'data-placement="hero-call-text"');
  expectNotContains("_site/property-management/index.html", 'name="submitter_authority"');
  expectNotContains("_site/property-management/index.html", 'name="owner_statement"');
  expectContains(
    "_site/property-management/airbnb-management-services-sarasota/index.html",
    'name="submitter_authority" value="owner_or_authorized_representative" required'
  );
  expectContains(
    "_site/property-management/revenue-review-requested/index.html",
    "We confirm property ownership or authorized management before sharing property-specific details."
  );
  expectMatches(
    "_site/property-management/index.html",
    /<button class="g-button" type="submit" data-track-event="owner_primary_cta_click" data-page-slug="property-management" data-placement="hero-review-form">Get my review<\/button>/,
    "property management hero field button"
  );
  expectMatches(
    "_site/property-management/index.html",
    /<a\b(?=[^>]*href="#owner-cta")(?=[^>]*data-track-event="owner_primary_cta_click")(?=[^>]*data-placement="review-section")[^>]*>Request a revenue review<\/a>/,
    "property management mid-page review CTA"
  );
  expectMatches(
    "_site/property-management/index.html",
    /<form class="owner-address" action="#owner-cta" data-owner-address>\s*<label for="owner-address">Request a revenue review<\/label>[\s\S]*?<button\b(?=[^>]*type="submit")(?=[^>]*data-track-event="owner_primary_cta_click")(?=[^>]*data-placement="hero")[^>]*>[\s\S]*?<\/form>/,
    "property management hero CTA"
  );
}

module.exports = { assertOwnerHeroRemediation };
