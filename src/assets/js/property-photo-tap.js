(function () {
  const button = document.querySelector('[data-open-gallery]');
  if (!button) return;
  const phone = matchMedia('(max-width:700px)');
  document.querySelectorAll('.g-gallery-photo,.g-room-photo').forEach(link => {
    link.addEventListener('click', event => {
      if (!phone.matches) return;
      event.preventDefault();
      button.click();
    });
  });

  // Preserve the original phone sequence when the desktop mosaic differs.
  // The swipe counter observes the same nodes through a live collection.
  const frame = document.querySelector('[data-phone-order]');
  if (!frame) return;
  const strip = frame.querySelector('.g-gallery');
  const grid = document.querySelector('.g-photo-dialog .g-photo-grid');
  const order = frame.dataset.phoneOrder.trim().split(' ');
  const desktop = Array.from(grid.children, (image, index) => ({
    image, slide: strip.children[index], rank: order.indexOf(image.dataset.gallerySrc)
  }));
  const mobile = desktop.slice().sort((a, b) => a.rank - b.rank);
  function arrangePhotos() {
    (phone.matches ? mobile : desktop).forEach(({slide, image}, index) => {
      strip.appendChild(slide);
      grid.appendChild(image);
      slide.setAttribute('aria-label', 'Photo ' + (index + 1) + ' of ' + desktop.length);
    });
  }
  if (phone.matches) arrangePhotos();
  phone.addEventListener('change', arrangePhotos);
})();
