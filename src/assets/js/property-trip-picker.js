/* Changing the trip on a home's page: the trip sheet, the guests sheet, the bottom bar and the Back button. Works like Airbnb's mobile website, except that closing without Save always keeps the previous trip. */
(function () {
  'use strict';
  var doc = document, sheets = window.SeascapeSheets;
  var form = doc.querySelector('form[data-booking-url]');
  if (!sheets || !sheets.calendar || !form) return;
  var phone = sheets.phone, calendar = sheets.calendar;
  var arrive = form.querySelector('.g-arrive'), depart = form.querySelector('.g-depart'), guests = form.querySelector('.g-guests');
  var status = form.querySelector('.g-form-status'), cta = doc.querySelector('.g-mobile-booking [data-booking-action]');

  // Back closes the top sheet. Each open sheet has one history entry, and history.state.gSheet is how many are open there.
  // history.go() answers later, so `settle` compares the two counts and moves history one way at a time.
  var open = [], moving = false, url = '', then = null;
  function depth() { return (history.state && history.state.gSheet) || 0; }
  function settle() {
    if (moving) return;
    var now = depth();
    if (now > open.length) { moving = true; history.go(open.length - now); return; }
    while (now < open.length) { now += 1; history.pushState(Object.assign({}, history.state, { gSheet: now }), '', location.href); }
    // After the browser has put the scroll position back, or a link to a section would go nowhere.
    if (then) { setTimeout(then, 0); then = null; }
  }
  function show(d) {
    if (d.open) return;
    if (!d.dataset.back) {
      d.dataset.back = 'true';
      d.addEventListener('close', function () {
        var i = open.indexOf(d);
        if (d.open || i < 0) return;
        open.splice(i, 1); settle();
      });
    }
    url = location.href;
    if (open.indexOf(d) < 0) open.push(d);
    d.showModal(); settle();
  }
  window.addEventListener('popstate', function () {
    var ours = moving || open.length > depth();
    moving = false;
    while (open.length > depth()) open.pop().close();
    // The entry under a sheet still has the address from before a save.
    if (ours && url && location.href !== url) history.replaceState(history.state, '', url);
    settle();
  });
  doc.addEventListener('change', function () { url = location.href; });
  // A reload drops the sheet but keeps its history entry.
  if (depth()) { url = location.href; settle(); }

  // guest.js writes why a stay was refused on the booking card, which phones hide.
  function refusal(states) { return states.indexOf(form.dataset.availabilityState) > -1 ? status.textContent : ''; }
  function openDates(departure) {
    calendar.open(phone.matches ? form.dataset.notice || refusal(['invalid', 'restricted', 'booked']) : '', show, departure === true);
  }

  // Guests: a draft count, kept only by Save.
  var guestSheet = null, count = 1;
  function icon(path) { return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>'; }
  function paintGuests() {
    guestSheet.body.querySelector('output').textContent = count;
    guestSheet.less.disabled = count <= 1; guestSheet.more.disabled = count >= +form.dataset.maxGuests;
  }
  function openGuests() {
    if (!guestSheet) {
      guestSheet = sheets.make('g-sheet-guests');
      guestSheet.title.textContent = 'Who’s coming?';
      guestSheet.body.innerHTML = '<div class="g-guest-count"><span>Guests</span><div class="g-guest-steps"><button type="button" class="g-guest-step" data-guest-step="-1" aria-label="Remove a guest">' + icon('M3 8h10') + '</button><output aria-live="polite"></output><button type="button" class="g-guest-step" data-guest-step="1" aria-label="Add a guest">' + icon('M3 8h10M8 3v10') + '</button></div></div>';
      guestSheet.foot.hidden = false;
      guestSheet.foot.innerHTML = '<button type="button" class="g-sheet-cancel">Cancel</button><button type="button" class="g-button btn-brand g-sheet-save">Save</button>';
      guestSheet.less = guestSheet.body.querySelector('[data-guest-step="-1"]'); guestSheet.more = guestSheet.body.querySelector('[data-guest-step="1"]');
      guestSheet.body.addEventListener('click', function (e) {
        var step = e.target.closest('[data-guest-step]');
        if (step) { count += +step.getAttribute('data-guest-step'); paintGuests(); }
      });
      guestSheet.foot.querySelector('.g-sheet-cancel').addEventListener('click', function () { guestSheet.el.close(); });
      guestSheet.foot.querySelector('.g-sheet-save').addEventListener('click', function () {
        guests.value = String(count);
        guests.dispatchEvent(new Event('input', { bubbles: true }));
        guests.dispatchEvent(new Event('change', { bubbles: true }));
        guestSheet.el.close();
      });
    }
    guestSheet.sub.textContent = refusal(['oversized']);
    count = Math.min(Math.max(+guests.value || 1, 1), +form.dataset.maxGuests);
    paintGuests(); show(guestSheet.el);
  }

  function dateText() {
    var a = arrive.value, b = depart.value;
    if (!a || !b) return '';
    var span = a.slice(0, 7) === b.slice(0, 7) ? calendar.shortDay(a) + ' – ' + (+b.slice(8)) : calendar.shortDay(a) + ' – ' + calendar.shortDay(b);
    return b.slice(0, 4) !== calendar.thisYear() || a.slice(0, 4) !== b.slice(0, 4) ? span + ', ' + b.slice(0, 4) : span;
  }
  function guestText() {
    var g = guests.value;
    return !g ? '' : g === '17' ? 'more than 16 guests' : g + (g === '1' ? ' guest' : ' guests');
  }

  // What the bottom bar's button does next. Empty means its own link: the booking page, the other homes or a question.
  function next() {
    if (cta.getAttribute('href') !== '#booking') return null;
    if (refusal(['oversized'])) return openGuests;
    if (!(arrive.value && depart.value) || refusal(['invalid', 'restricted', 'booked'])) return openDates;
    return guests.value ? openTrip : openGuests;
  }

  // Trip sheet: the saved dates and guests, each with Change, whatever the stay check says.
  var tripSheet = null;
  function paintTrip() {
    if (!tripSheet) return;
    var state = form.dataset.availabilityState, values = { dates: dateText(), guests: guestText() };
    var message = state === 'none' && !form.dataset.notice ? '' : status.textContent;
    if (tripSheet.sub.textContent !== message) tripSheet.sub.textContent = message;
    tripSheet.body.querySelectorAll('[data-trip-change]').forEach(function (b) {
      var what = b.getAttribute('data-trip-change'), value = values[what];
      b.previousElementSibling.querySelector('span').textContent = value || 'Not chosen yet';
      b.textContent = value ? 'Change' : 'Add'; b.setAttribute('aria-label', b.textContent + ' ' + what);
    });
    tripSheet.go.textContent = cta.textContent; tripSheet.go.disabled = state === 'pending';
  }
  function openTrip() {
    if (!tripSheet) {
      tripSheet = sheets.make('g-sheet-trip');
      tripSheet.el.classList.add('g-sheet-trip-plan');
      tripSheet.title.textContent = 'Your trip';
      tripSheet.body.innerHTML = ['Dates', 'Guests'].map(function (name) {
        return '<div class="g-trip-row"><div><strong>' + name + '</strong><span></span></div><button type="button" class="g-trip-change" data-trip-change="' + name.toLowerCase() + '" aria-haspopup="dialog"></button></div>';
      }).join('');
      var quote = doc.querySelector('.g-booking-fine');
      if (quote) {
        var total = doc.createElement('p');
        total.setAttribute('role', 'status');
        total.className = 'g-trip-total';
        tripSheet.body.appendChild(total);
        function updateTotal() {
          total.textContent = quote.dataset.stayTotal || '';
          total.hidden = !total.textContent;
        }
        new MutationObserver(updateTotal).observe(quote, { attributes: true, attributeFilter: ['data-stay-total'] });
        updateTotal();
      }
      tripSheet.foot.hidden = false;
      tripSheet.foot.innerHTML = '<button type="button" class="g-button btn-brand g-sheet-save"></button>';
      tripSheet.go = tripSheet.foot.querySelector('button');
      tripSheet.body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-trip-change]');
        if (b) (b.getAttribute('data-trip-change') === 'dates' ? openDates : openGuests)();
      });
      // The bar's own link does the booking, after Back is in step, so there is one handoff and one tracked press.
      tripSheet.go.addEventListener('click', function () {
        var step = next();
        if (step) { step(); return; }
        var sent = false, send = function () { if (!sent) { sent = true; then = null; cta.click(); } };
        then = send; setTimeout(send, 800);
        tripSheet.el.close();
      });
    }
    paintTrip(); show(tripSheet.el);
  }

  // Date boxes on the booking card open the calendar and read "Add date" until a date is chosen.
  var hits = [].slice.call(form.children, 0, 2).map(function (cell) {
    var hit = doc.createElement('button');
    hit.type = 'button'; hit.className = 'g-dates-hit'; hit.setAttribute('data-dates-open', ''); hit.setAttribute('aria-haspopup', 'dialog');
    hit.appendChild(doc.createElement('span'));
    cell.appendChild(hit);
    return { hit: hit, input: cell.querySelector('input'), name: cell.querySelector('label').textContent };
  });
  function syncHits() {
    hits.forEach(function (h) {
      var v = h.input.value, text = v ? calendar.dayLabel(v) : 'Add date';
      h.hit.firstChild.textContent = text; h.hit.classList.toggle('is-set', !!v);
      h.hit.setAttribute('aria-label', h.name + ': ' + text + '. Choose dates');
    });
  }
  form.addEventListener('input', syncHits); form.addEventListener('change', syncHits);
  syncHits();

  doc.addEventListener('click', function (e) {
    if (e.target.closest('[data-guests-open]')) { openGuests(); return; }
    var t = e.target.closest('[data-dates-open]');
    if (!t) return;
    // The bar shows the saved trip, so tapping it shows what can be changed.
    if (phone.matches && t.matches('.g-mobile-dates') && (dateText() || guests.value)) openTrip(); else openDates(t === hits[1].hit);
  });
  if (cta) cta.addEventListener('click', function (e) {
    var step = phone.matches && next();
    if (step) { e.preventDefault(); step(); }
  });

  sheets.trip = { dates: dateText, guests: guestText };

  // Ask for the open nights on the first touch or scroll, so the calendar is usually ready when it opens.
  if (phone.matches) ['pointerdown', 'scroll'].forEach(function (name) {
    window.addEventListener(name, calendar.load, { once: true, passive: true });
  });

  // The bottom bar has room for "Dec 14 – 21 · 4 guests", not the long label the page uses elsewhere; with no dates it asks for them, as Airbnb's bar does.
  var label = doc.querySelector('.g-mobile-booking [data-mobile-trip]');
  function compact() {
    syncHits();
    var dates = dateText(), people = guestText(), text = dates ? dates + (people ? ' · ' + people : '') : 'Add dates for prices';
    if (label.textContent !== text) label.textContent = text;
  }
  if (label) { new MutationObserver(compact).observe(label, { childList: true, characterData: true, subtree: true }); compact(); }
  // The phone booking-first page offers this home's next open dates before the other homes.
  function offerDates() {
    if (form.dataset.availabilityState !== 'booked' || !cta || !cta.closest('[data-phone-booking]')) return;
    cta.textContent = 'Next open dates'; cta.href = '#booking';
  }
  offerDates();
  // guest.js sets the state last, after the words and links.
  new MutationObserver(function () { offerDates(); paintTrip(); }).observe(form, { attributes: true, attributeFilter: ['data-availability-state', 'data-notice'] });
})();
