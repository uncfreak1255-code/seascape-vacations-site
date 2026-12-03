/* Phone home page, app-style top (Sawyer, 2026-12-02): the site header steps aside for the photo (property-phone.css).
   Round buttons on the photo, then a slim bar once the photo scrolls away. Both menu buttons open the site menu,
   which keeps the phone number and the owners link. */
(function () {
  'use strict';
  var bar = document.querySelector('[data-topbar]');
  var photo = document.querySelector('.g-gallery-frame');
  var headerMenu = document.querySelector('.g-menu-button');
  var panel = document.getElementById('guest-menu');
  if (!bar || !photo || !headerMenu || !panel) return;
  var openers = Array.prototype.slice.call(document.querySelectorAll('[data-menu-open]'));
  var lastOpener = null, wasOpen = false, moveFocusIn = false;
  function shown(button) { return button && button.getClientRects().length > 0 && getComputedStyle(button).visibility !== 'hidden'; }
  // The panel sits in the header, before the page, so focus moves into it on open and back to a visible opener on close.
  function sync() {
    var open = headerMenu.getAttribute('aria-expanded') === 'true';
    openers.forEach(function (button) {
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    if (open && moveFocusIn) { var first = panel.querySelector('a'); if (first) first.focus(); }
    if (!open && wasOpen) {
      var active = document.activeElement;
      if (!active || active === document.body || panel.contains(active)) {
        var back = [lastOpener].concat(openers).filter(shown)[0];
        if (back) back.focus({ preventScroll: true });
      }
    }
    moveFocusIn = false;
    wasOpen = open;
  }
  openers.forEach(function (button) {
    button.addEventListener('click', function () {
      lastOpener = button;
      moveFocusIn = headerMenu.getAttribute('aria-expanded') !== 'true';
      headerMenu.click();
    });
  });
  new MutationObserver(sync).observe(headerMenu, { attributes: true, attributeFilter: ['aria-expanded'] });
  // A tap outside the open menu closes it.
  document.addEventListener('click', function (event) {
    if (headerMenu.getAttribute('aria-expanded') !== 'true') return;
    if (panel.contains(event.target) || event.target.closest('[data-menu-open]') || headerMenu.contains(event.target)) return;
    headerMenu.click();
  });
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    bar.classList.toggle('is-on', !entries[0].isIntersecting);
  }, { rootMargin: '-56px 0px 0px 0px' }).observe(photo);
})();
