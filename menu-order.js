/* ================================================================
   Menu + Order Page — menu-order.js
   Product catalog, sticky cart, WhatsApp checkout flow
   ================================================================ */

(function () {
  'use strict';

  const MENU = [
    { id: 'cookie-classic-choc-chip', name: 'Classic Chocolate Chip', category: 'cookies', description: 'Buttery cookie loaded with semi-sweet chocolate chips.', boxPrices: { '4': 469, '6': 679, '9': 949 }, bestseller: false },
    { id: 'cookie-golden-walnut', name: 'Golden Walnut', category: 'cookies', description: 'Toasted walnuts folded into a golden-brown butter cookie.', boxPrices: { '4': 469, '6': 679, '9': 949 }, bestseller: false },
    { id: 'cookie-double-choc-chip', name: 'Double Chocolate Chip', category: 'cookies', description: 'Double cocoa dough with dark and milk chocolate chunks.', boxPrices: { '4': 519, '6': 749, '9': 999 }, bestseller: true },
    { id: 'cookie-molten-nutella-lava', name: 'Molten Nutella Lava', category: 'cookies', description: 'A Nutella-filled centre that oozes with every bite.', boxPrices: { '4': 539, '6': 779, '9': 1049 }, bestseller: true },
    { id: 'brownie-classic', name: 'Classic Brownie', category: 'brownies-classics', description: 'Fudgy, crackle-top brownie with rich dark chocolate.', boxPrices: { '4': 459, '6': 679, '9': 979 }, bestseller: false },
    { id: 'brownie-walnut', name: 'Walnut Brownie', category: 'brownies-classics', description: 'Classic brownie topped with crunchy walnut halves.', boxPrices: { '4': 539, '6': 799, '9': 1149 }, bestseller: false },
    { id: 'brownie-nutella', name: 'Nutella Brownie', category: 'brownies-specials', description: 'Swirled with creamy Nutella throughout.', boxPrices: { '4': 519, '6': 739, '9': 1069 }, bestseller: false },
    { id: 'brownie-biscoff', name: 'Biscoff Brownie', category: 'brownies-specials', description: 'Lotus Biscoff spread swirled into a fudgy brownie.', boxPrices: { '4': 519, '6': 769, '9': 1119 }, bestseller: true },
    { id: 'brownie-pistachio-kunafa', name: 'Pistachio Kunafa Brownie', category: 'brownies-specials', description: 'Pistachio cream and kunafa crumble on a chocolate brownie.', boxPrices: { '4': 539, '6': 799, '9': 1169 }, bestseller: true },
  ];

  const PRODUCT_PHOTOS = [
    'assets/products/1.jpg', 'assets/products/2.jpg', 'assets/products/3.jpg',
    'assets/products/4.jpg', 'assets/products/5.jpg', 'assets/products/6.jpg',
    'assets/products/7.jpg', 'assets/products/8.jpg', 'assets/products/9.jpg',
  ];

  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
  let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';
  const DELIVERY_CHARGE = 50;
  const WHATSAPP_NUMBER = '918826105137';

  const CART_KEY = 'bakery_cart';
  const MODE_KEY = 'bakery_order_mode';

  const els = {
    cartBadge: document.getElementById('cart-badge'),
    productGrid: document.getElementById('product-grid'),
    cartItems: document.getElementById('cart-items'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartModeSelect: document.getElementById('cart-mode'),
    stickyBarCount: document.getElementById('cart-bar-count'),
    stickyBarCountPlural: document.getElementById('cart-bar-count-plural'),
    stickyBarTotal: document.getElementById('cart-bar-total'),
    cartDrawer: document.getElementById('cart-drawer'),
    orderConfirmation: document.getElementById('order-confirmation'),
  };

  // ----------------------------------------------------------------
  // Festival flag — change this to switch festivals
  // ----------------------------------------------------------------
  const FESTIVAL_FLAG = 'normal';

  function applyFestival() {
    document.querySelectorAll('.festival').forEach(section => {
      section.style.display = 'none';
    });
    if (FESTIVAL_FLAG !== 'normal') {
      const fest = document.getElementById('festival-' + FESTIVAL_FLAG);
      if (fest) fest.style.display = 'block';
    }
    document.body.classList.add('festive-' + FESTIVAL_FLAG);
  }

  // ----------------------------------------------------------------
  // Cart helpers
  // ----------------------------------------------------------------
  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCart();
    updateStickyBar();
  }

  function updateCartBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
    if (els.stickyBarCount) els.stickyBarCount.textContent = totalQty;
    if (els.stickyBarCountPlural) els.stickyBarCountPlural.textContent = totalQty !== 1 ? 's' : '';
  }

  function addToCart(product) {
    const boxSize = Object.keys(product.boxPrices)[0] || '1';
    const { boxPrices } = product;
    let unitPrice = boxPrices && boxPrices[boxSize] ? boxPrices[boxSize] : 0;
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

  function cartTotal() {
    const subtotal = cartSubtotal();
    if (orderMode === 'delivery' && cart.length > 0) {
      return subtotal + DELIVERY_CHARGE;
    }
    return subtotal;
  }

  function formatMoney(n) {
    return '₹' + n.toLocaleString('en-IN');
  }

  // ----------------------------------------------------------------
  // Render product grid — separated into Cookies & Brownies sections
  // ----------------------------------------------------------------
  function renderProducts() {
    if (!els.productGrid) return;

    const cookies = MENU.filter(p => p.category === 'cookies');
    const brownies = MENU.filter(p => p.category === 'brownies-classics' || p.category === 'brownies-specials');

    const renderSection = (title, items) => `
      <section class="product-section-group">
        <h3 class="section-title">${title}</h3>
        <div class="product-grid-inner">
          ${items.map((p, i) => {
            const photo = PRODUCT_PHOTOS[(i % PRODUCT_PHOTOS.length)];
            const boxSizes = Object.keys(p.boxPrices);
            const defaultBox = boxSizes[0];
            const unitPrice = p.boxPrices[defaultBox] || 0;

            const bestsellerBadge = p.bestseller
              ? `<span class="product-card-badge">Bestseller</span>`
              : '';

            const boxSelect = boxSizes.length > 1
              ? `<label class="box-label" for="box-${p.id}">Box size</label><select class="box-select" id="box-${p.id}">${boxSizes.map(b => `<option value="${b}" ${b === defaultBox ? 'selected' : ''}>Box of ${b}</option>`).join('')}</select>`
              : '';

            return `
              <article class="product-card" data-product-id="${p.id}">
                <img src="${photo}" alt="${p.name}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
                ${bestsellerBadge}
                <div class="product-card-body">
                  <div class="product-card-name">${p.name}</div>
                  <div class="product-card-description">${p.description}</div>
                  <div class="product-card-price">${formatMoney(unitPrice)} / box</div>
                  <div class="product-card-actions">
                    ${boxSelect}
                    <label class="qty-label" for="qty-${p.id}">Qty</label>
                    <input type="number" class="qty-input" id="qty-${p.id}" value="1" min="1" aria-label="Quantity for ${p.name}">
                    <button class="btn-add" data-product-id="${p.id}">Add to Cart</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

    els.productGrid.innerHTML = `
      ${cookies.length ? renderSection('Cookies', cookies) : ''}
      ${brownies.length ? renderSection('Brownies', brownies) : ''}
    `;
  }

  // ----------------------------------------------------------------
  // Render cart drawer
  // ----------------------------------------------------------------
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
    const delivery = orderMode === 'delivery' && cart.length > 0 ? DELIVERY_CHARGE : 0;
    const total = subtotal + delivery;

    if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(subtotal);

    const deliveryLine = document.querySelector('.cart-delivery-line');
    if (delivery > 0) {
      if (!deliveryLine) {
        const line = document.createElement('div');
        line.className = 'cart-delivery-line';
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.fontSize = '0.9rem';
        line.style.color = 'var(--color-dark-gray)';
        line.innerHTML = '<span>Delivery charge</span><span>₹50</span>';
        els.cartDrawer.querySelector('.cart-footer').insertBefore(line, els.cartDrawer.querySelector('.cart-whatsapp-btn'));
      } else {
        deliveryLine.querySelector('span:last-child').textContent = '₹50';
      }
    } else if (deliveryLine) {
      deliveryLine.remove();
    }

    let existingTotal = document.querySelector('.cart-total-line');
    if (!existingTotal) {
      const line = document.createElement('div');
      line.className = 'cart-total-line';
      line.style.display = 'flex';
      line.style.justifyContent = 'space-between';
      line.style.fontSize = '1.1rem';
      line.style.fontWeight = '700';
      line.style.color = 'var(--color-ink)';
      line.style.marginTop = '8px';
      line.innerHTML = '<span>Total</span><span id="cart-total-display">' + formatMoney(total) + '</span>';
      els.cartDrawer.querySelector('.cart-footer').insertBefore(line, els.cartDrawer.querySelector('.cart-whatsapp-btn'));
    } else {
      existingTotal.querySelector('#cart-total-display').textContent = formatMoney(total);
    }
  }

  // ----------------------------------------------------------------
  // Update sticky cart bar
  // ----------------------------------------------------------------
  function updateStickyBar() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cartTotal();

    if (els.stickyBarCount) els.stickyBarCount.textContent = totalQty;
    if (els.stickyBarCountPlural) els.stickyBarCountPlural.textContent = totalQty !== 1 ? 's' : '';
    if (els.stickyBarTotal) els.stickyBarTotal.textContent = formatMoney(total);
  }

  // ----------------------------------------------------------------
  // Set order mode
  // ----------------------------------------------------------------
  function setOrderMode(mode) {
    orderMode = mode;
    localStorage.setItem(MODE_KEY, mode);
    if (els.cartModeSelect) els.cartModeSelect.value = mode;
    renderCart();
    updateStickyBar();
  }

  // ----------------------------------------------------------------
  // WhatsApp checkout
  // ----------------------------------------------------------------
  function generateWhatsAppText() {
    if (cart.length === 0) return 'Your cart is empty.';
    const items = cart.map(i => `${i.name} x ${i.qty} (Box of ${i.boxSize}) — ${formatMoney(i.lineTotal)}`).join(' | ');
    const subtotal = cartSubtotal();
    const delivery = orderMode === 'delivery' && cart.length > 0 ? DELIVERY_CHARGE : 0;
    const total = subtotal + delivery;
    const modeLabel = orderMode === 'delivery' ? 'Delivery (₹50 extra)' : 'Self Pickup';

    const lines = [
      'New Order — Franbella Bakehouse',
      'Mode: ' + modeLabel,
      'Items: ' + items,
      'Subtotal: ' + formatMoney(subtotal),
      delivery > 0 ? 'Delivery charge: ₹50' : '',
      'Total: ' + formatMoney(total),
      '',
      'Please share your details:',
      'Name: ____',
      'Phone: ____',
      orderMode === 'delivery' ? 'Address: ____' : '',
      'Delivery Date/Time: ____',
      'Any notes: ____',
    ].filter(Boolean);
    return lines.join('\n');
  }

  function checkoutWhatsApp() {
    if (cart.length === 0) {
      showToast('Your cart is empty. Add some items before ordering.');
      return;
    }
    const text = generateWhatsAppText();
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    location.href = url;
    showOrderConfirmation();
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
    if (!els.cartDrawer) return;
    const isOpen = els.cartDrawer.classList.contains('open');
    if (show === undefined) show = !isOpen;
    if (show) {
      els.cartDrawer.classList.add('open');
      els.cartDrawer.setAttribute('aria-hidden', 'false');
      renderCart();
      document.body.style.overflow = 'hidden';
    } else {
      els.cartDrawer.classList.remove('open');
      els.cartDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  function showOrderConfirmation() {
    if (!els.orderConfirmation) return;
    els.orderConfirmation.setAttribute('aria-hidden', 'false');
    els.orderConfirmation.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideOrderConfirmation() {
    if (!els.orderConfirmation) return;
    els.orderConfirmation.setAttribute('aria-hidden', 'true');
    els.orderConfirmation.style.display = 'none';
    document.body.style.overflow = '';
  }

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  function init() {
    applyFestival();
    updateCartBadge();
    renderProducts();
    renderCart();
    updateStickyBar();

    // Add to cart delegation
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
      } else if (action === 'checkout') {
        checkoutWhatsApp();
      } else if (action === 'hide-confirmation') {
        hideOrderConfirmation();
      }
    });

    // Cart trigger from nav
    const cartTrigger = document.querySelector('.cart-trigger');
    if (cartTrigger) {
      cartTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCartDrawer(true);
      });
    }

    // Mode select
    if (els.cartModeSelect) {
      els.cartModeSelect.addEventListener('change', (e) => setOrderMode(e.target.value));
    }

    // Sticky bar checkout
    const stickyCheckout = document.getElementById('cart-checkout-btn');
    if (stickyCheckout) {
      stickyCheckout.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCartDrawer(true);
      });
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
