(() => {
  const choices = document.querySelector('.fx-choices');
  if (!choices) return;
  const buttons = [...choices.querySelectorAll('[data-plan]')];
  const panels = [...document.querySelectorAll('[data-plan-panel]')];
  const select = button => {
    for (const control of buttons) control.setAttribute('aria-pressed', String(control === button));
    for (const panel of panels) panel.hidden = panel.dataset.planPanel !== button.dataset.plan;
  };
  for (const button of buttons) button.addEventListener('click', () => select(button));
  select(buttons.find(button => button.getAttribute('aria-pressed') === 'true') || buttons[0]);
  choices.hidden = false;
  choices.inert = false;
  document.documentElement.classList.add('rainy-day-ready');

  const stayBtns = [...document.querySelectorAll('.guide-stay-here .guide-stay-here__btn')];
  const bar = document.querySelector('#sticky-book-bar');
  if (stayBtns.length && bar && 'IntersectionObserver' in window) {
    const visibleBtns = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.75) visibleBtns.add(entry.target);
        else visibleBtns.delete(entry.target);
      }
      bar.hidden = visibleBtns.size > 0;
    }, {threshold:[0, 0.75, 1]});
    for (const btn of stayBtns) observer.observe(btn);
  }
})();
