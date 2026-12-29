function homeName(card) {
  var heading = card.querySelector("h3");
  return heading ? heading.textContent.trim() : card.dataset.property;
}
function reasonSentence(card, home) {
  var name = homeName(card);
  if (home.reason === "minimum-stay" && home.minimumStay) return name + " needs " + home.minimumStay + " nights.";
  if (home.reason === "maximum-stay" && home.maximumStay) return name + " has a " + home.maximumStay + "-night limit for this check-in date.";
  if (home.reason === "closed-arrival") return name + " cannot be checked into that day.";
  if (home.reason === "closed-departure") return name + " cannot be checked out that day.";
  return name + " is booked those nights.";
}
// The family guide also uses the catalog, without the desktop search panel.
var options = document.getElementById("empty-date-options");
export function showReasons(homes, bySlug) {
  if (!options) return;
  options.querySelector("details").hidden = false;
  options.querySelector("details").open = false;
  options.querySelector("p").textContent = homes.map(function (card) {
    return reasonSentence(card, bySlug.get(card.dataset.property));
  }).join(" ");
}
