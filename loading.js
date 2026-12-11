(function () {
  'use strict';

  const loader = document.getElementById('site-loader');
  if (!loader) return;

  document.body.classList.add('loading');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.remove('loading');
    loader.remove();
    return;
  }
  const label = document.getElementById('loader-label');
  const progress = document.getElementById('loader-progress');
  const steps = ['Getting ready...', 'Mixing...', 'Baking...', 'Wrapping up...'];
  let step = 0;
  let pageReady = false;
  let finished = false;

  const finish = () => {
    if (finished || !pageReady || step < steps.length) return;
    finished = true;
    loader.classList.add('is-complete');
    document.body.classList.remove('loading');
    window.setTimeout(() => loader.remove(), 420);
  };

  window.addEventListener('franbella:ready', () => {
    pageReady = true;
    finish();
  }, { once: true });

  const timer = window.setInterval(() => {
    step += 1;
    if (label) label.textContent = steps[Math.min(step, steps.length - 1)];
    if (progress) progress.style.width = `${Math.min(100, step * 25)}%`;
      if (step >= steps.length) {
        window.clearInterval(timer);
        finish();
      }
    }, 420);

  window.setTimeout(() => {
    pageReady = true;
    finish();
  }, 2200);
}());
