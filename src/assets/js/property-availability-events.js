(function () {
  var form = document.querySelector('form[data-booking-url]');
  if (!form) return;

  function hasDates() {
    return Boolean(form.querySelector('.g-arrive').value && form.querySelector('.g-depart').value);
  }
  var active = hasDates();
  var lastResult;
  var results = ['open', 'needs-guests', 'oversized', 'booked', 'restricted', 'failed', 'none', 'invalid'];

  function emit(name, key, value) {
    var tracking = window.SeascapeConversionTracking;
    if (!tracking) return;
    var payload = {page_location: location.origin + location.pathname, page_path: location.pathname};
    payload[key] = value;
    tracking.trackEvent(name, payload);
  }

  form.addEventListener('submit', function () { active = true; }, true);
  form.addEventListener('change', function (event) {
    var control = event.target;
    if (!control.matches('.g-arrive, .g-depart, .g-guests')) return;
    if (lastResult) {
      emit('property_availability_action', 'availability_action',
        control.matches('.g-guests') ? 'party_size_changed' : 'dates_changed');
    }
    active = hasDates();
    lastResult = undefined;
  }, true);
  function recordResult() {
    var result = form.dataset.availabilityState;
    if (!active || result === lastResult || !results.includes(result)) return;
    lastResult = result;
    emit('property_availability_result', 'availability_result', result);
  }
  new MutationObserver(recordResult).observe(form, {attributes: true, attributeFilter: ['data-availability-state']});
  recordResult();
})();
