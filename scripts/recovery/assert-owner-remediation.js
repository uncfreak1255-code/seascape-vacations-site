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
    "Your submission records that you are the property owner or an authorized representative for this property."
  );
  expectMatches(
    "_site/property-management/index.html",
    /<button class="g-button" type="submit" data-track-event="owner_primary_cta_click" data-page-slug="property-management" data-placement="hero-review-form">Get my review<\/button>/,
    "property management hero field button"
  );
}

module.exports = { assertOwnerHeroRemediation };
