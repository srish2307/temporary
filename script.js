/* ================================================================
   Bakery Home Page — script.js
   Cart logic only (home page is static HTML)
   ================================================================ */

(function () {
  'use strict';

  // ----------------------------------------------------------------
  // Cart (shared with menu-order page via localStorage)
  // ----------------------------------------------------------------
  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];

  const els = {
    cartBadge: document.getElementById('cart-badge'),
    cartTrigger: document.querySelector('.cart-trigger'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartBackdrop: document.querySelector('.drawer-backdrop'),
    drawerClose: document.querySelector('.drawer-close'),
    whatsappBtn: document.querySelector('.cart-whatsapp-btn'),
  };

  function saveCart() {
    localStorage.setItem('bakery_cart', JSON.stringify(cart));
    updateBadge();
  }

  function updateBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
  }

  function toggleCartDrawer(show) {
    if (!els.cartDrawer) return;
    const isOpen = els.cartDrawer.classList.contains('open');
    if (show === undefined) show = !isOpen;
    if (show) {
      els.cartDrawer.classList.add('open');
      els.cartDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    } else {
      els.cartDrawer.classList.remove('open');
      els.cartDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  // Event delegation
  document.body.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.action;

    if (action === 'close-cart') {
      toggleCartDrawer(false);
    }
  });

  if (els.cartTrigger) {
    els.cartTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      toggleCartDrawer(true);
    });
  }

  if (els.cartBackdrop) {
    els.cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));
  }

  if (els.drawerClose) {
    els.drawerClose.addEventListener('click', () => toggleCartDrawer(false));
  }

  // Init badge
  updateBadge();

})();
