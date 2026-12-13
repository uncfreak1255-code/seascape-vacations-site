(function () {
  "use strict";
  var root = document.querySelector("[data-catalog-version]");
  if (!root) return;
  var spans = Array.from(root.querySelectorAll("[data-catalog-total]"));
  var visibleSpans = new Set();
  var eligible = new Map();
  var queued = new Set();
  var requested = new Set();
  var queue = [];
  var inFlight = new Map();
  var totals = new Map();
  var tripKey = "";
  var usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  function isVisible(span) {
    var rect = span.getBoundingClientRect();
    return span.getClientRects().length > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
  }
  function show(slug, value) {
    spans.filter(function (span) { return span.dataset.catalogTotal === slug; })
      .forEach(function (span) { span.textContent = value; });
  }
  function showDefault(slug) {
    spans.filter(function (span) { return span.dataset.catalogTotal === slug; })
      .forEach(function (span) { span.textContent = span.dataset.defaultTotal || "Full price, fees and cancellation terms on the booking page."; });
  }
  function restore() {
    spans.forEach(function (span) {
      span.textContent = span.dataset.defaultTotal || "Full price, fees and cancellation terms on the booking page.";
    });
  }
  function currentTripKey(trip) {
    return [trip.arrive, trip.depart, trip.guests].join("|");
  }
  function tripPending() {
    tripKey = "";
    eligible.clear();
    queue = [];
    queued.clear();
    requested.clear();
    inFlight.forEach(function (request) { clearTimeout(request.timer); request.controller.abort(); });
    inFlight.clear();
    restore();
  }
  function isVisibleSlug(slug) {
    return spans.some(function (span) { return span.dataset.catalogTotal === slug && visibleSpans.has(span) && isVisible(span); });
  }
  function enqueue(slug) {
    if (!tripKey || !eligible.has(slug) || requested.has(slug) || queued.has(slug) || !isVisibleSlug(slug)) return;
    var key = tripKey + "|" + slug;
    var cached = totals.get(key);
    if (cached && cached.expires > Date.now()) {
      requested.add(slug);
      show(slug, cached.text);
      return;
    }
    if (cached) totals.delete(key);
    requested.add(slug);
    queued.add(slug);
    queue.push({ slug: slug, tripKey: tripKey, trip: eligible.get(slug) });
    show(slug, "Checking total…");
    startNext();
  }
  function startNext() {
    while (inFlight.size < 2 && queue.length) {
      var item = queue.shift();
      queued.delete(item.slug);
      if (item.tripKey !== tripKey || !eligible.has(item.slug) || !isVisibleSlug(item.slug)) {
        requested.delete(item.slug);
        continue;
      }
      var controller = new AbortController();
      var request = { controller: controller, timer: null };
      inFlight.set(item.slug, request);
      request.timer = setTimeout(function () { controller.abort(); }, 6000);
      var query = new URLSearchParams({ home: item.slug, arrive: item.trip.arrive, depart: item.trip.depart, guests: item.trip.guests });
      fetch("/api/dockside-quote?" + query, { signal: controller.signal, priority: "low", referrerPolicy: "no-referrer" })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
          if (item.tripKey !== tripKey || inFlight.get(item.slug) !== request) return;
          if (!Number.isFinite(data && data.total) || data.total <= 0) { showDefault(item.slug); return; }
          var value = usd.format(data.total) + " total · includes mandatory fees and taxes. Confirm at checkout.";
          totals.set(item.tripKey + "|" + item.slug, { text: value, expires: Date.now() + 60000 });
          show(item.slug, value);
        })
        .catch(function () {
          if (item.tripKey === tripKey && inFlight.get(item.slug) === request) showDefault(item.slug);
        })
        .finally(function () {
          clearTimeout(request.timer);
          if (inFlight.get(item.slug) === request) inFlight.delete(item.slug);
          if (item.tripKey === tripKey) startNext();
        });
    }
  }

  var observer = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        visibleSpans.add(entry.target);
        enqueue(entry.target.dataset.catalogTotal);
      } else visibleSpans.delete(entry.target);
    });
  }, { threshold: 0.05 }) : null;
  spans.forEach(function (span) { observer ? observer.observe(span) : visibleSpans.add(span); });

  document.addEventListener("catalog-trip-pending", tripPending);
  document.addEventListener("catalog-availability", function (event) {
    tripPending();
    var trip = event.detail && event.detail.trip;
    if (!trip || !trip.arrive || !trip.depart || !/^\d+$/.test(trip.guests) || Number(trip.guests) > 16) return;
    tripKey = currentTripKey(trip);
    event.detail.homes.forEach(function (slug) {
      var card = root.querySelector('.catalog-card[data-property="' + CSS.escape(slug) + '"]');
      if (!card || card.hidden) return;
      var max = Number(card.dataset.maxGuests);
      var button = card.querySelector("[data-confirm-above]");
      var confirmAbove = Number(button && button.dataset.confirmAbove);
      if (!Number.isInteger(max) || Number(trip.guests) > Math.min(max, Number.isInteger(confirmAbove) && confirmAbove > 0 ? confirmAbove : max)) return;
      eligible.set(slug, trip);
    });
    spans.forEach(function (span) {
      if (isVisible(span)) { visibleSpans.add(span); enqueue(span.dataset.catalogTotal); }
      else visibleSpans.delete(span);
    });
  });
})();
