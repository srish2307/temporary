/* Franbella food cursor for fine-pointer devices */
(function () {
  'use strict';

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cursor = document.querySelector('.cookie-cursor');
  if (!cursor || !finePointer.matches || reduceMotion.matches) return;

  document.body.classList.add('custom-cursor-active');
  let cursorX = -50;
  let cursorY = -50;
  let targetX = -50;
  let targetY = -50;
  let lastTrail = 0;
  let trailIndex = 0;

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;

    targetX = event.clientX;
    targetY = event.clientY;
    cursor.style.opacity = '1';

    const now = performance.now();
    if (now - lastTrail > 90) {
      const trail = document.createElement('span');
      trail.className = `cursor-trail ${trailIndex++ % 2 === 0 ? 'cookie' : 'brownie'}`;
      trail.style.left = `${event.clientX - 8}px`;
      trail.style.top = `${event.clientY - 8}px`;
      document.body.appendChild(trail);
      window.setTimeout(() => trail.remove(), 1420);
      lastTrail = now;
    }
  });

  document.addEventListener('pointerleave', () => {
    cursor.style.opacity = '0';
  });

  function animateCursor() {
    cursorX += (targetX - cursorX) * 0.22;
    cursorY += (targetY - cursorY) * 0.22;
    cursor.style.transform = `translate(${cursorX - 15}px, ${cursorY - 15}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
})();
