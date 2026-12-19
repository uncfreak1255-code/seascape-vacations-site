/* A saved home is independent of availability and the shareable comparison. */
(() => {
  const key = 'seascape_saved_homes';
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(data)) return new Set(data.filter(id => typeof id === 'string'));
    } catch { /* Private browsing can disable storage. */ }
    return new Set();
  };
  let saved = read();
  const toggle = document.querySelector('[data-saved-toggle]');
  let only = location.hash === '#saved';
  const buttons = new Map();
  const button = (name, label, action) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = name;
    el.textContent = label;
    el.addEventListener('click', action);
    return el;
  };
  function update() {
    buttons.forEach((btn, slug) => {
      btn.setAttribute('aria-pressed', String(saved.has(slug)));
    });
    if (!toggle) return;
    toggle.hidden = false;
    toggle.querySelector('[data-saved-label]').textContent = 'Saved (' + [...buttons.keys()].filter(id => saved.has(id)).length + ')';
    toggle.setAttribute('aria-pressed', String(only));
  }
  function filter() {
    update();
    document.dispatchEvent(new CustomEvent('saved-filter', {detail: only ? saved : null}));
  }
  document.querySelectorAll('[data-home-slug],.catalog-card[data-property],[data-property-page]').forEach(card => {
    const slug = card.dataset.homeSlug || card.dataset.property || card.dataset.propertyPage;
    const name = card.querySelector('h1,h2,h3')?.textContent.trim() || slug;
    const save = button('home-heart', '', () => {
      if (saved.has(slug)) saved.delete(slug);
      else saved.add(slug);
      try { localStorage.setItem(key, JSON.stringify([...saved])); } catch { /* Keep this page usable. */ }
      if (only && toggle) { filter(); toggle.focus({preventScroll:true}); }
      else update();
    });
    save.setAttribute('aria-label', 'Save ' + name);
    save.append(document.getElementById('save-icon').content.cloneNode(true));
    buttons.set(slug, save);
    const strip = card.querySelector('[data-ts-strip]');
    if (!strip) {
      card.querySelector('.g-gallery-frame').append(save);
      return;
    }
    card.append(save);
    strip.tabIndex = 0;
    strip.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      strip.scrollLeft += (event.key === 'ArrowRight' ? 1 : -1) * strip.clientWidth;
    });
    for (const step of [-1,1]) {
      const arrow = button('photo-step', '', () => {
        const width = strip.clientWidth;
        const n = strip.children.length;
        strip.scrollLeft = ((Math.round(strip.scrollLeft / width) + n + step) % n) * width;
      });
      arrow.append(document.getElementById(step < 0 ? 'photo-left' : 'photo-right').content.cloneNode(true));
      arrow.dataset.dir = step;
      arrow.setAttribute('aria-label', (step < 0 ? 'Previous' : 'Next') + ' photo of ' + name);
      card.append(arrow);
    }
  });
  update();
  if (toggle) {
    toggle.addEventListener('click', () => {
      only = !only;
      const url = new URL(location.href);
      url.hash = only ? 'saved' : 'catalog-heading';
      history.replaceState(history.state, '', url);
      filter();
    });
    window.addEventListener('hashchange', () => {
      if (location.hash !== '#saved') return;
      only = true;
      filter();
      toggle.focus();
    });
    if (only) filter();
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) { saved = read(); only ? filter() : update(); }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { saved = read(); only ? filter() : update(); }
  });
})();
