/* Approved After A: manual progressive enhancement of the real homepage cards. */
(function () {
  'use strict';
  var root = document.querySelector('[data-home-deck]');
  if (!root) return;
  var stage = root.querySelector('.g-postcards');
  var cards = Array.from(stage.children);
  var phone = matchMedia('(max-width:700px)');
  var status = root.querySelector('[data-deck-status]');
  // Both layouts now use the full list. Keep keyboard focus in DOM order.
  function draw() {
    const visible = cards.filter(card => !card.classList.contains('ts-filtered'));
    cards.forEach(card => {
      const hidden = !visible.includes(card);
      card.setAttribute('aria-hidden', String(hidden));
      card.querySelectorAll('a').forEach(link => { link.tabIndex = hidden ? -1 : 0; });
    });
    status.hidden = phone.matches;
    status.textContent = visible.length + (visible.length === 1 ? ' home' : ' homes');
  }
  const observer = new MutationObserver(draw);
  cards.forEach(card => observer.observe(card, { attributes:true, attributeFilter:['class'] }));
  phone.addEventListener('change', draw);
  root.querySelectorAll('[data-deck-controls],[data-deck-names],[data-deck-back]').forEach(el => { el.hidden = true; });
  // Phones: the tapped card's first photo takes the home's transition name (guest.css, home-deck.css), so it
  // grows into the home page photo. Only while that photo shows, and only when nothing else carries the name.
  stage.addEventListener('click', function (event) {
    var link = event.target.closest('.g-postcard a[href^="/properties/"]');
    var strip = link && link.querySelector('.ts-strip');
    var photo = strip && strip.querySelector('img[data-property-photo]');
    if (!photo || !phone.matches || strip.scrollLeft > 8) return;
    var slug = photo.getAttribute('data-property-photo');
    var taken = Array.from(document.querySelectorAll('[data-transition-home="' + slug + '"]')).some(function (other) {
      return other !== photo && other.getClientRects().length > 0;
    });
    if (!taken) photo.setAttribute('data-transition-home', slug);
  }, true);
  root.classList.add('hd-ready', 'hd-open');
  draw();
})();
