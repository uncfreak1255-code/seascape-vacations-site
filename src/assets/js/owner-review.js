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
    if (box?.value.trim()) {
      address.value = box.value.trim();
      address.setCustomValidity('');
      address.setAttribute('aria-invalid', 'false');
    }
    opener = from;
    // Keep attribution parameters and the underlying scroll position.
    returnY = window.scrollY;
    history.pushState(history.state, '', '#owner-cta');
    sync();
  }
  const box = document.getElementById('owner-address');
  const address = panel.querySelector('[name="property_address"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let finishMotion, closing;
  function bounds(node, text) {
    const r = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const inset = text ? parseFloat(style.paddingLeft) + node.clientLeft : 0;
    return {
      left: r.left + inset + 'px', width: Math.max(0, r.width - inset * 2) + 'px',
      top: (text ? r.top + (r.height - 24) / 2 : r.top) + 'px',
      height: (text ? 24 : r.height) + 'px', borderRadius: text ? '0px' : style.borderRadius
    };
  }
  // Keep the actual fields, CAPTCHA and form in place. Only the temporary
  // background and plain text travel between the measured rectangles.
  function morph(reverse) {
    finishMotion?.();
    const origin = box.parentElement;
    const rect = origin.getBoundingClientRect();
    if (reduced.matches || !sheet.animate || rect.bottom <= 0 || rect.top >= innerHeight) {
      if (reverse) sheet.close();
      return;
    }
    const start = bounds(origin), end = bounds(sheet);
    const from = bounds(box, true), to = bounds(address, true);
    const surface = document.createElement('div');
    const label = document.createElement('span');
    surface.className = 'owner-flight';
    label.className = 'owner-flight-text';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = address.value;
    sheet.append(surface, label);
    sheet.classList.add('morphing');
    origin.style.opacity = '0';
    const timing = {
      duration: reverse ? 160 : 400, direction: reverse ? 'reverse' : 'normal',
      easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both'
    };
    const reveal = [{opacity:0}, {opacity:0,offset:.78}, {opacity:1}];
    const effects = [
      surface.animate([start, end], timing),
      label.animate([{...from, opacity:1}, {...to, opacity:1, offset:.88}, {...to, opacity:0}], timing),
      panel.animate(reveal, timing), dismiss.animate(reveal, timing)
    ];
    function finish() {
      if (finishMotion !== finish) return;
      finishMotion = null;
      effects.forEach(effect => effect.cancel());
      surface.remove();
      label.remove();
      origin.style.opacity = '';
      sheet.classList.remove('morphing');
      if (reverse && sheet.open) sheet.close();
    }
    finishMotion = finish;
    effects[0].onfinish = finish;
  }
  window.addEventListener('resize', () => finishMotion?.());
  reduced.addEventListener?.('change', () => finishMotion?.());
  box?.form.addEventListener('submit', event => {
    event.preventDefault();
    sheet.classList.add('from-address');
    open(box.form.querySelector('button'));
    const fields = [address, panel.querySelector('[name="name"]'), panel.querySelector('[name="phone_or_email"]')];
    (fields.find(field => !field.value.trim()) || address).focus({preventScroll:true});
    morph(false);
  });
  function closeReview() {
    if (closing) return;
    closing = true;
    if (sheet.classList.contains('from-address')) morph(true);
    else sheet.close();
  }
  dismiss.addEventListener('click', closeReview);
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    closeReview();
  });
  sheet.addEventListener('click', event => {
    if (event.target === sheet) closeReview();
  });
  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    finishMotion?.();
    closing = false;
    sheet.classList.remove('from-address');
    if (box) box.value = address.value;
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
