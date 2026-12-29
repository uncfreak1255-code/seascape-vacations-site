// Enhance the existing form in place. Without dialog support the anchor stays inline.
(function () {
  'use strict';
  const panel = document.querySelector('[data-review-panel]');
  if (!panel || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const sheet = document.createElement('dialog');
  sheet.className = 'owner-sheet';
  sheet.setAttribute('aria-labelledby', 'owner-review-title');
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.setAttribute('aria-label', 'Close review');
  dismiss.textContent = '×';
  panel.before(sheet);
  sheet.append(dismiss, panel);
  let opener, returnY;
  function sync() {
    if (location.hash === '#owner-cta') {
      if (!sheet.open) {
        sheet.showModal();
        sheet.scrollTop = 0;
      }
    } else if (sheet.open) sheet.close();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.origin !== location.origin ||
        link.pathname !== location.pathname || link.hash !== '#owner-cta') return;
    event.preventDefault();
    open(link.closest('#guest-menu') ? document.querySelector('.g-menu-button') : link);
  });
  function open(from) {
    opener = from;
    // Keep attribution parameters and the underlying scroll position.
    returnY = window.scrollY;
    history.pushState(history.state, '', '#owner-cta');
    sync();
  }
  // The first-screen box carries the address into the one real form.
  document.querySelector('[data-owner-address]')?.addEventListener('submit', event => {
    event.preventDefault();
    const [box, button] = event.target;
    const typed = box.value.trim();
    open(button);
    if (!typed) return;
    panel.querySelector('[name="property_address"]').value = typed;
    panel.querySelector('[name="name"]').focus();
  });
  dismiss.addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet) sheet.close();
  });
  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    // Opened by an incoming link: the heading is on screen, the button may not be.
    const target = opener || document.querySelector('.owner-intro h1');
    if (!opener) target.tabIndex = -1;
    const y = returnY;
    const restore = () => {
      if (sheet.open) return;
      if (y !== undefined) window.scrollTo({top:y, behavior:'instant'});
      target.focus({preventScroll:true});
    };
    const back = opener && location.hash === '#owner-cta';
    opener = returnY = undefined;
    if (back) {
      // A previous section fragment can move focus and scroll during navigation.
      window.addEventListener('hashchange', restore, {once:true});
      history.back();
    } else {
      if (location.hash === '#owner-cta') history.replaceState(history.state, '', location.pathname + location.search);
      restore();
    }
  });
  window.addEventListener('hashchange', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
