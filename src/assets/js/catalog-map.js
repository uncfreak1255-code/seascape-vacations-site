(() => {
  const panel = document.getElementById('area-map');
  if (!panel) return;
  const open = document.querySelector('[data-map-toggle]');
  const cards = [...document.querySelectorAll('.catalog-card')];
  let chosen, expanded = false;
  function show(card) {
    const visible = cards.filter(item => !item.hidden);
    chosen = visible.includes(card) ? card : visible[0];
    open.disabled = !chosen;
    if (!chosen) expanded = false;
    panel.hidden = !expanded;
    panel.parentElement.classList.toggle('map-open', expanded);
    open.setAttribute('aria-expanded', String(expanded));
    open.textContent = expanded ? 'Show grid' : 'Show map';
    for (const item of cards) {
      item.classList.toggle('mapped', expanded && item === chosen);
      item.querySelector('.view-area').hidden = !expanded;
    }
    if (!expanded) return;
    const area = chosen.querySelector('.view-area').dataset;
    const link = chosen.querySelector('.catalog-title-link');
    panel.querySelector('h2').textContent = area.areaName;
    panel.querySelector('img').src = area.areaMap;
    panel.querySelector('img').alt = 'General area of ' + area.areaName;
    panel.querySelector('a').textContent = 'Explore ' + link.textContent;
    panel.querySelector('a').href = link.href;
    panel.querySelectorAll('button').forEach(btn => { btn.disabled = visible.length < 2; });
  }
  open.hidden = false;
  open.addEventListener('click', () => { expanded = !expanded; show(chosen); });
  cards.forEach(card => card.querySelector('.view-area').addEventListener('click', () => {
    show(card);
    panel.scrollIntoView({block:'nearest'});
  }));
  panel.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => {
    const visible = cards.filter(item => !item.hidden);
    show(visible[(visible.indexOf(chosen) + Number(btn.dataset.step) + visible.length) % visible.length]);
  }));
  document.addEventListener('catalog-results', () => show(chosen));
  show();
})();
