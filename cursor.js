/* Franbella food cursor for fine-pointer devices */
(function () {
  'use strict';

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cursor = document.querySelector('.plate-cursor');
  if (!cursor || !finePointer.matches || reduceMotion.matches) return;

  document.body.classList.add('custom-cursor-active');

  let frame = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  const render = () => {
    frame = 0;
    x += (targetX - x) * 0.24;
    y += (targetY - y) * 0.24;
    cursor.style.transform = `translate(${x - 20}px, ${y - 20}px)`;
  };

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;

    targetX = event.clientX;
    targetY = event.clientY;
    cursor.style.opacity = '1';
    if (!frame) frame = window.requestAnimationFrame(render);
  });

  const interactiveSelector = 'a, button, input, select, summary, [role="button"]';
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    if (event.target.closest(interactiveSelector)) {
      cursor.classList.add('cursor-hover', 'cursor-control');
    }
  });

  document.addEventListener('pointerout', event => {
    if (event.pointerType !== 'mouse') return;
    const fromControl = event.target.closest(interactiveSelector);
    const toControl = event.relatedTarget instanceof Element
      ? event.relatedTarget.closest(interactiveSelector)
      : null;
    if (fromControl && !toControl) cursor.classList.remove('cursor-hover', 'cursor-control');
  });

  document.addEventListener('pointerleave', () => {
    cursor.style.opacity = '0';
  });

})();
