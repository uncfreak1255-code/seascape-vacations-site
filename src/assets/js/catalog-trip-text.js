/* Trip and search-result text for the properties catalog and phone trip sheet. */
(function () {
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    var date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
  }
  function dateLabel(value) {
    return new Intl.DateTimeFormat("en-US", { month:"short", day:"numeric", year:"numeric", timeZone:"UTC" }).format(new Date(value + "T12:00:00Z"));
  }
  function tripText(trip) {
    var dates = trip.arrive && trip.depart ? dateLabel(trip.arrive) + " – " + dateLabel(trip.depart) : "Flexible dates";
    return dates + (trip.guests ? " · " + (trip.guests === "17" ? "More than 16 guests" : trip.guests + (trip.guests === "1" ? " guest" : " guests")) : "");
  }
  function emptyAvailability(filter) {
    if (filter === "sarasota") return "No Sarasota homes are open for these dates.";
    if (filter !== "all") return "No homes match this filter for these dates.";
    return "No home is open for these dates.";
  }
  function bookingLabel(link, word) {
    link.textContent = word;
    link.setAttribute("aria-label", word + " for " + link.getAttribute("aria-label").replace(/^.*? for /,""));
  }
  function homeName(card) {
    var heading = card.querySelector("h3");
    return heading ? heading.textContent.trim() : card.dataset.property;
  }
  function reasonSentence(card, home) {
    var name = homeName(card);
    if (home.reason === "minimum-stay" && home.minimumStay) return name + " needs " + home.minimumStay + " nights.";
    if (home.reason === "closed-arrival") return name + " cannot be checked into that day.";
    if (home.reason === "closed-departure") return name + " cannot be checked out that day.";
    return name + " is booked those nights.";
  }
  window.SeascapeTripText = { reasonSentence: reasonSentence, bookingLabel: bookingLabel, validDate: validDate, dateLabel: dateLabel, tripText: tripText, emptyAvailability: emptyAvailability };
})();
