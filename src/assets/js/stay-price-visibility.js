/* Tracks only successful stay prices that are actually visible in this tab. */
(function () {
  'use strict';

  var tracking = window.SeascapeConversionTracking;
  if (!tracking || typeof tracking.trackEvent !== 'function') return;

  var surfaces = ['catalog', 'comparison', 'property', 'mobile_bar', 'calendar'];
  var tracked = new Set();
  var pending = new Map();

  function trackStayPriceView(pageSlug, priceSurface, stayKey, priceNode) {
    if (!/^[a-z0-9-]+$/.test(String(pageSlug || '')) || surfaces.indexOf(priceSurface) === -1 ||
        !priceNode || !priceNode.isConnected) return false;
    var key = [pageSlug, priceSurface, String(stayKey || '')].join('|');
    pending.forEach(function (view, pendingKey) {
      if (view.node === priceNode && pendingKey !== key) pending.delete(pendingKey);
    });
    if (tracked.has(key)) return false;
    pending.set(key, { pageSlug: pageSlug, priceSurface: priceSurface, node: priceNode });
    flushPending();
    return tracked.has(key);
  }

  function flushPending() {
    if (document.visibilityState !== 'visible') return;
    if (!pending.size) return;
    var dialogs = document.querySelectorAll('dialog[open]');
    pending.forEach(function (view, key) {
      var node = view.node;
      if (!node.isConnected || !(node.hasAttribute('data-priced') || node.hasAttribute('data-stay-priced'))) {
        pending.delete(key);
        return;
      }
      // Geometry alone still includes cards behind a comparison and closing sheets.
      if (node.closest('dialog:not([open])') || (dialogs.length === 1 && !dialogs[0].contains(node))) return;
      if (!node.getClientRects().length) return;
      var style = window.getComputedStyle(node);
      var rect = node.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0 ||
          rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.right <= 0 ||
          rect.top >= window.innerHeight || rect.left >= window.innerWidth) return;

      var left = Math.max(0, rect.left), top = Math.max(0, rect.top);
      var right = Math.min(window.innerWidth, rect.right), bottom = Math.min(window.innerHeight, rect.bottom);
      for (var parent = node.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
        var parentStyle = window.getComputedStyle(parent);
        if (parent.hidden || parentStyle.display === 'none' || parentStyle.visibility === 'hidden' || Number(parentStyle.opacity) === 0) return;
        var clipsX = /^(hidden|clip|scroll|auto)$/.test(parentStyle.overflowX);
        var clipsY = /^(hidden|clip|scroll|auto)$/.test(parentStyle.overflowY);
        if (clipsX || clipsY) {
          var parentRect = parent.getBoundingClientRect();
          if (clipsX) { left = Math.max(left, parentRect.left); right = Math.min(right, parentRect.right); }
          if (clipsY) { top = Math.max(top, parentRect.top); bottom = Math.min(bottom, parentRect.bottom); }
          if (right <= left || bottom <= top) return;
        }
      }

      // Reused sheets can open in either order. Hit-test the clipped price
      // inside the browser's top layer, where underlying dialogs are inert.
      if (dialogs.length > 1) {
        var sheet = node.closest('dialog[open]');
        var hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
        if (!sheet || !hit || hit.closest('dialog[open]') !== sheet) return;
      }

      // The stay fingerprint is local to this tab and never enters the event payload.
      pending.delete(key);
      tracked.add(key);
      tracking.trackEvent('stay_price_view', { page_slug: view.pageSlug, price_surface: view.priceSurface });
    });
  }

  // A cached price can paint before the sheet slides into view. Recheck its
  // current marker after the transition or when a covering dialog closes.
  document.addEventListener('transitionend', function (event) {
    if (event.target.matches('dialog[open]') && event.propertyName === 'transform') flushPending();
  });
  document.addEventListener('close', flushPending, true);
  document.addEventListener('visibilitychange', flushPending);
  if (typeof window.addEventListener === 'function') window.addEventListener('focus', flushPending);
  tracking.trackStayPriceView = trackStayPriceView;
})();
