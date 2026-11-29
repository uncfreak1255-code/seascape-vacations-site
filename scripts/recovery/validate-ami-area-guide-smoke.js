// Keep AMI area-guide snippet assertions beside the smoke entry point without
// growing its file-size budget.
function validateAmiAreaGuideSmoke(path, body, requireIncludes, requireExcludes) {
  if (path !== "/guides/anna-maria-island-area-guide/") {
    return;
  }
  requireIncludes(path, body, [
    "<title>Anna Maria Island Vacation Rentals | Nearby Pool Homes</title>",
    "Nearby Pool Homes",
    "mainland Bradenton vacation homes near Anna Maria Island"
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
