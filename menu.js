/* ================================================================
   Menu Page — menu.js
   Product catalog rendering + add to cart
   ================================================================ */

(function () {
  'use strict';

  const MENU = [
    { id: 'cookie-classic-choc-chip', name: 'Classic Chocolate Chip', category: 'cookies', description: 'Buttery cookie loaded with semi-sweet chocolate chips.', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false },
    { id: 'cookie-golden-walnut', name: 'Golden Walnut', category: 'cookies', description: 'Toasted walnuts folded into a golden-brown butter cookie.', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false },
    { id: 'cookie-double-choc-chip', name: 'Double Chocolate Chip', category: 'cookies', description: 'Double cocoa dough with dark and milk chocolate chunks.', pricePerPiece: 135, boxPrices: { '4': 519, '6': 749 }, bestseller: true },
    { id: 'cookie-molten-nutella-lava', name: 'Molten Nutella Lava', category: 'cookies', description: 'A Nutella-filled centre that oozes with every bite.', pricePerPiece: 140, boxPrices: { '4': 539, '6': 779 }, bestseller: true },
    { id: 'brownie-classic', name: 'Classic Brownie', category: 'brownies-classics', description: 'Fudgy, crackle-top brownie with rich dark chocolate.', pricePerPiece: 120, boxPrices: { '4': 459, '6': 679, '9': 979 }, bestseller: false },
    { id: 'brownie-walnut', name: 'Walnut Brownie', category: 'brownies-classics', description: 'Classic brownie topped with crunchy walnut halves.', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1149 }, bestseller: false },
    { id: 'brownie-nutella', name: 'Nutella Brownie', category: 'brownies-specials', description: 'Swirled with creamy Nutella throughout.', pricePerPiece: 135, boxPrices: { '4': 519, '6': 739, '9': 1069 }, bestseller: false },
    { id: 'brownie-biscoff', name: 'Biscoff Brownie', category: 'brownies-specials', description: 'Lotus Biscoff spread swirled into a fudgy brownie.', pricePerPiece: 135, boxPrices: { '4': 519, '6': 769, '9': 1119 }, bestseller: true },
    { id: 'brownie-pistachio-kunafa', name: 'Pistachio Kunafa Brownie', category: 'brownies-specials', description: 'Pistachio cream and kunafa crumble on a chocolate brownie.', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1169 }, bestseller: true },
  ];

  const PRODUCT_PHOTOS = [
    'assets/products/1.jpg', 'assets/products/2.jpg', 'assets/products/3.jpg',
    'assets/products/4.jpg', 'assets/products/5.jpg', 'assets/products/6.jpg',
    'assets/products/7.jpg', 'assets/products/8.jpg', 'assets/products/9.jpg',
  ];

  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
  const CART_KEY = 'bakery_cart';

  const els = {
    cartBadge: document.getElementById('cart-badge'),
    productGrid: document.getElementById('menu-product-grid'),
    cartItems: document.getElementById('cart-items'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartModeSelect: document.getElementById('cart-mode'),
    orderConfirmation: document.getElementById('order-confirmation'),
    hamburger: document.querySelector('.mobile-menu-toggle'),
    drawerClose: document.querySelector('.drawer-close'),
  };

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCart();
  }

  function updateCartBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
  }

  function addToCart(product) {
    const boxSize = Object.keys(product.boxPrices)[0] || '1';
    const { boxPrices, pricePerPiece } = product;
    let unitPrice = boxPrices && boxPrices[boxSize] ? boxPrices[boxSize] : pricePerPiece;
    const lineTotal = unitPrice;

    const cartKey = product.id + '|' + boxSize;
    const existing = cart.find(i => i.id + '|' + i.boxSize === cartKey);

    if (existing) {
      existing.qty += 1;
      existing.lineTotal = existing.qty * unitPrice;
    } else {
      cart.push({
        id: product.id, name: product.name, category: product.category,
        price: unitPrice, boxSize, qty: 1, lineTotal,
      });
    }

    saveCart();
    showToast(`${product.name} added to cart`);
  }

  function removeFromCart(cartKey) {
    cart = cart.filter(i => (i.id + '|' + i.boxSize) !== cartKey);
    saveCart();
  }

  function updateQty(cartKey, delta) {
    const item = cart.find(i => (i.id + '|' + i.boxSize) === cartKey);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    item.lineTotal = item.qty * item.price;
    saveCart();
  }

  function cartSubtotal() {
    return cart.reduce((sum, item) => sum + item.lineTotal, 0);
  }

  function formatMoney(n) {
    return '₹' + n.toLocaleString('en-IN');
  }

  function renderShop() {
    if (!els.productGrid) return;
    els.productGrid.innerHTML = MENU.map((p, i) => {
      const photo = PRODUCT_PHOTOS[i % PRODUCT_PHOTOS.length];
      const hasBoxes = Object.keys(p.boxPrices).length > 0;
      const boxSizes = hasBoxes ? Object.keys(p.boxPrices) : ['1'];
      const defaultBox = boxSizes[0];
      const unitPrice = p.boxPrices[defaultBox] || p.pricePerPiece;

      const bestsellerBadge = p.bestseller
        ? `<span class="product-card-badge">Bestseller</span>`
        : '';

      const boxSelect = hasBoxes
        ? `<label class="box-label" for="box-${p.id}">Box size</label><select class="box-select" id="box-${p.id}">${boxSizes.map(b => `<option value="${b}" ${b === defaultBox ? 'selected' : ''}>Box of ${b}</option>`).join('')}</select>`
        : '';

      return `
        <article class="product-card" data-product-id="${p.id}">
          <img src="${photo}" alt="${p.name}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
          ${bestsellerBadge}
          <div class="product-card-body">
            <div class="product-card-name">${p.name}</div>
            <div class="product-card-description">${p.description}</div>
            <div class="product-card-price">${formatMoney(unitPrice)} ${hasBoxes ? '(box)' : '(pc)'}</div>
            <div class="product-card-actions">
              ${boxSelect}
              <label class="qty-label" for="qty-${p.id}">Quantity</label>
              <input type="number" class="qty-input" id="qty-${p.id}" value="1" min="1" aria-label="Quantity for ${p.name}">
              <button class="btn-add" data-product-id="${p.id}">Add</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderCart() {
    if (!els.cartItems) return;
    if (cart.length === 0) {
      els.cartItems.innerHTML = '<div class="cart-empty"><p>Your cart is empty</p></div>';
      if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(0);
      return;
    }

    els.cartItems.innerHTML = cart.map(item => {
      const cartKey = item.id + '|' + item.boxSize;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-variant">Box of ${item.boxSize} &middot; ${formatMoney(item.price)} each</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="update-qty" data-cartkey="${cartKey}" data-delta="-1">&#8722;</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="update-qty" data-cartkey="${cartKey}" data-delta="1">&#43;</button>
          </div>
          <div class="cart-item-line">${formatMoney(item.lineTotal)}</div>
          <button class="cart-item-remove" data-action="remove-item" data-cartkey="${cartKey}">Remove</button>
        </div>
      `;
    }).join('');

    const subtotal = cartSubtotal();
    if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(subtotal);
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  function toggleCartDrawer(show) {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    const isOpen = drawer.classList.contains('open');
    if (show === undefined) show = !isOpen;
    if (show) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      renderCart();
      document.body.style.overflow = 'hidden';
    } else {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  function init() {
    updateCartBadge();
    renderShop();
    renderCart();

    // Cart event delegation
    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-product-id]');
      if (addBtn && addBtn.classList.contains('btn-add')) {
        const id = addBtn.dataset.productId;
        const product = MENU.find(p => p.id === id);
        if (product) addToCart(product);
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      if (action === 'update-qty') {
        const cartKey = actionBtn.dataset.cartkey;
        const delta = parseInt(actionBtn.dataset.delta, 10);
        updateQty(cartKey, delta);
      } else if (action === 'remove-item') {
        const cartKey = actionBtn.dataset.cartkey;
        removeFromCart(cartKey);
      } else if (action === 'close-cart') {
        toggleCartDrawer(false);
      } else if (action === 'whatsapp-order') {
        location.href = 'order.html';
      } else if (action === 'hide-confirmation') {
        const confirmation = document.getElementById('order-confirmation');
        if (confirmation) {
          confirmation.setAttribute('aria-hidden', 'true');
          confirmation.style.display = 'none';
          document.body.style.overflow = '';
        }
      }
    });

    const cartTrigger = document.querySelector('.cart-trigger');
    if (cartTrigger) {
      cartTrigger.addEventListener('click', () => toggleCartDrawer(true));
    }

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
