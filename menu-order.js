/* ================================================================
   Menu + Order Page — menu-order.js
   Loads config.json + menu.json, renders products + cart
   ================================================================ */

(function () {
  'use strict';

  // ----------------------------------------------------------------
  // Config & Menu (loaded from JSON files)
  // ----------------------------------------------------------------
  let CONFIG = null;
  let MENU_DATA = null;

  async function loadData() {
    try {
      const [cfgRes, menuRes] = await Promise.all([
        fetch('config.json'),
        fetch('menu.json')
      ]);
      CONFIG = await cfgRes.json();
      MENU_DATA = await menuRes.json();
    } catch (e) {
      console.error('Failed to load config/menu JSON', e);
      CONFIG = {};
      MENU_DATA = { products: [], deliveryCharge: 50, whatsappNumber: '918826105137' };
    }
    applyFestival();
    renderPage();
    initCart();
  }

  // ----------------------------------------------------------------
  // Festival (from config)
  // ----------------------------------------------------------------
  function applyFestival() {
    if (!CONFIG || !CONFIG.festival) return;
    const flag = CONFIG.festival.enabled || 'normal';
    document.querySelectorAll('.festival').forEach(section => {
      section.style.display = 'none';
    });
    if (flag !== 'normal') {
      const fest = document.getElementById('festival-' + flag);
      if (fest) fest.style.display = 'block';
    }
    document.body.classList.add('festive-' + flag);
  }

  // ----------------------------------------------------------------
  // Helpers
  // ----------------------------------------------------------------
  function esc(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function fmtMoney(n) {
    return '₹' + n.toLocaleString('en-IN');
  }

  // ----------------------------------------------------------------
  // Render page from config + menu JSON
  // ----------------------------------------------------------------
  function renderPage() {
    if (!CONFIG || !MENU_DATA) return;

    const contact = CONFIG.contact || {};
    const nav = CONFIG.navigation || {};
    const footer = CONFIG.footer || {};
    const buttons = CONFIG.buttons || {};
    const site = CONFIG.site || {};

    // Document title
    const titleEl = document.querySelector('title');
    if (titleEl && site.title) titleEl.textContent = site.title;

    // Header nav
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      const label = link.textContent.trim().toLowerCase();
      if (label === 'home' && nav.home) link.href = nav.home;
      if (label === 'menu' && nav.menu) link.href = nav.menu;
      if (label === 'visit' && nav.visit) link.href = nav.visit;
    });

    // Page header
    const pageKicker = document.querySelector('.page-kicker');
    const pageTitle = document.querySelector('.page-title');
    const pageSub = document.querySelector('.page-sub');

    if (pageKicker) pageKicker.textContent = esc(CONFIG.buttons.orderOnline || 'Order Online');
    if (pageTitle) pageTitle.textContent = 'Menu & Order';
    if (pageSub) pageSub.textContent = 'Baked fresh to order, 100% eggless. Choose pickup or delivery across Noida & Delhi.';

    // Render products
    renderProducts();

    // Footer
    const footerBrandImg = document.querySelector('.footer-brand img');
    if (footerBrandImg && site.footerLogo) footerBrandImg.src = site.footerLogo;
    const footerDesc = document.querySelector('.footer-desc');
    if (footerDesc && footer.brandDesc) footerDesc.textContent = esc(footer.brandDesc);

    const footerLinks = document.querySelectorAll('.footer-links a');
    footerLinks.forEach(link => {
      const label = link.textContent.trim().toLowerCase();
      if (label === 'home' && nav.home) link.href = nav.home;
      if (label === 'menu' && nav.menu) link.href = nav.menu;
      if (label === 'visit' && nav.visit) link.href = nav.visit;
      if (label === 'contact' && nav.contact) link.href = nav.contact;
    });

    const footerContactLinks = document.querySelectorAll('.footer-contact a');
    footerContactLinks.forEach(link => {
      const label = link.textContent.trim().toLowerCase();
      if (label.includes('hello') && contact.email) {
        link.href = `mailto:${contact.email}`;
        link.textContent = esc(contact.email);
      }
      if (label.includes('whatsapp') && contact.whatsapp) {
        link.href = `https://wa.me/${contact.whatsapp}`;
        link.textContent = `WhatsApp: ${contact.whatsapp}`;
      }
      if (label.includes('map') && contact.mapLink) {
        link.href = contact.mapLink;
        link.textContent = 'See on map';
      }
    });
  }

  // ----------------------------------------------------------------
  // Render product grid — Cookies & Brownies sections
  // ----------------------------------------------------------------
  function renderProducts() {
    if (!MENU_DATA || !MENU_DATA.products) return;
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const cookies = MENU_DATA.products.filter(p => p.category === 'cookies');
    const brownies = MENU_DATA.products.filter(p => p.category === 'brownies-classics' || p.category === 'brownies-specials');
    const photos = MENU_DATA.productPhotos || [];

    const renderSection = (title, items) => `
      <section class="product-section-group">
        <h3 class="section-title">${esc(title)}</h3>
        <div class="product-grid-inner">
          ${items.map((p, i) => {
            const photo = photos[i % photos.length];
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
                <img src="${photo}" alt="${esc(p.name)}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
                ${bestsellerBadge}
                <div class="product-card-body">
                  <div class="product-card-name">${esc(p.name)}</div>
                  <div class="product-card-description">${esc(p.description)}</div>
                  <div class="product-card-price">${fmtMoney(unitPrice)} / box</div>
                  <div class="product-card-actions">
                    ${boxSelect}
                    <label class="qty-label" for="qty-${p.id}">Qty</label>
                    <input type="number" class="qty-input" id="qty-${p.id}" value="1" min="1" aria-label="Quantity for ${esc(p.name)}">
                    <button class="btn-add" data-product-id="${p.id}">Add to Cart</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;

    grid.innerHTML = `
      ${cookies.length ? renderSection('Cookies', cookies) : ''}
      ${brownies.length ? renderSection('Brownies', brownies) : ''}
    `;
  }

  // ----------------------------------------------------------------
  // Cart
  // ----------------------------------------------------------------
  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
  let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';

  const deliveryCharge = (CONFIG && CONFIG.deliveryCharge) || 50;
  const whatsappNumber = (CONFIG && CONFIG.whatsappNumber) || '918826105137';

  const CART_KEY = 'bakery_cart';
  const MODE_KEY = 'bakery_order_mode';

  const els = {
    cartBadge: document.getElementById('cart-badge'),
    cartItems: document.getElementById('cart-items'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartModeSelect: document.getElementById('cart-mode'),
    stickyBarCount: document.getElementById('cart-bar-count'),
    stickyBarCountPlural: document.getElementById('cart-bar-count-plural'),
    stickyBarTotal: document.getElementById('cart-bar-total'),
    cartDrawer: document.getElementById('cart-drawer'),
    orderConfirmation: document.getElementById('order-confirmation'),
    cartTrigger: document.querySelector('.cart-trigger'),
    cartBackdrop: document.querySelector('.drawer-backdrop'),
    drawerClose: document.querySelector('.drawer-close'),
    whatsappBtn: document.querySelector('.cart-whatsapp-btn'),
    stickyCheckout: document.getElementById('cart-checkout-btn'),
  };

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadge();
    renderCart();
    updateStickyBar();
  }

  function updateBadge() {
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

  function cartSubtotalVal() {
    return cart.reduce((sum, item) => sum + item.lineTotal, 0);
  }

  function cartTotalVal() {
    const subtotal = cartSubtotalVal();
    if (orderMode === 'delivery' && cart.length > 0) {
      return subtotal + deliveryCharge;
    }
    return subtotal;
  }

  function renderCart() {
    if (!els.cartItems) return;
    if (cart.length === 0) {
      els.cartItems.innerHTML = '<div class="cart-empty"><p>Your cart is empty</p></div>';
      if (els.cartSubtotal) els.cartSubtotal.textContent = fmtMoney(0);
      return;
    }

    els.cartItems.innerHTML = cart.map(item => {
      const cartKey = item.id + '|' + item.boxSize;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${esc(item.name)}</div>
            <div class="cart-item-variant">Box of ${item.boxSize} · ${fmtMoney(item.price)} each</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="update-qty" data-cartkey="${esc(cartKey)}" data-delta="-1">&#8722;</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="update-qty" data-cartkey="${esc(cartKey)}" data-delta="1">&#43;</button>
          </div>
          <div class="cart-item-line">${fmtMoney(item.lineTotal)}</div>
          <button class="cart-item-remove" data-action="remove-item" data-cartkey="${esc(cartKey)}">Remove</button>
        </div>
      `;
    }).join('');

    const subtotal = cartSubtotalVal();
    const delivery = orderMode === 'delivery' && cart.length > 0 ? deliveryCharge : 0;
    const total = subtotal + delivery;

    if (els.cartSubtotal) els.cartSubtotal.textContent = fmtMoney(subtotal);

    const deliveryLine = document.querySelector('.cart-delivery-line');
    if (delivery > 0) {
      if (!deliveryLine) {
        const line = document.createElement('div');
        line.className = 'cart-delivery-line';
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.fontSize = '0.9rem';
        line.style.color = 'var(--color-dark-gray)';
        line.innerHTML = '<span>Delivery charge</span><span>₹' + deliveryCharge + '</span>';
        const footer = els.cartDrawer.querySelector('.cart-footer');
        footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
      } else {
        deliveryLine.querySelector('span:last-child').textContent = '₹' + deliveryCharge;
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
      line.innerHTML = '<span>Total</span><span id="cart-total-display">' + fmtMoney(total) + '</span>';
      const footer = els.cartDrawer.querySelector('.cart-footer');
      footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
    } else {
      existingTotal.querySelector('#cart-total-display').textContent = fmtMoney(total);
    }
  }

  function updateStickyBar() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cartTotalVal();
    if (els.stickyBarCount) els.stickyBarCount.textContent = totalQty;
    if (els.stickyBarCountPlural) els.stickyBarCountPlural.textContent = totalQty !== 1 ? 's' : '';
    if (els.stickyBarTotal) els.stickyBarTotal.textContent = fmtMoney(total);
  }

  function setOrderMode(mode) {
    orderMode = mode;
    localStorage.setItem(MODE_KEY, mode);
    if (els.cartModeSelect) els.cartModeSelect.value = mode;
    renderCart();
    updateStickyBar();
  }

  function checkoutWhatsApp() {
    if (cart.length === 0) {
      alert('Your cart is empty. Add some items before ordering.');
      return;
    }
    const items = cart.map(i => `${i.name} x ${i.qty} (Box of ${i.boxSize}) — ${fmtMoney(i.lineTotal)}`).join(' | ');
    const subtotal = cartSubtotalVal();
    const delivery = orderMode === 'delivery' && cart.length > 0 ? deliveryCharge : 0;
    const total = subtotal + delivery;
    const modeLabel = orderMode === 'delivery' ? 'Delivery (₹' + deliveryCharge + ' extra)' : 'Self Pickup';

    const lines = [
      'New Order — ' + (CONFIG.site.name || 'Franbella Bakehouse'),
      'Mode: ' + modeLabel,
      'Items: ' + items,
      'Subtotal: ' + fmtMoney(subtotal),
      delivery > 0 ? 'Delivery charge: ₹' + deliveryCharge : '',
      'Total: ' + fmtMoney(total),
      '',
      'Please share your details:',
      'Name: ____',
      'Phone: ____',
      orderMode === 'delivery' ? 'Address: ____' : '',
      'Delivery Date/Time: ____',
      'Any notes: ____',
    ].filter(Boolean);

    const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(lines.join('\n'));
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
  function initCart() {
    updateBadge();
    renderCart();
    updateStickyBar();

    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-product-id]');
      if (addBtn && addBtn.classList.contains('btn-add')) {
        const id = addBtn.dataset.productId;
        const product = MENU_DATA.products.find(p => p.id === id);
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

    if (els.cartModeSelect) {
      els.cartModeSelect.addEventListener('change', (e) => setOrderMode(e.target.value));
    }

    if (els.whatsappBtn) {
      els.whatsappBtn.addEventListener('click', checkoutWhatsApp);
    }

    if (els.stickyCheckout) {
      els.stickyCheckout.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCartDrawer(true);
      });
    }
  }

  // ----------------------------------------------------------------
  // Start
  // ----------------------------------------------------------------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadData);
  } else {
    loadData();
  }

})();
