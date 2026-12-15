/* Phone sheets on a home's page: amenity list, "Show more", dates calendar, share. The calendar greys out nights Hostaway shows as taken and only fills the date fields; guest.js still checks the stay, and the booking page decides. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var phone = window.matchMedia('(max-width:700px)');
  var form = doc.querySelector('form[data-booking-url]');
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6 18 18"/><path d="m6 18 12-12"/></svg>';
  if (!(window.HTMLDialogElement && HTMLDialogElement.prototype.showModal)) return;
  root.classList.add('g-sheets-ready');

  // A dragged-down head closes the sheet on a fast flick or past 120px; otherwise it springs back.
  function drag(d, head) {
    var y0 = 0, t0 = 0, dy = 0, on = false;
    head.addEventListener('pointerdown', function (e) {
      if (!phone.matches || e.target.closest('button')) return;
      on = true; y0 = e.clientY; t0 = e.timeStamp; dy = 0;
      head.setPointerCapture(e.pointerId); d.style.transition = 'none';
    });
    head.addEventListener('pointermove', function (e) {
      if (!on) return;
      dy = Math.max(0, e.clientY - y0); d.style.transform = 'translateY(' + dy + 'px)';
    });
    function end(e, cancelled) {
      if (!on) return;
      on = false; d.style.transition = ''; d.style.transform = '';
      if (!cancelled && (dy > 120 || dy / Math.max(1, e.timeStamp - t0) > 0.6)) d.close();
    }
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', function (e) { end(e, true); });
  }

  function make(id) {
    var d = doc.createElement('dialog');
    d.className = 'g-sheet'; d.id = id; d.setAttribute('aria-labelledby', id + '-title ' + id + '-sub');
    d.innerHTML = '<div class="g-sheet-head"><button type="button" class="g-sheet-close" aria-label="Close">' + X + '</button></div><h2 class="g-sheet-title" id="' + id + '-title"></h2><p class="g-sheet-sub" id="' + id + '-sub" aria-live="polite"></p><div class="g-sheet-body"></div><div class="g-sheet-foot" hidden></div>';
    d.querySelector('.g-sheet-close').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    drag(d, d.querySelector('.g-sheet-head'));
    doc.body.appendChild(d);
    return { el: d, title: d.querySelector('.g-sheet-title'), sub: d.querySelector('.g-sheet-sub'), body: d.querySelector('.g-sheet-body'), foot: d.querySelector('.g-sheet-foot') };
  }

  // Content sheets copy what is already on the page, so the facts live in the HTML once.
  var info = null;
  function openInfo(trigger) {
    var source = doc.querySelector(trigger.getAttribute('data-sheet-source'));
    if (!source) return;
    info = info || make('g-sheet-info');
    info.title.textContent = trigger.getAttribute('data-sheet-title') || '';
    info.sub.textContent = ''; info.foot.hidden = true; info.body.textContent = '';
    info.el.classList.toggle('g-sheet-full', trigger.hasAttribute('data-sheet-full'));
    var copy = source.cloneNode(true);
    copy.removeAttribute('id'); copy.removeAttribute('data-clamp'); copy.hidden = false;
    copy.removeAttribute('hidden');
    copy.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    info.body.appendChild(copy);
    info.el.showModal();
  }

  // "Show more" appears when the text is cut off (phone and desktop).
  function measureClamps() {
    doc.querySelectorAll('[data-clamp]').forEach(function (p) {
      var more = p.nextElementSibling;
      if (more && more.matches('[data-sheet-open]')) more.hidden = !(p.scrollHeight > p.clientHeight + 1);
    });
  }
  measureClamps(); phone.addEventListener('change', measureClamps);
  // Review cards change width when the carousel moves them, so measure again on resize.
  if (window.ResizeObserver) { var ro = new ResizeObserver(measureClamps); doc.querySelectorAll('[data-clamp]').forEach(function (p) { ro.observe(p); }); }
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureClamps);

  // Dates calendar. Dates are plain YYYY-MM-DD strings; real availability is checked by guest.js after Save.
  var cal = null, start = '', end = '', days = [], avail = null, availAt = 0, loading = false, reason = '', MAX_NIGHTS = 60;
  var homeEl = doc.querySelector('[data-property-page]'), home = homeEl && homeEl.getAttribute('data-property-page');
  var nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  var today = nyDate.format(new Date());
  var fmt = function (o) { var f = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)); return function (s) { return f.format(new Date(s + 'T12:00:00Z')); }; };
  var monthName = fmt({ month: 'long', year: 'numeric' }), longDay = fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), shortDay = fmt({ month: 'short', day: 'numeric' }), dayLabel = fmt({ weekday: 'short', month: 'short', day: 'numeric' }), fullDay = fmt({ month: 'short', day: 'numeric', year: 'numeric' });
  function nights(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function addDays(s, n) { return new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }

  // Nights from the same Hostaway calendar the stay check reads. A night it does not list stays open here.
  function loadAvailability() {
    if (loading || !home || !window.fetch || (avail && Date.now() - availAt < 18e4)) return;
    loading = true;
    fetch('/.netlify/functions/booking-availability?home=' + encodeURIComponent(home), { headers: { accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('calendar'); return r.json(); })
      .then(function (body) {
        if (!body || body.ok !== true || !Array.isArray(body.days)) throw new Error('calendar');
        avail = {}; body.days.forEach(function (d) { avail[d.date] = d; });
        availAt = Date.now(); loading = false;
        if (start && !end && !canArrive(start)) start = '';
        if (cal) paint();
      })
      .catch(function () { loading = false; });
  }
  function canArrive(date) { var d = avail && avail[date]; return !d || (d.open && d.checkIn); }
  // A departure needs every night before it open, the arrival's minimum stay, and check-out allowed that day.
  function leaveRule(date) {
    var n = nights(start, date);
    if (n < 1 || n > MAX_NIGHTS) return 'far';
    if (!avail) return '';
    for (var i = 0; i < n; i++) { var night = avail[addDays(start, i)]; if (night && !night.open) return 'far'; }
    var first = avail[start], last = avail[date];
    if (first && first.minimumStay && n < first.minimumStay) return 'short';
    if (last && !last.checkOut) return 'short';
    return '';
  }

  function buildCalendar() {
    cal = make('g-sheet-dates');
    cal.el.classList.add('g-sheet-dates');
    var ty = +today.slice(0, 4), tm = +today.slice(5, 7) - 1, html = '<div class="g-cal-week" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>';
    for (var i = 0; i < 12; i++) {
      var y = ty + Math.floor((tm + i) / 12), m = (tm + i) % 12;
      var lead = new Date(Date.UTC(y, m, 1)).getUTCDay(), count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      var iso0 = y + '-' + pad(m + 1) + '-01';
      html += '<section class="g-cal-month"><h3>' + monthName(iso0) + '</h3><div class="g-cal-grid">' + new Array(lead + 1).join('<i></i>');
      for (var d = 1; d <= count; d++) {
        var iso = y + '-' + pad(m + 1) + '-' + pad(d);
        html += '<button type="button" class="g-cal-day" tabindex="-1" data-date="' + iso + '" aria-label="' + longDay(iso) + '"' + (iso < today ? ' disabled' : '') + '><span>' + d + '</span></button>';
      }
      html += '</div></section>';
    }
    cal.body.innerHTML = html;
    days = [].slice.call(cal.body.querySelectorAll('.g-cal-day'));
    cal.title.textContent = 'Select check-in date';
    // Like a booking app: Close and Clear dates at the top, the trip length beside Save at the bottom.
    var head = cal.el.querySelector('.g-sheet-head');
    head.insertAdjacentHTML('beforeend', '<button type="button" class="g-sheet-clear">Clear dates</button>');
    cal.foot.hidden = false;
    cal.foot.innerHTML = '<p class="g-sheet-trip"></p><button type="button" class="g-button btn-brand g-sheet-save">Save</button>';
    cal.clear = head.querySelector('.g-sheet-clear'); cal.trip = cal.foot.querySelector('.g-sheet-trip'); cal.save = cal.foot.querySelector('.g-sheet-save');
    cal.body.addEventListener('click', function (e) {
      var b = e.target.closest('.g-cal-day');
      if (!b || b.disabled) return;
      var date = b.getAttribute('data-date');
      reason = '';
      if (start && !end && date === start) start = '';
      else if (!start || end || date < start) { start = date; end = ''; } else end = date;
      paint();
    });
    // One tab stop for the whole grid; arrows, Home/End and Page keys move between days.
    cal.body.addEventListener('keydown', function (e) {
      var b = e.target.closest && e.target.closest('.g-cal-day');
      if (!b) return;
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, PageUp: -28, PageDown: 28 }[e.key];
      var i = days.indexOf(b), next = step === undefined ? -1 : i + step;
      if (e.key === 'Home') next = i - new Date(b.getAttribute('data-date') + 'T12:00:00Z').getUTCDay();
      if (e.key === 'End') next = i + 6 - new Date(b.getAttribute('data-date') + 'T12:00:00Z').getUTCDay();
      // Arrows and Page keys jump over days that cannot be picked.
      while (step !== undefined && next >= 0 && next < days.length && days[next].disabled) next += step;
      if (next < 0 || next >= days.length) return;
      e.preventDefault();
      if (!days[next].disabled) focusDay(days[next]);
    });
    cal.clear.addEventListener('click', function () { reason = ''; start = ''; end = ''; paint(); });
    cal.save.addEventListener('click', saveDates);
  }

  function focusDay(b) {
    days.forEach(function (x) { x.tabIndex = -1; });
    b.tabIndex = 0; b.focus();
  }

  function paint() {
    var picking = !!start && !end;
    days.forEach(function (b) {
      var date = b.getAttribute('data-date'), isStart = date === start, isEnd = date === end;
      var known = avail && avail[date], taken = !!known && !known.open, rule = '';
      if (date < today) rule = 'past';
      else if (picking && date > start) rule = leaveRule(date);
      else if (!isStart && !isEnd && !canArrive(date)) rule = taken ? 'far' : 'short';
      b.disabled = !!rule;
      b.classList.toggle('is-short', rule === 'short' || (rule === 'far' && !taken));
      b.classList.toggle('is-start', isStart); b.classList.toggle('is-end', isEnd);
      b.classList.toggle('is-in', !!end && date > start && date < end);
      b.classList.toggle('has-end', isStart && !!end);
      b.setAttribute('aria-pressed', isStart || isEnd ? 'true' : 'false');
      var why = rule === 'past' ? '' : taken ? (rule ? ', booked' : picking && date > start ? ', check-out only' : '') : rule === 'short' ? (picking && date > start ? ', under the minimum stay' : ', no check-in') : rule === 'far' ? ', not available' : '';
      b.setAttribute('aria-label', longDay(date) + why);
      b.removeAttribute('data-tag');
    });
    var min = start && avail && avail[start] && avail[start].minimumStay;
    var startDay = start && days.filter(function (b) { return b.getAttribute('data-date') === start; })[0];
    // The minimum stay shows as a small tag above the arrival day; the line under the title says it for a screen reader.
    if (startDay && !end && min > 1) {
      var col = new Date(start + 'T12:00:00Z').getUTCDay();
      startDay.setAttribute('data-tag', min + '-night minimum');
      startDay.classList.toggle('tag-l', col === 0); startDay.classList.toggle('tag-r', col === 6);
    }
    var span = !start || !end ? '' : start.slice(0, 4) === end.slice(0, 4) ? dayLabel(start) + ' – ' + dayLabel(end) : fullDay(start) + ' – ' + fullDay(end);
    if (!start) { cal.title.textContent = 'Select check-in date'; cal.sub.textContent = 'Add your trip dates.'; }
    else if (!end) { cal.title.textContent = 'Select check-out date'; cal.sub.innerHTML = '<span class="g-sr-only">Arriving ' + longDay(start) + '.</span><span aria-hidden="true">' + dayLabel(start) + ' –</span>' + (min > 1 ? '<span class="g-sr-only"> ' + min + '-night minimum.</span>' : ''); }
    else {
      var n = nights(start, end);
      cal.title.textContent = n + (n === 1 ? ' night' : ' nights');
      cal.sub.textContent = span;
    }
    if (reason) cal.sub.textContent = reason;
    cal.trip.innerHTML = span ? '<strong>' + cal.title.textContent + '</strong><span>' + span + '</span>' : '<span>' + (start ? 'Add a check-out date' : 'Add your dates') + '</span>';
    cal.clear.disabled = !start; cal.save.disabled = !!start && !end;
    var stop = days.filter(function (b) { return b.getAttribute('data-date') === start; })[0] || days.filter(function (b) { return !b.disabled; })[0];
    days.forEach(function (b) { b.tabIndex = b === stop ? 0 : -1; });
  }

  function saveDates() {
    var arrive = form.querySelector('.g-arrive'), depart = form.querySelector('.g-depart');
    arrive.value = start; depart.value = end;
    arrive.dispatchEvent(new Event('input', { bubbles: true }));
    depart.dispatchEvent(new Event('input', { bubbles: true }));
    depart.dispatchEvent(new Event('change', { bubbles: true }));
    cal.el.close();
  }

  function openDates() {
    if (!form) return;
    if (!cal) buildCalendar();
    loadAvailability();
    today = nyDate.format(new Date());
    start = form.querySelector('.g-arrive').value; end = form.querySelector('.g-depart').value;
    if (start < today) start = '';
    if (!start || end <= start) end = '';
    reason = phone.matches ? form.dataset.notice || refusal(['invalid', 'restricted']) : '';
    paint(); cal.el.showModal();
    var from = start && cal.body.querySelector('[data-date="' + start + '"]');
    cal.body.scrollTop = from ? Math.max(0, from.closest('.g-cal-month').offsetTop - cal.body.offsetTop - 8) : 0;
  }

  // On a phone the booking card's date boxes open the calendar and read "Add date" until a date is chosen.
  var hits = [];
  function syncHits() {
    hits.forEach(function (h) {
      var v = h.input.value, text = v ? dayLabel(v) : 'Add date';
      h.hit.firstChild.textContent = text; h.hit.classList.toggle('is-set', !!v);
      h.hit.setAttribute('aria-label', h.name + ': ' + text + '. Choose dates');
    });
  }
  if (form) {
    [].slice.call(form.children, 0, 2).forEach(function (cell) {
      var hit = doc.createElement('button');
      hit.type = 'button'; hit.className = 'g-dates-hit'; hit.setAttribute('data-dates-open', ''); hit.setAttribute('aria-haspopup', 'dialog');
      hit.appendChild(doc.createElement('span'));
      cell.appendChild(hit);
      hits.push({ hit: hit, input: cell.querySelector('input'), name: cell.querySelector('label').textContent });
    });
    form.addEventListener('input', syncHits); form.addEventListener('change', syncHits);
    syncHits();
  }

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sheet-open],[data-dates-open]');
    if (!t) return;
    if (t.hasAttribute('data-dates-open')) openDates(); else openInfo(t);
  });
  // Guests sheet: mid-page booking card is hidden on phones, so needs-guests must open here.
  var guestsSheet = null;
  // guest.js writes why a stay was refused on the booking card, which phones hide.
  function refusal(states) {
    return states.indexOf(form.dataset.availabilityState) > -1 ? form.querySelector('.g-form-status').textContent : '';
  }
  function openGuests() {
    if (!form) return;
    var select = form.querySelector('.g-guests');
    if (!select) return;
    guestsSheet = guestsSheet || make('g-sheet-guests');
    guestsSheet.title.textContent = 'Who’s coming?';
    guestsSheet.sub.textContent = refusal(['oversized']);
    guestsSheet.foot.hidden = true;
    guestsSheet.body.innerHTML = '<label class="g-sheet-guests-label" for="g-sheet-guests-select">Guests</label><select class="g-sheet-guests-select" id="g-sheet-guests-select"></select>';
    var sheetSelect = guestsSheet.body.querySelector('select');
    sheetSelect.innerHTML = select.innerHTML;
    sheetSelect.value = select.value;
    sheetSelect.addEventListener('change', function () {
      select.value = sheetSelect.value;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      guestsSheet.el.close();
    });
    guestsSheet.el.showModal();
    sheetSelect.focus();
  }

  // Bottom bar: group too big → guests sheet; no dates or a refused stay → calendar; no guests → guests sheet; otherwise keep booking.
  var cta = doc.querySelector('.g-mobile-booking [data-booking-action]');
  if (cta && form) cta.addEventListener('click', function (e) {
    if (!phone.matches || cta.getAttribute('href') !== '#booking') return;
    var arrive = form.querySelector('.g-arrive').value;
    var depart = form.querySelector('.g-depart').value;
    var guests = form.querySelector('.g-guests').value;
    if (refusal(['oversized'])) { e.preventDefault(); openGuests(); return; }
    if (!(arrive && depart) || refusal(['invalid', 'restricted'])) { e.preventDefault(); openDates(); return; }
    if (!guests) { e.preventDefault(); openGuests(); }
  });

  // The bottom bar has room for "Dec 14 – 21 · 4 guests", not the long label the page uses elsewhere; with no dates it asks for them, as Airbnb's bar does.
  var tripLabel = doc.querySelector('.g-mobile-booking [data-mobile-trip]');
  if (tripLabel && form) {
    var compact = function () {
      syncHits();
      var a = form.querySelector('.g-arrive').value, b = form.querySelector('.g-depart').value, g = form.querySelector('.g-guests').value;
      if (!a || !b) { if (tripLabel.textContent !== 'Add dates for prices') tripLabel.textContent = 'Add dates for prices'; return; }
      var span = a.slice(5, 7) === b.slice(5, 7) && a.slice(0, 4) === b.slice(0, 4) ? shortDay(a) + ' – ' + (+b.slice(8)) : shortDay(a) + ' – ' + shortDay(b);
      if (b.slice(0, 4) !== today.slice(0, 4) || a.slice(0, 4) !== b.slice(0, 4)) span += ', ' + b.slice(0, 4);
      var text = span + (g ? ' · ' + (g === '17' ? 'more than 16 guests' : g + (g === '1' ? ' guest' : ' guests')) : '');
      if (tripLabel.textContent === text) return;
      tripLabel.textContent = text;
    };
    new MutationObserver(compact).observe(tripLabel, { childList: true, characterData: true, subtree: true });
    compact();
  }

  // Share: the phone's own share sheet, else copy the link.
  var note = doc.querySelector('.g-float-note'), timer = 0;
  doc.querySelectorAll('[data-share]').forEach(function (btn) {
    if (!navigator.share && !(navigator.clipboard && navigator.clipboard.writeText)) return;
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var data = { title: doc.title, url: location.origin + location.pathname };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      navigator.clipboard.writeText(data.url).then(function () {
        if (!note) return;
        clearTimeout(timer); note.textContent = ''; note.classList.add('is-on');
        timer = setTimeout(function () { note.textContent = 'Link copied'; timer = setTimeout(function () { note.classList.remove('is-on'); }, 2000); }, 60);
      }, function () {});
    });
  });
})();
