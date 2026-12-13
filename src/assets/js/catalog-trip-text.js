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
  function syncOpenings(root, trip) {
    // Recent openings keep their own dates when the party changes.
    root.querySelectorAll('[data-placement="catalog_recent_opening"]').forEach(function (link) {
      if (!link.dataset.originalOpening) link.dataset.originalOpening = link.href;
      var url = new URL(link.dataset.originalOpening);
      url.searchParams.delete("numberOfGuests");
      url.searchParams.delete("guests");
      if (trip.guests) url.searchParams.set("numberOfGuests", trip.guests);
      var tracking = window.SeascapeConversionTracking;
      if (Number(trip.guests) > Number(link.dataset.confirmAbove)) {
        var help = new URL("/properties/" + link.dataset.pageSlug + "/#ask-about-home", location.origin);
        help.searchParams.set("arrive", url.searchParams.get("start"));
        help.searchParams.set("depart", url.searchParams.get("end"));
        help.searchParams.set("guests", trip.guests);
        link.href = help.href;
        link.removeAttribute("data-track-event");
        return;
      }
      link.href = tracking ? tracking.buildBookingEngineHandoffUrl(url.href, link) : url.href;
      link.dataset.trackEvent = "catalog_book_direct_click";
    });
  }
  function confirmGroup(link, home, trip, open, preserveSave50Params, syncItinerary) {
    var assist = Number(trip.guests) > Number(link.dataset.confirmAbove);
    var word = assist ? "Confirm group" : open ? "Book these dates" : "Check dates";
    link.textContent = word;
    link.setAttribute("aria-label",word + " for " + link.getAttribute("aria-label").replace(/^.*? for /,""));
    if (assist) {
      var question = preserveSave50Params(new URL("/properties/" + home + "/#ask-about-home",location.origin));
      syncItinerary(question.searchParams);
      link.href = question.toString();
      link.removeAttribute("target");
      link.removeAttribute("data-track-event");
      return true;
    }
  }
  window.SeascapeTripText = { syncOpenings: syncOpenings, confirmGroup: confirmGroup, validDate: validDate, dateLabel: dateLabel, tripText: tripText, emptyAvailability: emptyAvailability };
})();
