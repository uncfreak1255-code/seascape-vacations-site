/* Bottom sheets on a home's page: the shared sheet shell, amenity list, "Show more" and share. Dates and guests are in property-trip-calendar.js and property-trip-picker.js. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var phone = window.matchMedia('(max-width:700px)');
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
  function amenitySearch(list) {
    var bar = list.querySelector('.amenity-find');
    var field = bar.querySelector('input');
    var status = bar.querySelector('[role=status]');
    bar.hidden = false;
    function normalize(value) {
      return value.toLowerCase().replace(/[^a-z0-9]/g, '');
    }
    field.addEventListener('input', function () {
      var query = normalize(field.value).replace(/^internet$/, 'wifi'), count = 0;
      list.querySelectorAll('section').forEach(function (group) {
        var before = count;
        var category = normalize(group.querySelector('h3').textContent);
        group.querySelectorAll('li').forEach(function (item) {
          item.hidden = !category.includes(query) && !normalize(item.textContent).includes(query);
          if (!item.hidden) count++;
        });
        group.hidden = count === before;
      });
      status.textContent = !query ? '' : !count ? 'No matches. Try another amenity.' :
        count + (count === 1 ? ' amenity' : ' amenities');
      info.body.scrollTop = 0;
    });
  }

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
    if (copy.hasAttribute('data-amenity-sheet')) amenitySearch(copy);
    info.body.appendChild(copy);
    info.body.scrollTop = 0;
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

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sheet-open]');
    if (t) openInfo(t);
  });

  // The trip picker (property-trip-calendar.js, property-trip-picker.js) builds its sheets from the same shell.
  window.SeascapeSheets = { make: make, phone: phone };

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
