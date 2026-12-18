(function () {
  'use strict';
  var pressedButton=null;
  function releasePress(){if(pressedButton){pressedButton.removeAttribute('data-pressed');pressedButton=null;}}
  document.addEventListener('pointerdown',function(event){
    if(!event.isPrimary||event.button!==0)return;
    releasePress();
    var button=event.target.closest('.guest-shell .g-button,.guest-site .g-button,.guest-site .btn-brand,.guest-site .btn,.guest-site .catalog-filter,.guest-site .catalog-compare-toggle,.guest-shell .guide-conversion-shell a.guide-cta-btn,.guest-shell .guide-save50-module a.guide-save50-cta,.guest-shell .guide-email-capture-form button,.guest-shell #sticky-book-bar a,.guest-shell .mobile-cta-bar .btn-gold,.guest-site .g-postcard>a');
    if(button){pressedButton=button;button.setAttribute('data-pressed','true');}
  });
  document.addEventListener('pointerup',releasePress);
  document.addEventListener('pointercancel',releasePress);
  document.addEventListener('pointermove',function(event){if(pressedButton&&!pressedButton.contains(document.elementFromPoint(event.clientX,event.clientY)))releasePress();});
  window.addEventListener('blur',releasePress);
  var menu=document.querySelector('.g-menu-button'),menuPanel=document.getElementById('guest-menu'),menuCloseTimer=null,menuVersion=0;
  function overlayOutMs(){var raw=getComputedStyle(menuPanel).getPropertyValue('--g-overlay-out').trim();var value=parseFloat(raw);return !value||window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:raw.indexOf('ms')>=0?value:value*1000;}
  function clearMenuTimer(){if(menuCloseTimer){clearTimeout(menuCloseTimer);menuCloseTimer=null;}}
  function setMenuOpen(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',(open?'Close ':'Open ')+menu.textContent.trim().toLowerCase());}
  function closeMenu(instant){menuVersion++;clearMenuTimer();setMenuOpen(false);menuPanel.classList.remove('is-open');if(instant){menuPanel.hidden=true;return;}menuCloseTimer=setTimeout(function(){menuPanel.hidden=true;menuCloseTimer=null;},overlayOutMs());}
  function openMenu(){var version=++menuVersion;clearMenuTimer();menuPanel.hidden=false;setMenuOpen(true);requestAnimationFrame(function(){requestAnimationFrame(function(){if(version!==menuVersion)return;menuPanel.classList.add('is-open');});});}
  if (menuPanel && menu) menuPanel.addEventListener('click', function(event) {
    if (event.target.closest('a')) closeMenu(true);
  });
  if(menu&&menuPanel){menu.addEventListener('click',function(){if(menu.getAttribute('aria-expanded')==='true')closeMenu(false);else openMenu();});document.addEventListener('keydown',function(event){if(event.key==='Escape'&&!menuPanel.hidden){closeMenu(true);menu.focus();}});}
  if (menu && menuPanel) {
    function dismissOutside(event) {
      if (menu.getAttribute('aria-expanded') === 'true' &&
          !event.target.closest('[data-menu-open]') && !menu.contains(event.target) && !menuPanel.contains(event.target)) closeMenu(false);
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    window.addEventListener('resize', function() {
      if (menuPanel.hidden || menu.getClientRects().length) return;
      const controls = document.querySelectorAll('[data-menu-open]');
      if (!Array.from(controls).some(button => button.getClientRects().length)) closeMenu(true);
    });
  }
  /* docs/design/page-transitions.md */
  var header=document.querySelector('.g-header');if(header){var pin=function(event){if(!event.viewTransition)return;header.style.viewTransitionName=(window.scrollY>0||(menuPanel&&!menuPanel.hidden))?'none':'';};window.addEventListener('pageswap',pin);window.addEventListener('pagereveal',pin);}
})();
