/* Franbella homepage interactions */
(function () {
  'use strict';

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      mainNav.classList.toggle('open', !open);
      document.body.classList.toggle('menu-open', !open);
      const label = menuToggle.querySelector('.sr-only');
      if (label) label.textContent = open ? 'Open menu' : 'Close menu';
    });
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      document.querySelectorAll('.category-tab').forEach(item => {
        item.classList.toggle('active', item === tab);
        item.setAttribute('aria-selected', item === tab ? 'true' : 'false');
      });
      document.querySelectorAll('.product-feature').forEach(card => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  document.querySelectorAll('.faq-list details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      document.querySelectorAll('.faq-list details').forEach(other => {
        if (other !== detail) other.open = false;
      });
    });
  });

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const marquee = document.querySelector('.hero-marquee');
  if (marquee && finePointer.matches && !reduceMotion.matches) {
    const track = marquee.querySelector('.marquee-track');
    const setMarqueeSpeed = playbackRate => {
      const animation = track.getAnimations().find(item => item.animationName === 'marquee');
      if (animation) animation.updatePlaybackRate(playbackRate);
    };

    marquee.addEventListener('pointerenter', () => setMarqueeSpeed(0.5));
    marquee.addEventListener('pointerleave', () => setMarqueeSpeed(1));
  }

})();
