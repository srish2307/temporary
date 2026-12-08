/* ================================================================
   Bakery Website — script.js
   Cart logic, pickup/delivery mode, WhatsApp deep link, mobile nav
   ================================================================ */

(function () {
  'use strict';

  // ----------------------------------------------------------------
  // Festival flag — change this to switch festivals (normal, christmas, diwali, newyear)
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
  const MENU = [
    { id: 'cookie-classic-choc-chip', name: 'Classic Chocolate Chip', category: 'cookies', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false, description: 'Buttery cookie loaded with semi-sweet chocolate chips.' },
    { id: 'cookie-golden-walnut', name: 'Golden Walnut', category: 'cookies', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false, description: 'Toasted walnuts folded into a golden-brown butter cookie.' },
    { id: 'cookie-double-choc-chip', name: 'Double Chocolate Chip', category: 'cookies', pricePerPiece: 135, boxPrices: { '4': 519, '6': 749 }, bestseller: true, description: 'Double cocoa dough with dark and milk chocolate chunks.' },
    { id: 'cookie-molten-nutella-lava', name: 'Molten Nutella Lava', category: 'cookies', pricePerPiece: 140, boxPrices: { '4': 539, '6': 779 }, bestseller: true, description: 'A Nutella-filled centre that oozes with every bite.' },
    { id: 'brownie-classic', name: 'Classic Brownie', category: 'brownies-classics', pricePerPiece: 120, boxPrices: { '4': 459, '6': 679, '9': 979 }, bestseller: false, description: 'Fudgy, crackle-top brownie with rich dark chocolate.' },
    { id: 'brownie-walnut', name: 'Walnut Brownie', category: 'brownies-classics', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1149 }, bestseller: false, description: 'Classic brownie topped with crunchy walnut halves.' },
    { id: 'brownie-nutella', name: 'Nutella Brownie', category: 'brownies-specials', pricePerPiece: 135, boxPrices: { '4': 519, '6': 739, '9': 1069 }, bestseller: false, description: 'Swirled with creamy Nutella throughout.' },
    { id: 'brownie-biscoff', name: 'Biscoff Brownie', category: 'brownies-specials', pricePerPiece: 135, boxPrices: { '4': 519, '6': 769, '9': 1119 }, bestseller: true, description: 'Lotus Biscoff spread swirled into a fudgy brownie.' },
    { id: 'brownie-pistachio-kunafa', name: 'Pistachio Kunafa Brownie', category: 'brownies-specials', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1169 }, bestseller: true, description: 'Pistachio cream and kunafa crumble on a chocolate brownie.' },
  ];

  const PRODUCT_PHOTOS = [
    'assets/products/1.jpg', 'assets/products/2.jpg', 'assets/products/3.jpg',
    'assets/products/4.jpg', 'assets/products/5.jpg', 'assets/products/6.jpg',
    'assets/products/7.jpg', 'assets/products/8.jpg', 'assets/products/9.jpg',
  ];

  // ----------------------------------------------------------------
  // Cart state
  // ----------------------------------------------------------------
  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
  let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';
  const DELIVERY_CHARGE = 50;

  const CART_KEY = 'bakery_cart';
  const MODE_KEY = 'bakery_order_mode';
  const WHATSAPP_NUMBER = '918826105137';

  // ----------------------------------------------------------------
  // DOM refs
  // ----------------------------------------------------------------
  const els = {
    cartBadge: document.getElementById('cart-badge'),
    drawerCartCount: document.getElementById('drawer-cart-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartItems: document.getElementById('cart-items'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    drawerItemCount: document.getElementById('drawer-item-count'),
    shopGrid: document.getElementById('shop-grid'),
    mobileDrawer: document.getElementById('mobile-drawer'),
    orderConfirmation: document.getElementById('order-confirmation'),
    hamburger: document.querySelector('.mobile-menu-toggle'),
    drawerClose: document.querySelector('.drawer-close'),
    cartModeSelect: document.getElementById('cart-mode'),
    optPickup: document.getElementById('opt-pickup'),
    optDelivery: document.getElementById('opt-delivery'),
    actionbar: document.querySelector('.actionbar'),
    hero: document.getElementById('hero'),
  };

  // ----------------------------------------------------------------
  // Cart helpers
  // ----------------------------------------------------------------
  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function saveMode() {
    localStorage.setItem(MODE_KEY, orderMode);
  }

  function updateCartBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
    if (els.drawerCartCount) els.drawerCartCount.textContent = totalQty;
    if (els.drawerItemCount) els.drawerItemCount.textContent = totalQty + ' item' + (totalQty !== 1 ? 's' : '');
  }

  function addToCart(product) {
    const card = document.querySelector(`[data-product-id="${product.id}"]`);
    const boxSelect = card ? card.querySelector('.box-select') : null;
    const boxSize = boxSelect ? boxSelect.value : '1';
    const qtyInput = card ? card.querySelector('.qty-input') : null;
    const qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;

    const { boxPrices, pricePerPiece } = product;
    let unitPrice, lineTotal;
    if (boxPrices && boxPrices[boxSize]) {
      unitPrice = boxPrices[boxSize];
      lineTotal = unitPrice * qty;
    } else {
      unitPrice = pricePerPiece;
      lineTotal = pricePerPiece * qty;
    }

    const cartKey = product.id + '|' + boxSize;
    const existing = cart.find(i => i.id + '|' + i.boxSize === cartKey);
    const productImage = product.image || photo || '';

    if (existing) {
      existing.qty += qty;
      existing.lineTotal = existing.qty * unitPrice;
    } else {
      cart.push({
        id: product.id, name: product.name, category: product.category,
        price: unitPrice, boxSize, qty,
        image: productImage, lineTotal,
      });
    }

    saveCart();
    renderCartDrawer();
    updateCartBadge();
    showToast(`${product.name} added to cart`);
  }

  function removeFromCart(cartKey) {
    cart = cart.filter(i => (i.id + '|' + i.boxSize) !== cartKey);
    saveCart();
    renderCartDrawer();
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
    renderCartDrawer();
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
  // Render product cards (shop only)
  // ----------------------------------------------------------------
  function createProductCard(product, index) {
    const photo = PRODUCT_PHOTOS[index % PRODUCT_PHOTOS.length];
    const hasBoxes = Object.keys(product.boxPrices).length > 0;
    const boxSizes = hasBoxes ? Object.keys(product.boxPrices) : ['1'];
    const defaultBox = boxSizes[0];
    const unitPrice = product.boxPrices[defaultBox] || product.pricePerPiece;

    const boxId = 'box-' + product.id;
    const qtyId = 'qty-' + product.id;

    const boxSelect = hasBoxes
      ? `<label class="box-label" for="${boxId}">Box size</label><select class="box-select" id="${boxId}">${boxSizes.map(b => `<option value="${b}" ${b === defaultBox ? 'selected' : ''}>Box of ${b}</option>`).join('')}</select>`
      : '';

    const bestsellerBadge = product.bestseller
      ? `<span class="product-card-badge">Bestseller</span>`
      : '';

    return `
      <article class="product-card" data-product-id="${product.id}">
        <img src="${photo}" alt="${product.name}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
        ${bestsellerBadge}
        <div class="product-card-body">
          <div class="product-card-name">${product.name}</div>
          <div class="product-card-price">${formatMoney(unitPrice)} ${hasBoxes ? '(box)' : '(pc)'}</div>
          <div class="product-card-actions">
            ${boxSelect}
            <label class="qty-label" for="${qtyId}">Quantity</label>
            <input type="number" class="qty-input" id="${qtyId}" value="1" min="1" aria-label="Quantity for ${product.name}">
            <button class="btn-add" data-product-id="${product.id}">Add</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderShop() {
    if (!els.shopGrid) return;
    els.shopGrid.innerHTML = MENU.slice(0, 4).map((p, i) => createProductCard(p, i)).join('');
  }

  // ----------------------------------------------------------------
  // Cart drawer render
  // ----------------------------------------------------------------
  function renderCartDrawer() {
    if (!els.cartItems) return;
    if (cart.length === 0) {
      els.cartItems.innerHTML = `
        <div class="cart-empty">
          <p>Your cart is empty</p>
          <p style="font-size:0.9rem;color:#888;">Add some treats to get started.</p>
        </div>
      `;
      if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(0);
      return;
    }

    els.cartItems.innerHTML = cart.map(item => {
      const cartKey = item.id + '|' + item.boxSize;
      return `
        <div class="cart-item">
          <img src="${item.image || 'assets/products/hero.jpg'}" alt="${item.name}" class="cart-item-image" width="64" height="64" loading="lazy">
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

    if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(cartSubtotal());
    const delivery = orderMode === 'delivery' && cart.length > 0 ? DELIVERY_CHARGE : 0;
    const total = cartSubtotal() + delivery;

    const footer = els.cartDrawer.querySelector('.cart-footer');
    let existingNote = footer.querySelector('.cart-delivery-line');
    if (delivery > 0) {
      if (!existingNote) {
        const line = document.createElement('div');
        line.className = 'cart-delivery-line';
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.fontSize = '0.9rem';
        line.style.color = 'var(--color-dark-gray)';
        line.innerHTML = '<span>Delivery charge</span><span>₹50</span>';
        footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
      } else {
        existingNote.querySelector('span:last-child').textContent = '₹50';
      }
    } else if (existingNote) {
      existingNote.remove();
    }

    let existingTotal = footer.querySelector('.cart-total-line');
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
      footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
    } else {
      existingTotal.querySelector('#cart-total-display').textContent = formatMoney(total);
    }
  }

  // ----------------------------------------------------------------
  // Cart drawer open/close
  // ----------------------------------------------------------------
  function toggleCartDrawer(show) {
    if (!els.cartDrawer) return;
    const isOpen = els.cartDrawer.classList.contains('open');
    if (show === undefined) show = !isOpen;
    if (show) {
      els.cartDrawer.classList.add('open');
      els.cartDrawer.setAttribute('aria-hidden', 'false');
      renderCartDrawer();
      document.body.style.overflow = 'hidden';
      const focusable = els.cartDrawer.querySelector('button, [href], input, select');
      if (focusable) focusable.focus();
    } else {
      els.cartDrawer.classList.remove('open');
      els.cartDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.cartDrawer && els.cartDrawer.classList.contains('open')) toggleCartDrawer(false);
      if (els.mobileDrawer && els.mobileDrawer.classList.contains('open')) toggleMobileDrawer(false);
      if (els.orderConfirmation && els.orderConfirmation.getAttribute('aria-hidden') === 'false') hideOrderConfirmation();
    }
  });

  // ----------------------------------------------------------------
  // Order mode (pickup / delivery)
  // ----------------------------------------------------------------
  function setOrderMode(mode) {
    orderMode = mode;
    saveMode();
    if (els.optPickup) els.optPickup.classList.toggle('btn-active', mode === 'pickup');
    if (els.optDelivery) els.optDelivery.classList.toggle('btn-active', mode === 'delivery');
    if (els.cartModeSelect) els.cartModeSelect.value = mode;
    renderCartDrawer();
  }

  function initOrderMode() {
    if (els.optPickup && els.optDelivery) {
      els.optPickup.addEventListener('click', () => setOrderMode('pickup'));
      els.optDelivery.addEventListener('click', () => setOrderMode('delivery'));
    }
    if (els.cartModeSelect) {
      els.cartModeSelect.addEventListener('change', (e) => setOrderMode(e.target.value));
    }
    setOrderMode(orderMode);
  }

  // ----------------------------------------------------------------
  // WhatsApp deep link — asks for name, phone, address, details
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

  function openWhatsAppOrder() {
    if (cart.length === 0) {
      alert('Your cart is empty. Add some items before ordering.');
      return;
    }
    const text = generateWhatsAppText();
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    location.href = url;
    showOrderConfirmation();
  }

  // ----------------------------------------------------------------
  // Order confirmation overlay
  // ----------------------------------------------------------------
  function showOrderConfirmation() {
    if (!els.orderConfirmation) return;
    els.orderConfirmation.setAttribute('aria-hidden', 'false');
    els.orderConfirmation.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    toggleCartDrawer(false);
  }

  function hideOrderConfirmation() {
    if (!els.orderConfirmation) return;
    els.orderConfirmation.setAttribute('aria-hidden', 'true');
    els.orderConfirmation.style.display = 'none';
    document.body.style.overflow = '';
  }

  // ----------------------------------------------------------------
  // Mobile nav drawer
  // ----------------------------------------------------------------
  function toggleMobileDrawer(show) {
    if (!els.mobileDrawer) return;
    const isOpen = els.mobileDrawer.classList.contains('open');
    if (show === undefined) show = !isOpen;
    if (show) {
      els.mobileDrawer.classList.add('open');
      els.mobileDrawer.setAttribute('aria-hidden', 'false');
      if (els.hamburger) els.hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      const focusable = els.mobileDrawer.querySelector('a, button');
      if (focusable) focusable.focus();
    } else {
      els.mobileDrawer.classList.remove('open');
      els.mobileDrawer.setAttribute('aria-hidden', 'true');
      if (els.hamburger) els.hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }

  function setupMobileDrawer() {
    if (!els.hamburger || !els.mobileDrawer) return;
    els.hamburger.addEventListener('click', () => toggleMobileDrawer());
    els.drawerClose.addEventListener('click', () => toggleMobileDrawer(false));
    document.querySelectorAll('.drawer-links a').forEach(link => {
      link.addEventListener('click', () => toggleMobileDrawer(false));
    });
    els.mobileDrawer.addEventListener('click', (e) => {
      if (e.target === els.mobileDrawer) toggleMobileDrawer(false);
    });
  }

  // ----------------------------------------------------------------
  // Actionbar visibility — hide on first screen (hero), show after scroll
  // ----------------------------------------------------------------
  function updateActionbarVisibility() {
    if (!els.actionbar || !els.hero) return;
    const heroBottom = els.hero.offsetTop + els.hero.offsetHeight;
    if (window.scrollY > heroBottom - 40) {
      els.actionbar.style.display = 'flex';
      document.body.classList.add('scrolled-past-hero');
    } else {
      els.actionbar.style.display = 'none';
      document.body.classList.remove('scrolled-past-hero');
    }
  }

  // ----------------------------------------------------------------
  // Toast Notification
  // ----------------------------------------------------------------
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // ----------------------------------------------------------------
  // Cart event delegation
  // ----------------------------------------------------------------
  function initCartDelegation() {
    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('.btn-add');
      if (addBtn) {
        const card = addBtn.closest('.product-card');
        if (card) {
          const id = card.dataset.productId;
          const product = MENU.find(p => p.id === id);
          if (product) addToCart(product);
        }
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      if (action === 'open-cart') {
        toggleCartDrawer(true);
        if (els.mobileDrawer && els.mobileDrawer.classList.contains('open')) {
          toggleMobileDrawer(false);
        }
      } else if (action === 'close-cart') {
        toggleCartDrawer(false);
      } else if (action === 'whatsapp-order') {
        openWhatsAppOrder();
      } else if (action === 'hide-confirmation') {
        hideOrderConfirmation();
      } else if (action === 'shop-more') {
        hideOrderConfirmation();
        const el = document.getElementById('shop');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'update-qty') {
        const cartKey = actionBtn.dataset.cartkey;
        const delta = parseInt(actionBtn.dataset.delta, 10);
        updateQty(cartKey, delta);
      } else if (action === 'remove-item') {
        const cartKey = actionBtn.dataset.cartkey;
        removeFromCart(cartKey);
      }
    });
  }

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  function init() {
    updateCartBadge();
    renderShop();
    initOrderMode();
    setupMobileDrawer();
    initCartDelegation();
    updateActionbarVisibility();
    window.addEventListener('scroll', updateActionbarVisibility);

    // Animate sections on load
    document.querySelectorAll('section').forEach((section, i) => {
      section.classList.add('section-entering');
    });

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
