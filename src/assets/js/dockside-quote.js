(() => {
  const form = document.querySelector('form[data-property-slug]');
  const phone = document.querySelector('.g-mobile-dates strong');
  const note = document.querySelector('.g-booking-fine');
  if (!form || !phone || !note || new URLSearchParams(location.search).get('visual-test') === '1') return;

  const heading = document.querySelector('#booking h2');
  const initialHeading = heading.textContent;
  const rating = phone.textContent;
  const hidden = phone.getAttribute('aria-hidden');
  const fallback = note.textContent;
  const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
  let active, timer;
  function clear() {
    clearTimeout(timer);
    if (active) active.controller.abort();
    active = null;
    heading.textContent = form.querySelector('.g-arrive').value && form.querySelector('.g-depart').value
      ? 'Your stay' : initialHeading;
    phone.textContent = rating;
    delete phone.dataset.priced;
    delete phone.dataset.beforeTax;
    delete heading.dataset.stayPriced;
    if (hidden === null) phone.removeAttribute('aria-hidden');
    else phone.setAttribute('aria-hidden', hidden);
    note.textContent = fallback;
    delete note.dataset.stayTotal;
  }

  function selection() {
    return new URLSearchParams({
      home: form.dataset.propertySlug,
      arrive: form.querySelector('.g-arrive').value,
      depart: form.querySelector('.g-depart').value,
      guests: form.querySelector('.g-guests').value
    }).toString();
  }

  function trackVisiblePrice(node, surface) {
    if (!active || !node.dataset.stayPriced && !node.dataset.priced) return;
    const track = window.SeascapeConversionTracking?.trackStayPriceView;
    if (track) {
      track(form.dataset.propertySlug, surface, active.trip, node);
    }
  }
  // The quote script is async. Recheck the current rendering after deferred tracking loads.
  document.addEventListener('DOMContentLoaded', () => {
    trackVisiblePrice(phone, 'mobile_bar');
    trackVisiblePrice(heading, 'property');
  }, { once: true });
  if (window.IntersectionObserver) {
    const priceObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      trackVisiblePrice(entry.target, entry.target === phone ? 'mobile_bar' : 'property');
    }));
    priceObserver.observe(phone);
    priceObserver.observe(heading);
  }

  // Observe the existing booking state. Never change the CTA or await a quote in the handoff.
  function refresh() {
    clear();
    const state = form.dataset.availabilityState;
    if (state !== 'open') return;
    if (!form.querySelector('.g-guests').value) return;
    const guests = Number(form.querySelector('.g-guests').value);
    const maxGuests = Number(form.dataset.confirmAbove || form.dataset.maxGuests);
    if (!Number.isInteger(guests) || !Number.isInteger(maxGuests) || guests > maxGuests) return;
    const trip = selection();
    const controller = new AbortController();
    active = { trip, controller };
    function result(status) {
      if (active?.controller !== controller || active.reported || trip !== selection()) return;
      active.reported = true;
      window.SeascapeConversionTracking?.trackEvent('property_quote_result', {
        page_slug: form.dataset.propertySlug, quote_status: status
      });
    }
    timer = setTimeout(() => { result('unavailable'); clear(); }, 6000);
    fetch('/api/dockside-quote?' + trip, {
      signal: controller.signal, priority: 'low', referrerPolicy: 'no-referrer'
    }).then(response => response.ok ? response.json() : null).then(data => {
      if (active?.controller !== controller || trip !== selection()) return;
      if (!Number.isFinite(data?.total) || data.total <= 0) return result('unavailable');
      const show = () => {
        if (active?.controller !== controller || trip !== selection() || form.dataset.availabilityState !== 'open') return;
        const itemized = Number.isFinite(data.beforeTax) && data.beforeTax > 0 && data.beforeTax < data.total;
        const total = usd.format(data.total);
        // Both prices carry the same size: Airbnb leads with the first, checkout charges the second.
        const lines = itemized ? [[usd.format(data.beforeTax), 'before taxes'], [total, 'Total with taxes']] : [[total, 'total']];
        const paint = where => where.replaceChildren(...lines.map(([amount, words]) => {
          const line = document.createElement('span'), small = document.createElement('small');
          line.className = 'g-price-line';
          small.textContent = words;
          line.append(amount + ' ', small);
          return line;
        }));
        phone.removeAttribute('aria-hidden');
        paint(phone);
        phone.dataset.priced = data.total;
        heading.dataset.stayPriced = data.total;
        if (itemized) phone.dataset.beforeTax = data.beforeTax;
        paint(heading);
        note.textContent = itemized
          ? 'Cleaning and required fees included. Optional extras cost more.'
          : 'Includes mandatory fees and taxes. Optional extras cost more. Confirm at checkout.';
        const dates = new URLSearchParams(trip);
        const nights = (Date.parse(dates.get('depart')) - Date.parse(dates.get('arrive'))) / 86400000;
        const summary = nights + (nights === 1 ? ' night' : ' nights') + ' · ' + guests + (guests === 1 ? ' guest' : ' guests');
        note.dataset.stayTotal = summary + ' · ' + total + ' including taxes and required fees. Optional extras cost more.';
        note.prepend(summary + ' · ');
        clearTimeout(timer);
        timer = setTimeout(clear, 60000);
        trackVisiblePrice(phone, 'mobile_bar');
        trackVisiblePrice(heading, 'property');
        result('success');
      };
      active.show = show;
      show();
    }).catch(() => result('unavailable'));
  }
  new MutationObserver(() => {
    if (active && active.trip === selection() && form.dataset.availabilityState === 'open') {
      active.show?.();
    } else {
      refresh();
    }
  }).observe(form, {attributes:true, attributeFilter:['data-availability-state']});
  form.addEventListener('input', clear);
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  refresh();
})();
