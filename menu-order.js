/* ================================================================
   Menu + Order Page — menu-order.js
   Loads config.json + menu.json, renders products + cart
   ================================================================ */

(function () {
  'use strict';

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
  }

  // ----------------------------------------------------------------
  // Config & Menu (loaded from JSON files)
  // ----------------------------------------------------------------
  let CONFIG = null;
  let MENU_DATA = null;
  let deliveryCharge = 50;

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
    const configuredDeliveryCharge = Number(MENU_DATA.deliveryCharge);
    deliveryCharge = Number.isFinite(configuredDeliveryCharge) && configuredDeliveryCharge >= 0
      ? configuredDeliveryCharge
      : 50;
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

    const categoryDefinitions = MENU_DATA.categories || [];
    const categoryById = new Map(categoryDefinitions.map(category => [category.id, category]));
    const sections = new Map();
    MENU_DATA.products.forEach(product => {
      const category = categoryById.get(product.category) || {
        id: product.category,
        section: product.category,
        label: product.category.replace(/[-_]/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
        filter: product.category
      };
      const sectionId = category.section || category.id;
      if (!sections.has(sectionId)) {
        sections.set(sectionId, {
          label: category.label,
          filter: category.filter || sectionId,
          products: []
        });
      }
      sections.get(sectionId).products.push(product);
    });

    const renderSection = (section, items) => `
      <details class="product-section-group" data-section-category="${esc(section.filter)}" open>
        <summary class="section-title"><span>${esc(section.label)}</span><span class="section-count">${items.length}</span><span class="section-heading-arrow" aria-hidden="true"></span></summary>
        <div class="product-grid-inner">
          ${items.map(p => {
            const unitPrice = p.pricePerPiece || 0;
            const bestsellerBadge = p.bestseller
              ? `<span class="product-card-badge">Bestseller</span>`
              : '';
            return `
              <article class="product-card" data-product-id="${p.id}">
                <div class="product-card-photo">
                  <img src="${esc(p.image)}" alt="${esc(p.name)}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
                  ${bestsellerBadge}
                </div>
                <div class="product-card-body">
                  <div class="product-card-name">${esc(p.name)}</div>
                  <div class="product-card-description">${esc(p.description)}</div>
                  <div class="product-card-price">${fmtMoney(unitPrice)} <span>/ piece</span></div>
                  <div class="product-card-actions" data-product-actions="${p.id}"></div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </details>
    `;

    grid.innerHTML = Array.from(sections.values())
      .map(section => renderSection(section, section.products))
      .join('');
    const filters = document.getElementById('menu-filters');
    if (filters) {
      const sectionFilters = Array.from(sections.values()).filter((section, index, list) =>
        list.findIndex(item => item.filter === section.filter) === index
      );
      filters.innerHTML = `
        <button type="button" class="filter-chip active" data-category="all">All bakes</button>
        ${sectionFilters.map(section => `
          <button type="button" class="filter-chip" data-category="${esc(section.filter)}">${esc(section.label)}</button>
        `).join('')}
      `;
    }
    updateMinimumNote();
    updateProductActions();
  }

  // ----------------------------------------------------------------
  // Cart
  // ----------------------------------------------------------------
  let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
  let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';

  const CART_KEY = 'bakery_cart';
  const MODE_KEY = 'bakery_order_mode';
  let lockedScrollY = 0;

  const els = {
    cartBadge: document.getElementById('cart-badge'),
    drawerItemCount: document.getElementById('drawer-item-count'),
    cartItems: document.getElementById('cart-items'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartModeSelect: document.getElementById('cart-mode'),
    checkoutForm: document.getElementById('checkout-details'),
    orderName: document.getElementById('order-name'),
    orderPhone: document.getElementById('order-phone'),
    orderPhoneHint: document.getElementById('order-phone-hint'),
    orderAddress: document.getElementById('order-address'),
    orderAddressField: document.querySelector('.delivery-address-field'),
    deliveryRadiusNote: document.getElementById('delivery-radius-note'),
    orderDate: document.getElementById('order-date'),
    orderTime: document.getElementById('order-time'),
    orderNotes: document.getElementById('order-notes'),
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
    updateProductActions();
    renderCart();
    updateStickyBar();
    updateMinimumNote();
  }

  function updateProductActions() {
    document.querySelectorAll('[data-product-actions]').forEach(actions => {
      const productId = actions.dataset.productActions;
      const item = cart.find(cartItem => cartItem.id === productId);
      if (!item) {
        actions.innerHTML = `
          <button class="btn-add" type="button" data-product-id="${esc(productId)}">
            Add
          </button>
        `;
        return;
      }

      actions.innerHTML = `
        <div class="qty-control" aria-label="${esc(item.name)} quantity">
          <button class="qty-step qty-minus" type="button" data-action="update-product-qty" data-cartkey="${esc(productId)}" data-delta="-1" aria-label="Remove one ${esc(item.name)}">−</button>
          <span class="qty-value" aria-live="polite">${item.qty}</span>
          <button class="qty-step qty-plus" type="button" data-action="update-product-qty" data-cartkey="${esc(productId)}" data-delta="1" aria-label="Add one ${esc(item.name)}">+</button>
        </div>
      `;
    });
  }

  function updateBadge() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
    if (els.drawerItemCount) els.drawerItemCount.textContent = totalQty + (totalQty === 1 ? ' item' : ' items');
    if (els.stickyBarCount) els.stickyBarCount.textContent = totalQty;
    if (els.stickyBarCountPlural) els.stickyBarCountPlural.textContent = totalQty !== 1 ? 's' : '';
  }

  function addToCart(product, selectedQty) {
    let unitPrice = product.pricePerPiece || 0;
    const quantity = Math.max(1, parseInt(selectedQty, 10) || 1);
    const lineTotal = unitPrice * quantity;

    const cartKey = product.id;
    const existing = cart.find(i => i.id === cartKey);

    if (existing) {
      existing.qty += quantity;
      existing.lineTotal = existing.qty * unitPrice;
    } else {
      cart.push({
        id: product.id, name: product.name, category: product.category,
        price: unitPrice, boxSize: 'piece', qty: quantity, lineTotal,
      });
    }
    saveCart();
    return true;
  }

  function removeFromCart(cartKey) {
    cart = cart.filter(i => i.id !== cartKey);
    saveCart();
  }

  function updateQty(cartKey, delta) {
    const item = cart.find(i => i.id === cartKey);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    item.lineTotal = item.qty * item.price;
    saveCart();
  }

  function getCategoryCounts() {
    const definitions = new Map((MENU_DATA.categories || []).map(category => [category.id, category]));
    return cart.reduce((counts, item) => {
      const category = definitions.get(item.category);
      if (!category || !category.minimumQuantity) return counts;
      const group = category.minimumGroup || category.id;
      const existing = counts[group] || {
        quantity: 0,
        minimum: Number(category.minimumQuantity),
        label: category.minimumLabel || category.label.toLowerCase()
      };
      existing.quantity += item.qty;
      existing.minimum = Math.max(existing.minimum, Number(category.minimumQuantity));
      counts[group] = existing;
      return counts;
    }, {});
  }

  function getMinimumOrderMessages() {
    const counts = getCategoryCounts();
    return Object.values(counts)
      .filter(({ quantity, minimum }) => quantity > 0 && quantity < minimum)
      .map(({ quantity, minimum, label }) => {
        const remaining = minimum - quantity;
        const itemLabel = remaining === 1 ? label.replace(/s$/, '') : label;
        return `You need ${remaining} more ${itemLabel} to meet the ${minimum}-piece minimum. Mix and match flavours to complete your fresh batch.`;
      });
  }

  function validatePhoneNumber() {
    const phone = els.orderPhone;
    const hint = els.orderPhoneHint;
    if (!phone || !hint) return true;

    const value = phone.value.trim();
    const digits = value.replace(/\D/g, '');
    const isValid = /^(?:[6-9]\d{9}|91[6-9]\d{9}|0[6-9]\d{9})$/.test(digits);

    if (!value) {
      phone.setCustomValidity('');
      phone.setAttribute('aria-invalid', 'false');
      hint.textContent = 'Enter a 10-digit Indian mobile number.';
      hint.classList.remove('is-error', 'is-valid');
      return false;
    }

    if (!isValid) {
      const message = 'Enter a valid 10-digit Indian mobile number.';
      phone.setCustomValidity(message);
      phone.setAttribute('aria-invalid', 'true');
      hint.textContent = message;
      hint.classList.add('is-error');
      hint.classList.remove('is-valid');
      return false;
    }

    phone.setCustomValidity('');
    phone.setAttribute('aria-invalid', 'false');
    hint.textContent = 'Mobile number looks good.';
    hint.classList.remove('is-error');
    hint.classList.add('is-valid');
    return true;
  }

  function updateMinimumNote() {
    const minimumWarning = document.getElementById('cart-minimum-warning');
    const minimumNote = document.getElementById('cart-minimum-note');
    if (!minimumWarning || !minimumNote) return;
    const messages = getMinimumOrderMessages();
    minimumWarning.hidden = messages.length === 0;
    minimumNote.classList.toggle('is-warning', messages.length > 0);
    minimumWarning.textContent = messages.join('\n');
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
      document.querySelector('.cart-delivery-line')?.remove();
      document.querySelector('.cart-total-line')?.remove();
      return;
    }

    els.cartItems.innerHTML = cart.map(item => {
      const cartKey = item.id;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${esc(item.name)}</div>
            <div class="cart-item-variant">${fmtMoney(item.price)} each</div>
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
        line.innerHTML = '<span>Delivery charge (up to 5 km)</span><span>₹' + deliveryCharge + '</span>';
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
    if (els.orderAddressField) els.orderAddressField.hidden = mode !== 'delivery';
    if (els.orderAddress) els.orderAddress.required = mode === 'delivery';
    if (els.deliveryRadiusNote) els.deliveryRadiusNote.hidden = mode !== 'delivery';
    renderCart();
    updateStickyBar();
  }

  function checkoutWhatsApp() {
    if (cart.length === 0) {
      alert('Your cart is empty. Add some items before ordering.');
      return;
    }
    const minimumMessages = getMinimumOrderMessages();
    if (minimumMessages.length) {
      updateMinimumNote();
      showToast(minimumMessages.join(' '));
      const minimumNote = document.getElementById('cart-minimum-note');
      if (minimumNote) minimumNote.focus();
      return;
    }
    validatePhoneNumber();
    if (els.checkoutForm && !els.checkoutForm.reportValidity()) return;

    const name = els.orderName ? els.orderName.value.trim() : '';
    const phone = els.orderPhone ? els.orderPhone.value.trim() : '';
    const address = els.orderAddress ? els.orderAddress.value.trim() : '';
    const preferredDate = els.orderDate ? els.orderDate.value : '';
    const preferredTime = els.orderTime ? els.orderTime.options[els.orderTime.selectedIndex].text : '';
    const dateLabel = preferredDate
      ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(`${preferredDate}T00:00:00`))
      : '';
    const notes = els.orderNotes ? els.orderNotes.value.trim() : '';
    const items = cart
      .map(i => `• ${i.name} × ${i.qty} ${i.qty === 1 ? 'piece' : 'pieces'} — ${fmtMoney(i.lineTotal)}`)
      .join('\n');
    const subtotal = cartSubtotalVal();
    const delivery = orderMode === 'delivery' && cart.length > 0 ? deliveryCharge : 0;
    const total = subtotal + delivery;
    const modeLabel = orderMode === 'delivery'
      ? 'Delivery (₹' + deliveryCharge + ' up to 5 km)'
      : 'Self Pickup';

    const orderSection = [
      '*ORDER DETAILS*',
      `Fulfilment: ${modeLabel}`,
      items
    ];
    const totalSection = [
      '*BILL SUMMARY*',
      `Subtotal: ${fmtMoney(subtotal)}`,
      delivery > 0 ? `Delivery: ${fmtMoney(delivery)}` : '',
      `*Total: ${fmtMoney(total)}*`,
      orderMode === 'delivery'
        ? '_For addresses beyond 5 km, we’ll confirm delivery availability and any additional fee._'
        : ''
    ].filter(Boolean);
    const customerSection = [
      '*CUSTOMER DETAILS*',
      `Name: ${name}`,
      `Phone: ${phone}`,
      orderMode === 'delivery' ? `Address: ${address}` : '',
      `Preferred date: ${dateLabel}`,
      `Preferred time: ${preferredTime}`,
      `Notes: ${notes || 'None'}`
    ].filter(Boolean);
    const message = [
      `*NEW ORDER — ${CONFIG.site.name || 'Franbella Bakehouse'}*`,
      orderSection.join('\n'),
      totalSection.join('\n'),
      customerSection.join('\n'),
      '_Please confirm availability for my preferred date and time._'
    ].join('\n\n');

    const whatsappNumber = CONFIG.contact && CONFIG.contact.whatsapp
      ? CONFIG.contact.whatsapp
      : MENU_DATA.whatsappNumber || '918826105137';
    const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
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
      lockPageScroll();
    } else {
      els.cartDrawer.classList.remove('open');
      els.cartDrawer.setAttribute('aria-hidden', 'true');
      unlockPageScroll();
    }
  }

  function lockPageScroll() {
    if (document.body.classList.contains('scroll-locked')) return;
    lockedScrollY = window.scrollY;
    document.body.style.top = `-${lockedScrollY}px`;
    document.documentElement.classList.add('scroll-locked');
    document.body.classList.add('scroll-locked');
  }

  function unlockPageScroll() {
    if (!document.body.classList.contains('scroll-locked')) return;
    document.body.classList.remove('scroll-locked');
    document.documentElement.classList.remove('scroll-locked');
    document.body.style.top = '';
    window.scrollTo(0, lockedScrollY);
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
    if (els.orderPhone) {
      els.orderPhone.addEventListener('input', validatePhoneNumber);
      els.orderPhone.addEventListener('blur', validatePhoneNumber);
    }

    if (els.orderDate) {
      const earliestOrderDate = new Date();
      earliestOrderDate.setDate(earliestOrderDate.getDate() + 1);
      const year = earliestOrderDate.getFullYear();
      const month = String(earliestOrderDate.getMonth() + 1).padStart(2, '0');
      const day = String(earliestOrderDate.getDate()).padStart(2, '0');
      els.orderDate.min = `${year}-${month}-${day}`;
    }

    setOrderMode(orderMode);
    cart = cart.filter(item => MENU_DATA.products.some(product => product.id === item.id)).map(item => {
      const product = MENU_DATA.products.find(p => p.id === item.id);
      if (!product) return item;
      const quantity = Math.max(1, parseInt(item.qty, 10) || 1);
      const price = product.pricePerPiece || item.price || 0;
      return {
        ...item,
        price,
        boxSize: 'piece',
        qty: quantity,
        lineTotal: quantity * price
      };
    });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadge();
    renderCart();
    updateStickyBar();
    updateMinimumNote();

    const searchTool = document.querySelector('.search-tool');
    const filterTool = document.querySelector('.filter-tool');
    const searchPanel = document.getElementById('menu-search');
    const filterPanel = document.getElementById('menu-filters');
    const searchInput = document.getElementById('menu-search-input');
    let activeCategory = 'all';

    function applyMenuView() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      document.querySelectorAll('.product-section-group').forEach(section => {
        const sectionMatches = activeCategory === 'all' || section.dataset.sectionCategory === activeCategory;
        section.hidden = !sectionMatches;
      });
      document.querySelectorAll('.product-card').forEach(card => {
        const text = card.textContent.toLowerCase();
        card.hidden = Boolean(query) && !text.includes(query);
      });
    }

    if (searchTool && searchPanel) {
      searchTool.addEventListener('click', () => {
        const open = searchTool.getAttribute('aria-expanded') === 'true';
        searchTool.setAttribute('aria-expanded', String(!open));
        searchPanel.hidden = open;
        if (!open && searchInput) searchInput.focus();
      });
    }
    if (filterTool && filterPanel) {
      filterTool.addEventListener('click', () => {
        const open = filterTool.getAttribute('aria-expanded') === 'true';
        filterTool.setAttribute('aria-expanded', String(!open));
        filterPanel.hidden = open;
      });
    }
    if (searchInput) searchInput.addEventListener('input', applyMenuView);
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        activeCategory = chip.dataset.category;
        document.querySelectorAll('.filter-chip').forEach(item => item.classList.toggle('active', item === chip));
        applyMenuView();
      });
    });

    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-product-id]');
      if (addBtn && addBtn.classList.contains('btn-add')) {
        const id = addBtn.dataset.productId;
        const product = MENU_DATA.products.find(p => p.id === id);
        if (product) {
          if (addToCart(product, 1)) {
            showToast(product.name + ' added to cart');
          }
        }
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      if (action === 'update-qty') {
        const cartKey = actionBtn.dataset.cartkey;
        const delta = parseInt(actionBtn.dataset.delta, 10);
        updateQty(cartKey, delta);
      } else if (action === 'update-product-qty') {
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
