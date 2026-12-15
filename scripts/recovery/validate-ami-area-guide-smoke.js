// Keep AMI area-guide snippet assertions beside the smoke entry point without
// growing its file-size budget.
function validateAmiAreaGuideSmoke(path, body, requireIncludes, requireExcludes) {
  if (path !== "/guides/anna-maria-island-area-guide/") {
    return;
  }
  requireIncludes(path, body, [
    '<h1 class="area-hero-title">',
    "mainland Bradenton"
  ]);
  requireExcludes(path, body, [
    "Luxury Beach Homes",
    "US Beach Destination",
    "Daily Dolphin Sightings",
    "Global Shelling",
    "Conde Nast Winner",
    "Condé Nast Winner"
  ]);
}

module.exports = validateAmiAreaGuideSmoke;
