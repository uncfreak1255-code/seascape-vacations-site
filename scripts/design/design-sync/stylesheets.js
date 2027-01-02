// The live stylesheets design-sync copies verbatim to waterline/<name>.css.
// guest.css loses its @font-face blocks (fonts.css carries them); trip-sheet.css
// gains trip-sheet-cards.css, as eleventy.config.js ships it. Add a sheet here and
// in templates/README.md together.
module.exports = ["base", "guest", "motion", "arrival", "catalog", "catalog-card", "about", "property-gallery", "property-sheets", "owner", "planning-guide", "guide-v4", "comparison-guide", "activity-guide", "trip-sheet", "island-locator", "fact-strip", "disclosure", "photo-lightbox", "shell-v4", "home-deck", "home-desktop"];
