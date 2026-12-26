// Island day map: flies the drawn island to a beach and brings up its card.
// The resting view is laid out by island-day-map.css; this script reads it back,
// so starting up moves nothing. Contract: docs/design/island-day-map.md.
(() => {
  const root = document.querySelector('[data-day-map]');
  if (!root) return;
  const find = (selector) => root.querySelector(selector);
  const stage = find('.dm-stage');
  const land = find('.dm-land');
  const world = find('.dm-world');
  const boat = find('.dm-boat');
  const sun = find('.dm-sun');
  const dusk = find('.dm-dusk');
  const back = find('.dm-back');
  const start = find('.dm-start');
  const pins = [...root.querySelectorAll('.dm-pin')];
  const cards = pins.map((pin) => document.getElementById(pin.hash.slice(1)));
  const spots = pins.map((pin) => ({ x: Number(pin.dataset.x), y: Number(pin.dataset.y), sunset: 'sunset' in pin.dataset }));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = land.querySelector('svg').viewBox.baseVal;

  let width, height, rest, camera;
  let at = -1;
  let frame = 0;
  let opening = 0;
  let swapped = -Infinity;
  const wide = matchMedia('(min-width: 1025px)');
  const phone = () => !wide.matches;

  // A camera says which island point (x, y) sits at which stage point (left, top), and how large.
  const measure = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const box = land.getBoundingClientRect();
    const frameBox = stage.getBoundingClientRect();
    rest = { left: box.left - frameBox.left, top: box.top - frameBox.top, scale: box.width / unit.width };
  };
  const whole = () => ({
    x: unit.width / 2, y: unit.height / 2, scale: rest.scale,
    left: rest.left + (unit.width / 2) * rest.scale, top: rest.top + (unit.height / 2) * rest.scale,
    dusk: 0, boatX: 70, boatY: 640,
  });
  const close = (i) => ({
    x: spots[i].x + 4, y: spots[i].y, scale: phone() ? 1.7 : 2.2,
    left: width * (phone() ? 0.58 : 0.5), top: phone() ? height * 0.17 + 16 : height * 0.5,
    dusk: spots[i].sunset ? 1 : 0, boatX: spots[i].x - 66, boatY: spots[i].y + 48,
  });

  const paint = (view) => {
    camera = view;
    const zoom = view.scale / rest.scale;
    const shiftX = (view.left - rest.left - view.x * view.scale) / rest.scale;
    const shiftY = (view.top - rest.top - view.y * view.scale) / rest.scale;
    world.setAttribute('transform', `translate(${shiftX} ${shiftY}) scale(${zoom})`);
    boat.setAttribute('transform', `translate(${view.boatX} ${view.boatY})`);
    dusk.style.opacity = sun.style.opacity = view.dusk;
    const sunX = width * (phone() ? 0.1 : 0.066);
    const sunY = height * (phone() ? 0.224 : 0.56);
    sun.style.transform = `translate(${sunX}px, ${sunY}px) translate(-50%, -50%) scale(${1 + view.dusk * 0.5})`;
    pins.forEach((pin, i) => {
      const x = view.left + (spots[i].x - view.x) * view.scale - (rest.left + spots[i].x * rest.scale);
      const y = view.top + (spots[i].y - view.y) * view.scale - (rest.top + spots[i].y * rest.scale);
      pin.style.setProperty('--dx', `${x}px`);
      pin.style.setProperty('--dy', `${y}px`);
    });
  };

  const fly = (to, instant) => {
    cancelAnimationFrame(frame);
    if (instant || still.matches || !camera) { paint(to); return; }
    const from = { ...camera };
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    const length = Math.min(1800, 850 + far * 1.2);
    // Between two beaches the camera rises a little, so the trip along the shore is visible.
    const rise = from.scale > 1 && to.scale > 1 ? Math.min(0.5, far / 900) : 0;
    const began = performance.now();
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - began) / length));
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      const view = {};
      for (const key in to) view[key] = from[key] + (to[key] - from[key]) * eased;
      view.scale = from.scale * (to.scale / from.scale) ** eased * (1 - rise * Math.sin(Math.PI * eased));
      paint(view);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  // On a short screen the map is taller than the view: bring the whole card in, or its top if it cannot fit.
  const reveal = (card) => {
    // Measured from layout, since the card is still sliding in.
    const top = card.offsetParent.getBoundingClientRect().top + card.offsetTop - (wide.matches ? card.offsetHeight / 2 : 0);
    const by = Math.min(top, Math.max(0, top + card.offsetHeight - innerHeight));
    if (by) scrollBy({ top: by, behavior: still.matches ? 'instant' : 'smooth' });
  };

  const go = (i, instant) => {
    clearTimeout(opening);
    const was = at;
    at = i;
    root.classList.toggle('dm-near', i >= 0);
    back.hidden = i < 0;
    start.hidden = i >= 0;
    pins.forEach((pin, j) => {
      pin.classList.toggle('dm-here', j === i);
      cards[j].classList.remove('dm-open');
    });
    if (i < 0) {
      swapped = performance.now();
      fly(whole(), instant);
      if (was >= 0) pins[was].focus({ preventScroll: true });
      return;
    }
    // The control that was pressed is about to disappear; hold focus inside the map meanwhile.
    back.focus({ preventScroll: true });
    fly(close(i), instant);
    const open = () => {
      cards[i].classList.add('dm-open');
      swapped = performance.now();
      cards[i].scrollTop = 0;
      cards[i].querySelector('h2').focus({ preventScroll: true });
      reveal(cards[i]);
    };
    if (instant || still.matches) open();
    else opening = setTimeout(open, was < 0 ? 420 : 620);
  };

  const indexOf = (id) => cards.findIndex((card) => card.id === id);
  root.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const control = event.target.closest('.dm-pin, .dm-go');
    if (!control) return;
    event.preventDefault();
    // Start and a card's button share a spot: a second tap as one replaces the other is not a press.
    if (event.detail > 0 && control.matches('.dm-start, .dm-foot .dm-go') && performance.now() - swapped < 500) return;
    // detail is 0 for a key press: keyboard users get the card at once, without the flight.
    go(indexOf(control.dataset.to ?? control.hash.slice(1)), event.detail === 0);
  });
  // Clicking a card's text leaves focus on the page, so Escape is heard there too while the map shows.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || at < 0) return;
    const focus = document.activeElement;
    const loose = !focus || focus === document.body;
    if (root.contains(focus) || (loose && root.getBoundingClientRect().bottom > 0)) go(-1, true);
  });

  const settle = () => {
    cancelAnimationFrame(frame);
    measure();
    paint(at < 0 ? whole() : close(at));
  };
  new ResizeObserver(settle).observe(stage);
  settle();
  const linked = location.hash ? indexOf(location.hash.slice(1)) : -1;
  root.classList.add('dm-live');
  if (linked >= 0) {
    go(linked, true);
    // The browser makes its own jump to the card once the page has loaded; the map's top wins.
    const top = () => root.scrollIntoView();
    top();
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(top), { once: true });
  }

  // The booking bar sits where the map's own buttons are, so it waits until the map has gone by.
  const bar = document.getElementById('sticky-book-bar');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { bar.hidden = entry.isIntersecting; }).observe(stage);
  }
})();
