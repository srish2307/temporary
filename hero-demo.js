(function () {
  'use strict';

  const hero = document.querySelector('.bake-hero');
  const scene = document.querySelector('.bake-hero__scene');
  if (!hero || !scene) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let targetMouseX = 0;
  let targetMouseY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let frame = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function render() {
    const range = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = clamp((window.scrollY - hero.offsetTop) / range, 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const shift = eased * 150;
    const lift = eased * -24;
    const scale = eased * 0.055;

    if (!reduceMotion.matches) {
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;
      scene.style.setProperty('--mx', `${mouseX}px`);
      scene.style.setProperty('--my', `${mouseY}px`);
      scene.style.setProperty('--scroll-shift', `${shift}px`);
      scene.style.setProperty('--scroll-lift', `${lift}px`);
      scene.style.setProperty('--scroll-scale', scale);
    }

    frame = 0;
  }

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  window.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches || event.pointerType === 'touch') return;
    targetMouseX = (event.clientX / window.innerWidth - 0.5) * 14;
    targetMouseY = (event.clientY / window.innerHeight - 0.5) * 8;
    requestRender();
  }, { passive: true });
  reduceMotion.addEventListener?.('change', requestRender);
  render();
})();
