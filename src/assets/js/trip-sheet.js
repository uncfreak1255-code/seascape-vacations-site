/* Desktop date picker, phone trip sheet and card controls for home and catalog. */
(function () {
  'use strict';
  function onWidthChange(fn) {
    if (phone.addEventListener) phone.addEventListener('change', fn);
    else phone.addListener(fn);
  }
  var phone = window.matchMedia('(max-width:700px)');
  var root = document.documentElement;
  var dialog = document.querySelector('[data-trip-sheet]');
  var source = document.querySelector('[data-trip-sheet-source]');
  var body = dialog?.querySelector('[data-trip-sheet-body]');
  var bar = document.querySelector('[data-trip-bar]');
  var pills = document.querySelectorAll('.ts-pill');
  var canSheet = !!(source && body && dialog.showModal);
  var marker = null;
  var pillSeen = true;
  var scrolled = false;

  const form = source?.matches('form') ? source : source?.querySelector('form');
  if (form && window.HTMLDialogElement?.prototype.showModal) {
    form.querySelectorAll('input[type=date]').forEach(input => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'search-date';
      button.setAttribute('aria-haspopup', 'dialog');
      input.after(button);
      const sync = () => {
        button.setAttribute('aria-label', input.labels[0].textContent + ': ' + (input.value || 'Add date'));
      };
      form.addEventListener('input', sync);
      form.addEventListener('change', sync);
      sync();
      button.onclick = () => import('./search-calendar.js').then(m => m.choose(input)).catch(() => {
        form.querySelectorAll('.search-date').forEach(node => { node.previousElementSibling.tabIndex = 0; node.remove(); });
        input.focus();
      });
    });
  }

  // Keep one form across viewport changes.
  function place() {
    if (!canSheet) return;
    var on = phone.matches;
    form?.querySelectorAll('.search-date').forEach(button => { button.previousElementSibling.tabIndex = on ? 0 : -1; });
    if (on && !marker) {
      marker = document.createComment('trip-sheet');
      source.before(marker);
      body.appendChild(source);
    } else if (!on && marker) {
      if (dialog.open) dialog.close();
      marker.replaceWith(source);
      marker = null;
    }
    pills.forEach(pill => { pill.hidden = !on; });
    root.classList.toggle('ts-sheet-on', on);
    root.classList.add('ts-ready');
    showBar();
  }

  function showBar() {
    if (!bar) return;
    var show = canSheet && phone.matches && scrolled && !pillSeen;
    bar.hidden = !show;
    root.classList.toggle('ts-bar-on', show);
  }

  function open() { if (canSheet && phone.matches && !dialog.open) dialog.showModal(); }

  if (canSheet) {
    document.querySelectorAll('[data-trip-sheet-open]').forEach(button => { button.addEventListener('click', open); });
    dialog.querySelector('[data-trip-sheet-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    document.addEventListener('trip-applied', () => dialog.close());
    window.addEventListener('pageshow', event => { if (event.persisted && dialog.open) dialog.close(); });
    // Open the phone sheet for links to its fields.
    document.addEventListener('click', event => {
      var link = event.target.closest?.('a[href^="#"]');
      var target = link?.hash && document.getElementById(link.hash.slice(1));
      if (!target || !phone.matches || (target !== source && !source.contains(target))) return;
      event.preventDefault();
      open();
      if (target !== source) target.focus();
    });
    var action = bar?.querySelector('[data-trip-bar-action]');
    action?.addEventListener('click', function () {
      const dates = form?.querySelectorAll('input[type=date]');
      // The browser cannot show validation inside a closed sheet.
      if (form?.checkValidity() && dates.length === 2 && dates[0].value && dates[1].value > dates[0].value) {
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      } else open();
    });
    onWidthChange(place);
    place();
  }

  // The bar appears once the pill has scrolled out of view.
  var anchor = pills[0];
  if (bar && anchor && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => { pillSeen = entries[0].isIntersecting; showBar(); }).observe(anchor);
    window.addEventListener('scroll', function () {
      var next = window.scrollY > 40;
      if (next !== scrolled) { scrolled = next; showBar(); }
    }, { passive: true });
  }

  // Count and dots follow each photo strip's scroll position.
  // Extra photos stay on data-src until this strip is swiped or touched, so a
  // nearby card does not start four lazy extras and starve the next cover.
  document.querySelectorAll('[data-ts-strip]').forEach(strip => {
    const wrap = strip.parentNode;
    const count = wrap.querySelector('[data-ts-count]');
    var dots = wrap.querySelectorAll('.ts-dots i');
    var total = dots.length;
    var ticking = false;
    var hydrated = false;
    function hydrateExtras() {
      if (hydrated) return;
      hydrated = true;
      strip.querySelectorAll('img.ts-extra').forEach(img => {
        if (img.getAttribute('src')) return;
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        if (img.dataset.src) img.src = img.dataset.src;
      });
    }
    strip.classList.add('ts-strip-live');
    strip.addEventListener('pointerdown', hydrateExtras, { passive: true });
    strip.addEventListener('scroll', function () {
      hydrateExtras();
      if (!count || total < 2 || ticking || !strip.clientWidth) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var index = Math.min(total - 1, Math.max(0, Math.round(strip.scrollLeft / strip.clientWidth)));
        count.setAttribute('data-n', index + 1);
        dots.forEach(function (dot, i) { dot.className = i === index ? 'on' : ''; });
      });
    }, { passive: true });
  });

  // Homepage filter chips: tokens come from each home's real amenity, area and city data.
  var chipRow = document.querySelector('[data-ts-chips]');
  var cards = document.querySelectorAll('[data-ts-card]');
  var status = document.querySelector('[data-ts-status]');
  if (chipRow && cards.length) {
    var chips = chipRow.querySelectorAll('[data-ts-filter]');
    chipRow.hidden = false;
    if (status) status.hidden = false;
    chips.forEach(chip => {
      chip.addEventListener('click', function () {
        const key = chip.dataset.tsFilter;
        var shown = 0;
        chips.forEach(other => { other.setAttribute('aria-pressed', String(other === chip)); });
        cards.forEach(card => {
          var match = key === 'all' || card.dataset.filters.split('|').includes(key);
          card.classList.toggle('ts-filtered', !match);
          if (match) shown += 1;
        });
        if (status) status.textContent = shown + (shown === 1 ? ' home' : ' homes');
      });
    });
  }
  const homeSignup = document.querySelector('#email-signup [data-form-placement="home_inline"]');
  if (homeSignup) {
    const sync = () => { homeSignup.dataset.formPlacement = phone.matches ? 'home_inline_mobile' : 'home_inline'; };
    sync();
    onWidthChange(sync);
  }
})();

if (window.SeascapeConversionTracking?.previousTrip) import('./resume-search.js').catch(() => {});
