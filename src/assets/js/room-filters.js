(() => {
  const gallery = document.querySelector('.g-photo-dialog');
  if (gallery) {
    const images = [...gallery.querySelectorAll('[data-gallery-src]')];
    const groups = document.createElement('div');
    groups.className = 'room-tabs';
    groups.setAttribute('role', 'group');
    groups.setAttribute('aria-label', 'Photo categories');
    const categories = [
      ['All photos', /./], ['Bedrooms', /bedroom|bunk|sleeping/i],
      ['Kitchen', /kitchen/i], ['Bathrooms', /bathroom/i],
      ['Outdoors', /pool|patio|dock|yard|spa|turf|exterior|screened|pickleball|putting|outdoor|lanai/i]
    ];
    const reset = () => {
      for (const btn of groups.children) btn.setAttribute('aria-pressed', String(btn === groups.firstChild));
      images.forEach(img => { img.hidden = false; });
      gallery.scrollTop = groups.scrollLeft = 0;
    };
    for (const [label, pattern] of categories) {
      const matches = img => pattern.test(img.alt.split(' — ').pop());
      if (!images.some(matches)) continue;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = label;
      tab.addEventListener('click', () => {
        for (const btn of groups.children) btn.setAttribute('aria-pressed', String(btn === tab));
        images.forEach(img => { img.hidden = !matches(img); });
        gallery.scrollTop = 0;
      });
      groups.append(tab);
    }
    gallery.querySelector('.g-photo-grid').before(groups);
    gallery.addEventListener('close', reset);
    reset();
  }
})();
