(function () {
  'use strict';
  if (!window.SeascapeConversionTracking) return;
  document.querySelectorAll('[data-email-capture-root]').forEach(function (root) {
    var form = root.querySelector('[data-guest-email-form]');
    if (form) {
      form.hidden = false;
      form.addEventListener('submit', function () {
        // Reserve the intrinsic form frame before a delayed outcome replaces it.
        var content = form.closest('[data-email-capture-content]');
        var frame = content && content.parentElement;
        if (frame) frame.style.minBlockSize = frame.getBoundingClientRect().height + 'px';
      }, true);
    }
    var fallback = root.querySelector('[data-email-capture-unavailable]');
    if (fallback) fallback.hidden = true;
  });
}());
