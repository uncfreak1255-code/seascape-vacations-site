/* Shared dates calendar for search and home details. Days appear once, after the open nights are known, and never change while the sheet is up. It only fills the date fields on Save; guest.js then checks the stay, and the booking page decides. */
(function () {
  'use strict';
  var doc = document, sheets = window.SeascapeSheets;
  var form = doc.querySelector('form[data-booking-url], form[data-guest-trip-form], #catalog-trip-form');
  if (!sheets || !form) return;

  var arrival = form.querySelector('.g-arrive, #trip-arrive'), departure = form.querySelector('.g-depart, #trip-depart');
  var phone = sheets.phone;
  var page = 0, months = [], week;

  // Dates are plain YYYY-MM-DD strings. `start` and `end` are a draft until Save; `latest` is the last calendar received, `avail` the one on screen.
  var cal = null, start = '', end = '', saved = false, days = [], avail = null, latest = null, latestAt = 0, request = null, opening = 0, reason = '', MAX_NIGHTS = 60, LONGEST_WAIT = 8000;
  var homeEl = doc.querySelector('[data-property-page]'), home = homeEl && homeEl.getAttribute('data-property-page');
  var nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  var today = nyDate.format(new Date());
  var fmt = function (o) { var f = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)); return function (s) { return f.format(new Date(s + 'T12:00:00Z')); }; };
  var monthName = fmt({ month: 'long', year: 'numeric' }), longDay = fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), shortDay = fmt({ month: 'short', day: 'numeric' }), dayLabel = fmt({ weekday: 'short', month: 'short', day: 'numeric' }), fullDay = fmt({ month: 'short', day: 'numeric', year: 'numeric' });
  function nights(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function addDays(s, n) { return new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); }

  // Nights from the same Hostaway calendar the stay check reads. A night it does not list stays open here.
  function fresh() { return !!latest && Date.now() - latestAt < 18e4; }
  function load() {
    if (request) return request;
    if (fresh() || !home || !window.fetch) return Promise.resolve();
    request = fetch('/.netlify/functions/booking-availability?home=' + encodeURIComponent(home), { headers: { accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('calendar'); return r.json(); })
      .then(function (body) {
        if (!body || body.ok !== true || !Array.isArray(body.days)) throw new Error('calendar');
        latest = {}; body.days.forEach(function (d) { latest[d.date] = d; });
        latestAt = Date.now();
      })
      .catch(function () {})
      .then(function () { request = null; });
    return request;
  }
  function canArrive(date) { var d = avail && avail[date]; return !d || (d.open && d.checkIn); }
  function maxStay(first) { return Math.min(MAX_NIGHTS, first && first.maximumStay || MAX_NIGHTS); }
  function leaveRule(date, from, available, requireCoverage) {
    var n = nights(from, date);
    if (!Number.isFinite(n) || n < 1 || n > MAX_NIGHTS) return 'far';
    if (!available) return '';
    var first = available[from], last = available[date];
    if (n > maxStay(first)) return 'long';
    for (var i = 0; i < n; i++) { var night = available[addDays(from, i)]; if (night ? !night.open : requireCoverage) return 'far'; }
    if (first && first.minimumStay && n < first.minimumStay) return 'short';
    if (last && !last.checkOut) return 'short';
    return '';
  }
  function canStay(from, to, available) {
    if (!from || !to || !available || !available[from] || !available[from].open || !available[from].checkIn || !available[to]) return false;
    return !leaveRule(to, from, available, true);
  }
  function limitMessage(limit) {
    return (limit === MAX_NIGHTS ? 'You can check up to 60 nights at a time.' : 'This check-in date has a ' + limit + '-night limit.') + ' Choose an earlier check-out.';
  }

  // Keep at most a year of buttons in the DOM. Search can move the window
  // forward without extending a property's availability feed.
  var firstMonth = 0;
  function renderMonths(offset) {
    firstMonth = offset;
    var ty = +today.slice(0, 4), tm = +today.slice(5, 7) - 1, html = '';
    for (var i = offset; i < offset + 12; i++) {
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
    months.forEach(function (month) { month.remove(); });
    week.insertAdjacentHTML('afterend', html);
    days = Array.from(cal.body.querySelectorAll('.g-cal-day'));
    months = Array.from(cal.body.querySelectorAll('.g-cal-month'));
    months.forEach(function (m) {
      var labels = week.cloneNode(true);
      labels.classList.add('month-week');
      m.firstChild.after(labels);
    });
  }

  function buildCalendar() {
    cal = sheets.make('g-sheet-dates');
    cal.el.classList.add('g-sheet-dates');
    cal.body.innerHTML = '<div class="g-cal-wait" role="status"><span class="g-sr-only">Loading the calendar</span><i></i><i></i><i></i></div><div class="g-cal-week" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>';
    week = cal.body.querySelector('.g-cal-week');
    renderMonths(0);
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
    [-1, 1].forEach(function (dir) {
      var arrow = doc.createElement('button');
      arrow.type = 'button';
      arrow.className = 'cal-nav';
      arrow.textContent = dir < 0 ? '‹' : '›';
      arrow.setAttribute('aria-label', dir < 0 ? 'Previous month' : 'Next month');
      arrow.addEventListener('click', function () { page += dir; layout(); });
      cal.body.appendChild(arrow);
    });
    phone.addEventListener('change', function () {
      if (!cal.el.open) return;
      // Changing from paired months to a scrolling list must keep the keyboard day in view.
      var active = cal.body.querySelector('.g-cal-day:focus');
      var anchor = active || days.find(function (day) { return day.dataset.date === (end || start); });
      if (anchor && !phone.matches) page = months.indexOf(anchor.closest('section'));
      var date = anchor && anchor.dataset.date;
      layout();
      var target = date && cal.body.querySelector('[data-date="' + date + '"]');
      if (target) {
        if (active) focusDay(target);
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    });
    cal.body.addEventListener('mouseover', function (event) {
      if (phone.matches || !start || end) return;
      var target = event.target.closest('.g-cal-day');
      if (target && target.contains(event.relatedTarget)) return;
      var until = target && !target.disabled && target.dataset.date;
      days.forEach(function (day) { day.classList.toggle('cal-preview', !!until && day.dataset.date > start && day.dataset.date <= until); });
    });
    cal.body.addEventListener('mouseleave', clearPreview);
    cal.clear.addEventListener('click', function () { reason = ''; start = ''; end = ''; paint(); });
    cal.save.addEventListener('click', save);
  }

  function focusDay(b) {
    if (!phone.matches && b.closest('section').hidden) {
      var date = b.dataset.date;
      page = months.indexOf(b.closest('section'));
      layout();
      // Loading more months replaces the original day buttons.
      b = cal.body.querySelector('[data-date="' + date + '"]');
    }
    days.forEach(function (x) { x.tabIndex = x === b ? 0 : -1; });
    b.focus();
  }

  function clearPreview() {
    cal.body.querySelectorAll('.cal-preview').forEach(function (day) { day.classList.remove('cal-preview'); });
  }

  function layout() {
    if (!home && (page < 0 || page + 1 >= months.length)) {
      var absolute = Math.max(0, firstMonth + page);
      renderMonths(Math.max(0, absolute - 5));
      page = absolute - firstMonth;
      paint();
    }
    page = Math.max(0, Math.min(months.length - 2, page));
    months.forEach(function (month, i) { month.hidden = !phone.matches && i !== page && i !== page + 1; });
    var arrows = cal.body.querySelectorAll('.cal-nav');
    arrows[0].disabled = firstMonth + page === 0;
    arrows[1].disabled = !!home && page === months.length - 2;
    cal.save.textContent = !phone.matches ? 'Apply dates' : 'Save';
    clearPreview();
    cal.body.scrollTop = 0;
    tabStop();
  }

  function tabStop() {
    var visible = days.filter(function (b) { return !b.disabled && !b.closest('section').hidden; });
    var stop = visible.find(function (b) { return b.dataset.date === start; }) || visible[0];
    days.forEach(function (b) { b.tabIndex = b === stop ? 0 : -1; });
  }

  function paint() {
    clearPreview();
    var picking = !!start && !end;
    days.forEach(function (b) {
      var date = b.getAttribute('data-date'), isStart = date === start, isEnd = date === end;
      var known = avail && avail[date], taken = !!known && !known.open, rule = '';
      if (date < today) rule = 'past';
      else if (picking && date > start) rule = leaveRule(date, start, avail);
      else if (!isStart && !isEnd && !canArrive(date)) rule = taken ? 'far' : 'short';
      b.disabled = !!rule;
      b.classList.toggle('is-short', rule === 'short' || rule === 'long' || (rule === 'far' && !taken));
      b.classList.toggle('is-start', isStart); b.classList.toggle('is-end', isEnd);
      b.classList.toggle('is-in', !!end && date > start && date < end);
      b.classList.toggle('has-end', isStart && !!end);
      b.setAttribute('aria-pressed', isStart || isEnd ? 'true' : 'false');
      var why = rule === 'past' ? '' : taken ? (rule ? ', booked' : picking && date > start ? ', check-out only' : '') : rule === 'long' ? ', over the maximum stay' : rule === 'short' ? (picking && date > start ? ', under the minimum stay' : ', no check-in') : rule === 'far' ? ', not available' : '';
      b.setAttribute('aria-label', longDay(date) + why);
      b.removeAttribute('data-tag');
    });
    var min = start && avail && avail[start] && avail[start].minimumStay;
    var startDay = start && days.find(function (b) { return b.dataset.date === start; });
    // The minimum stay shows as a small tag above the arrival day; the line under the title says it for a screen reader.
    if (startDay && !end && min > 1) {
      var col = new Date(start + 'T12:00:00Z').getUTCDay();
      startDay.setAttribute('data-tag', min + '-night minimum');
      startDay.classList.toggle('tag-l', col === 0); startDay.classList.toggle('tag-r', col === 6);
    }
    var span = !start || !end ? '' : start.slice(0, 4) === end.slice(0, 4) ? dayLabel(start) + ' – ' + dayLabel(end) : fullDay(start) + ' – ' + fullDay(end);
    if (!start) { cal.title.textContent = 'Select check-in date'; cal.sub.textContent = 'Add your trip dates.'; }
    else if (!end) {
      var max = maxStay(avail && avail[start]);
      cal.title.textContent = 'Select check-out date';
      cal.sub.innerHTML = '<span class="g-sr-only">Arriving ' + longDay(start) + '.</span><span aria-hidden="true">' + dayLabel(start) + ' –</span>' + (min > 1 ? '<span> ' + min + '-night minimum.</span>' : '') + (max < MAX_NIGHTS ? '<span> ' + max + '-night maximum.</span>' : '');
    }
    else {
      var n = nights(start, end);
      cal.title.textContent = n + (n === 1 ? ' night' : ' nights');
      cal.sub.textContent = span;
    }
    if (reason) cal.sub.textContent = reason;
    cal.trip.innerHTML = span ? '<strong>' + cal.title.textContent + '</strong><span>' + span + '</span>' : '<span>' + (start ? 'Add a check-out date' : 'Add your dates') + '</span>';
    cal.clear.disabled = !start; cal.save.disabled = start ? !end : !saved;
    tabStop();
    if (sheets.onPaint) sheets.onPaint(cal, start, end, avail, today);
    return startDay;
  }

  function save() {
    var arrive = arrival, depart = departure;
    arrive.value = start; depart.value = end;
    arrive.dispatchEvent(new Event('input', { bubbles: true }));
    depart.dispatchEvent(new Event('input', { bubbles: true }));
    depart.dispatchEvent(new Event('change', { bubbles: true }));
    cal.el.close();
  }

  // An answer that comes after the days are on screen waits for the next opening.
  function reveal(turn, editDeparture) {
    if (turn !== opening || !cal.el.open || !cal.el.classList.contains('is-waiting')) return;
    avail = latest;
    if (start && end && nights(start, end) > maxStay(avail && avail[start])) {
      reason = limitMessage(maxStay(avail && avail[start]));
      end = '';
    }
    var from = paint();
    cal.el.classList.remove('is-waiting');
    // The rejected checkout can be a month past every selectable date.
    if (editDeparture && from && !phone.matches && form.dataset.maximumStay) {
      var limit = addDays(start, +form.dataset.maximumStay);
      var last = days.filter(function (b) { return !b.disabled && b.dataset.date <= limit; }).pop() || from;
      page = Math.max(months.indexOf(from.closest('section')), months.indexOf(last.closest('section')) - 1);
    }
    layout();
    cal.body.scrollTop = phone.matches && from ? Math.max(0, from.closest('.g-cal-month').offsetTop - cal.body.offsetTop - 8) : 0;
  }

  // `why` is the reason the saved stay was refused, if it was. `show` opens the sheet.
  function open(why, show, editDeparture) {
    if (!cal) buildCalendar();
    today = nyDate.format(new Date());
    start = arrival.value; end = departure.value;
    var anchor = editDeparture && end ? end : start || today;
    if (editDeparture && start) end = '';
    page = Math.max(0, (+anchor.slice(0, 4) - +today.slice(0, 4)) * 12 + +anchor.slice(5, 7) - +today.slice(5, 7)) - firstMonth;
    saved = !!(start || end); reason = why || '';
    if (start && start < today) { start = ''; reason = reason || 'Your check-in date has passed. Choose new dates.'; }
    if (!start || end <= start) end = '';
    var turn = ++opening;
    cal.el.classList.add('is-waiting');
    paint();
    cal.clear.disabled = cal.save.disabled = true;
    show(cal.el);
    function ready() { reveal(turn, editDeparture); }
    if (fresh()) { ready(); return; }
    load().then(ready);
    setTimeout(ready, LONGEST_WAIT);
  }

  sheets.calendar = { open: open, load: load, canStay: canStay, shortDay: shortDay, dayLabel: dayLabel, thisYear: function () { return today.slice(0, 4); } };
})();
