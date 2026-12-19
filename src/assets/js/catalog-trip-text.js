/* Trip labels and empty results. */
(function () {
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    var date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
  }
  function dateLabel(value) {
    return new Intl.DateTimeFormat("en-US", { month:"short", day:"numeric", year:"numeric", timeZone:"UTC" }).format(new Date(value + "T12:00:00Z"));
  }
  function tripText({arrive, depart, guests}) {
    var dates = arrive && depart ? dateLabel(arrive) + " – " + dateLabel(depart) : "Flexible dates";
    return dates + (guests ? " · " + (guests === "17" ? "More than 16 guests" : guests + (guests === "1" ? " guest" : " guests")) : "");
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

  const find = selector => document.querySelector(selector);
  const options = find('#empty-date-options');
  function dateOptions(show, homes, bySlug) {
    if (!options) return;
    options.hidden = !show;
    if (!show) return;
    options.querySelector('details').hidden = true;
    find('#change-empty-dates').onclick = () => {
      const button = find(matchMedia('(max-width:700px)').matches ? '.ts-pill' : '.search-date');
      if (button) button.click();
      else find('#trip-arrive').focus();
    };
    find('#flex-empty-dates').onclick = () => {
      find('#clear-dates').click();
      find('#catalog-heading').focus();
    };
    import('./empty-search.js').then(m => m.showReasons(homes, bySlug)).catch(() => {});
  }
  function emptyCopy(trip, favorites) {
    if (favorites) return "No saved homes match. Tap Saved to browse all homes, then use the heart to save your favorites.";
    return Number(trip.guests) > 16
      ? "Our largest home sleeps 16. Call us to discuss separate homes for a larger group; availability and suitability need confirmation."
      : "Try another area or check your group size. Changing dates will not change a home’s maximum capacity.";
  }
  function showCapacityState(count, availabilityFailed, trip, favorites) {
    var advice = availabilityFailed
      ? "Availability could not be checked. Confirm it on each booking page"
      : "Check dates on each booking page";
    find('#catalog-count').textContent = count + (count === 1 ? " home fits" : " homes fit") + " · " + advice;
    find('#catalog-empty').hidden = count > 0;
    if (count === 0) find('#catalog-empty-copy').textContent = emptyCopy(trip, favorites);
    find('#trip-status').textContent = tripText(trip) + (availabilityFailed
      ? ". Availability could not be checked. Confirm it on the booking page."
      : ". Availability, fees and the full total are confirmed on the booking page.");
  }
  window.SeascapeTripText = {showCapacityState, dateOptions, bookingLabel, validDate, dateLabel, tripText, emptyAvailability};
})();
