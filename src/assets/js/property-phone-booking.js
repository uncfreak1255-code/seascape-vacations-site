/* Phone booking-first listing: the photo caption, the date and guest rows, and
   next open stays plus the full total inside the shared calendar. guest.js owns the trip and the stay check;
   property-trip-picker.js opens the sheets. */
(function () {
  'use strict';
  var doc = document, sheets = window.SeascapeSheets;
  var root = doc.querySelector('[data-phone-booking]');
  var form = doc.querySelector('form[data-booking-url]');
  if (!root || !form || !sheets || !sheets.calendar || !sheets.trip) return;
  var phone = sheets.phone, calendar = sheets.calendar;
  var arrive = form.querySelector('.g-arrive'), depart = form.querySelector('.g-depart'), guests = form.querySelector('.g-guests');

  function addDays(s, n) { return new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function count(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  // Photo caption and position. The gallery's own counter stays the spoken one.
  var story = root.querySelector('[data-photo-story]'), strip = root.querySelector('.g-gallery'), counter = root.querySelector('[data-gallery-count]');
  function caption() {
    var i = Math.max(0, (parseInt(counter.textContent, 10) || 1) - 1), slide = strip.children[i];
    var image = slide && slide.querySelector('img');
    story.querySelector('[data-photo-caption]').textContent = image ? image.alt.replace(/^.*? — /, '') : '';
    story.querySelectorAll('i').forEach(function (bar, n) { bar.classList.toggle('is-on', n === i); });
  }
  if (story && strip && counter) {
    new MutationObserver(caption).observe(counter, { childList: true, characterData: true, subtree: true });
    caption();
  }

  // The two rows repeat the saved trip and what the stay check said about it.
  var lineDates = root.querySelector('[data-line-dates]'), lineNote = root.querySelector('[data-line-dates-note]'), lineGuests = root.querySelector('[data-line-guests]');
  function rows() {
    var state = form.dataset.availabilityState, dates = sheets.trip.dates();
    var length = dates ? plural(count(arrive.value, depart.value), 'night') : '';
    var words = { open: length + ' · open', 'needs-guests': length + ' · open', pending: length + ' · checking', booked: 'Booked at this home', restricted: 'Not available for these dates', invalid: 'Choose different dates' };
    lineDates.textContent = dates || 'Add your dates';
    lineNote.textContent = !dates ? 'See which nights are open' : words[state] || length;
    lineGuests.textContent = sheets.trip.guests() || 'Add guests';
  }
  new MutationObserver(rows).observe(form, { attributes: true, attributeFilter: ['data-availability-state', 'data-notice'] });
  form.addEventListener('input', rows); form.addEventListener('change', rows);
  rows();

  // The next stays this home can take, from the calendar already on screen: every night open, check-in and check-out
  // allowed, at least the minimum stay. A trip already chosen sets the length and, when it is booked, where to look from.
  function nextStays(nights, today) {
    var chosen = arrive.value && depart.value && arrive.value >= today, found = [];
    var date = chosen && form.dataset.availabilityState === 'booked' ? arrive.value : addDays(today, 1);
    var wanted = chosen ? count(arrive.value, depart.value) : 0;
    while (found.length < 3 && nights[date]) {
      var first = nights[date], length = Math.max(wanted, first.minimumStay || 1), end = addDays(date, length), ok = first.open && first.checkIn && length <= 60;
      for (var i = 0; ok && i < length; i++) { var night = nights[addDays(date, i)]; ok = !!night && night.open; }
      if (ok && nights[end] && nights[end].checkOut) { found.push([date, end]); date = end; } else date = addDays(date, 1);
    }
    return found;
  }
  function label(a, b) { return calendar.shortDay(a) + ' – ' + (a.slice(0, 7) === b.slice(0, 7) ? +b.slice(8) : calendar.shortDay(b)); }

  // The same three taps a guest would make, so the calendar's own rules still decide. Save keeps it.
  function pick(cal, from, to) {
    function day(date) { return cal.body.querySelector('[data-date="' + date + '"]'); }
    if (!day(from) || !day(to)) return;
    cal.clear.click(); day(from).click(); day(to).click();
    cal.body.scrollTop = Math.max(0, day(from).closest('.g-cal-month').offsetTop - cal.body.offsetTop - 8);
  }

  var next = null, listed = '', known = null, stays = [];
  function paintStays(view) {
    if (!next) {
      next = doc.createElement('div');
      next.className = 'g-next-stays';
      next.setAttribute('role', 'group'); next.setAttribute('aria-label', 'Next open stays');
      view.cal.body.before(next);
      next.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) pick(view.cal, b.dataset.from, b.dataset.to);
      });
    }
    // Same answer and same saved trip, same list: tapping days never reshuffles it.
    var key = [arrive.value, depart.value, form.dataset.availabilityState].join();
    if (view.nights !== known || key !== listed) {
      known = view.nights; listed = key;
      stays = known ? nextStays(known, view.today) : [];
      next.innerHTML = stays.map(function (s) {
        return '<button type="button" data-from="' + s[0] + '" data-to="' + s[1] + '"><strong>' + label(s[0], s[1]) + '</strong><span>' + plural(count(s[0], s[1]), 'night') + '</span></button>';
      }).join('');
    }
    next.hidden = !phone.matches || !stays.length;
    next.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.from === view.start && b.dataset.to === view.end)); });
  }

  // One price request for a finished draft, never one per suggestion: every guest shares the site's quote budget.
  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), timer, asking = null, prices = {}, barTotal = root.querySelector('.g-mobile-dates strong');
  function paintTotal(view) {
    clearTimeout(timer);
    if (asking) { asking.abort(); asking = null; }
    delete view.cal.trip.dataset.stayPriced;
    var party = Number(guests.value), limit = Number(form.dataset.confirmAbove || form.dataset.maxGuests);
    if (!phone.matches || !view.nights || !view.start || !view.end || !party || party > limit) return;
    for (var d = view.start; d < view.end; d = addDays(d, 1)) if (!view.nights[d] || !view.nights[d].open) return;
    var trip = new URLSearchParams({ home: form.dataset.propertySlug, arrive: view.start, depart: view.end, guests: party }).toString();
    function show(price) {
      var line = view.cal.trip, before = price.beforeTax > 0 && price.beforeTax < price.total;
      line.innerHTML = (before ? '<strong></strong>' : '') + '<strong></strong><span></span>';
      if (before) line.firstChild.textContent = usd.format(price.beforeTax) + ' before taxes';
      line.lastChild.previousSibling.textContent = usd.format(price.total) + (before ? ' Total with taxes' : ' total');
      line.lastChild.textContent = plural(count(view.start, view.end), 'night') + ' · ' + plural(party, 'guest') + ' · required fees included';
      line.dataset.stayPriced = String(price.total);
      window.SeascapeConversionTracking?.trackStayPriceView?.(form.dataset.propertySlug, 'calendar', trip, line);
    }
    // The bar may already hold this trip's total.
    if (barTotal && barTotal.dataset.priced && view.start === arrive.value && view.end === depart.value) prices[trip] = { total: Number(barTotal.dataset.priced), beforeTax: Number(barTotal.dataset.beforeTax), at: Date.now() };
    var kept = prices[trip];
    if (kept && Date.now() - kept.at < 6e4) { show(kept); return; }
    timer = setTimeout(function () {
      if (!view.cal.el.open) return;
      var mine = asking = new AbortController();
      fetch('/api/dockside-quote?' + trip, { signal: mine.signal, priority: 'low', referrerPolicy: 'no-referrer' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (asking !== mine || !data || !Number.isFinite(data.total) || data.total <= 0) return;
          prices[trip] = { total: data.total, beforeTax: data.beforeTax, at: Date.now() };
          show(prices[trip]);
        }).catch(function () {});
    }, 400);
  }
  sheets.onPaint = function (cal, start, end, nights, today) {
    var view = { cal: cal, start: start, end: end, nights: nights, today: today };
    paintStays(view); paintTotal(view);
  };
})();
