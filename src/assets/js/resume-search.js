// A prior stay is an option, never a default on a fresh homepage visit.
(function () {
  var trip = window.SeascapeConversionTracking?.previousTrip;
  if (!trip) return;
  var form = document.getElementById("home-trip-arrive")?.form;
  if (!form || form.querySelector('input[type=date]').value || form.querySelector('select').value) return;
  var resume = document.createElement("button");
  resume.type = "button";
  resume.className = "trip-resume";
  var dates = trip.arrive ? [trip.arrive, trip.depart].map(function (date) {
    return new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
  }).join(" – ") : "";
  var people = trip.guests ? trip.guests + (trip.guests === "1" ? " guest" : " guests") : "";
  resume.textContent = "Use previous search · " + [dates, people].filter(Boolean).join(" · ");
  resume.addEventListener("click", function () {
    ["arrive", "depart", "guests"].forEach(function (key) { form.elements.namedItem(key).value = trip[key] || ""; });
    form.elements.namedItem("depart").dispatchEvent(new Event("input", {bubbles:true}));
    form.elements.namedItem("guests").dispatchEvent(new Event("change", {bubbles:true}));
    form.querySelector("[type=submit]").focus();
  });
  form.addEventListener("change", function () { resume.remove(); }, {once:true});
  form.appendChild(resume);
})();
