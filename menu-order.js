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
      MENU_DATA = window.FRANBELLA_MENU_DATA || { products: [], deliveryCharge: 50, whatsappNumber: '918826105137' };
    }
    const configuredDeliveryCharge = Number(MENU_DATA.deliveryCharge);
    deliveryCharge = Number.isFinite(configuredDeliveryCharge) && configuredDeliveryCharge >= 0
      ? configuredDeliveryCharge
      : 50;
    applyFestival();
    renderPage();
    initCart();
    window.dispatchEvent(new Event('franbella:ready'));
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

  function responsiveImageAttrs(image) {
    const match = image.match(/^(.*\/)(\d+)\.webp$/);
    if (!match) return '';
    const [, directory, product] = match;
    const sources = [256, 320, 600, 960]
      .map(width => `${directory}${product}-${width}.webp ${width}w`)
      .join(', ');
    return `srcset="${esc(sources)}" sizes="(max-width: 768px) 100vw, 600px"`;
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

    if (pageKicker) pageKicker.textContent = esc(buttons.orderOnline || 'Order Online');
    const whatsappBtnLabel = document.querySelector('.cart-whatsapp-btn');
    if (whatsappBtnLabel && buttons.checkoutWhatsapp) whatsappBtnLabel.textContent = buttons.checkoutWhatsapp;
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
            const isUnavailable = p.availability === 'unavailable';
            const availabilityLabel = isUnavailable ? '<span class="product-card-availability">Temporarily unavailable</span>' : '';
            return `
              <article class="product-card" data-product-id="${p.id}">
                <div class="product-card-photo">
                  <img src="${esc(p.image)}" ${responsiveImageAttrs(p.image)} alt="${esc(p.name)}" class="product-card-image" width="300" height="220" loading="lazy" decoding="async">
                  ${bestsellerBadge}
                </div>
                <div class="product-card-body">
                  <div class="product-card-name">${esc(p.name)}</div>
                  <div class="product-card-description">${esc(p.description)}</div>
                  <div class="product-card-price">${fmtMoney(unitPrice)} <span>/ piece</span></div>
                  ${availabilityLabel}
                  <div class="product-card-actions" data-product-actions="${p.id}" data-unavailable="${isUnavailable ? 'true' : 'false'}"></div>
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
        <button type="button" class="filter-chip active" data-category="all">All</button>
        ${sectionFilters.map(section => `
          <button type="button" class="filter-chip" data-category="${esc(section.filter)}">${esc(section.label)}</button>
        `).join('')}
      `;
    }
    updateProductActions();
  }

  // ----------------------------------------------------------------
  // Cart
  // ----------------------------------------------------------------
  function readStored(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  let cart = readStored('bakery_cart', []);
  if (!Array.isArray(cart)) cart = [];
  let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';
  let selectedBoxSize = Number(localStorage.getItem('bakery_box_size')) || 4;

  const productGroup = product => product?.category?.startsWith('brownie') ? 'brownies' : 'cookies';
  const groupLabel = group => group === 'brownies' ? 'brownies' : 'cookies';
  const currentBoxGroup = () => cart[0] ? productGroup(cart[0]) : null;
  let boxes = readStored('bakery_boxes', null);
  if (!Array.isArray(boxes) || !boxes.length) {
    boxes = [{ id: 'box-1', size: selectedBoxSize, group: currentBoxGroup(), items: cart }];
  }
  let activeBoxId = localStorage.getItem('bakery_active_box') || boxes[0].id;
  if (!boxes.some(box => box.id === activeBoxId)) activeBoxId = boxes[0].id;
  const storedActiveSize = Number(boxes.find(box => box.id === activeBoxId)?.size);
  const activeGroup = currentBoxGroup();
  const activeMax = maxBoxSize(activeGroup);
  if (boxCount(cart) > 4) {
    selectedBoxSize = boxCount(cart) > activeMax ? activeMax : (boxCount(cart) > 6 && activeGroup === 'brownies' ? 9 : 6);
  } else if (storedActiveSize === 4 || storedActiveSize === 6 || storedActiveSize === 9) {
    selectedBoxSize = storedActiveSize;
  } else if (selectedBoxSize !== 6) {
    selectedBoxSize = 4;
  }

  const CART_KEY = 'bakery_cart';
  const MODE_KEY = 'bakery_order_mode';
  let lockedScrollY = 0;

  function maxBoxSize(group) {
    return group === 'brownies' ? 9 : 6;
  }

  function nextBoxSize(current, group) {
    const sizes = group === 'brownies' ? [4, 6, 9] : [4, 6];
    const index = sizes.indexOf(current);
    return index >= 0 && index < sizes.length - 1 ? sizes[index + 1] : current;
  }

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
    cartTitle: document.getElementById('cart-title'),
    cartTrigger: document.querySelector('.cart-trigger'),
    cartBackdrop: document.querySelector('.drawer-backdrop'),
    drawerClose: document.querySelector('.drawer-close'),
    whatsappBtn: document.querySelector('.cart-whatsapp-btn'),
    stickyCheckout: document.getElementById('cart-checkout-btn'),
    boxSizeOptions: document.querySelectorAll('.box-size-option'),
    boxProgressFill: document.getElementById('box-progress-fill'),
    boxProgressLabel: document.getElementById('box-progress-label'),
    boxTray: document.getElementById('box-tray'),
  };

  function activeBox() {
    return boxes.find(box => box.id === activeBoxId) || boxes[0];
  }

  function boxCount(items) {
    return (items || []).reduce((sum, item) => sum + Number(item.qty || 0), 0);
  }

  function adjustBoxSizeToContents() {
    const selected = boxCount(cart);
    const group = currentBoxGroup();
    const nextSize = selected > maxBoxSize(group) ? maxBoxSize(group) : (selected > 4 ? nextBoxSize(selectedBoxSize, group) : 4);
    if (selectedBoxSize !== nextSize) {
      selectedBoxSize = nextSize;
      const box = activeBox();
      if (box) box.size = nextSize;
      localStorage.setItem('bakery_box_size', String(nextSize));
    }
  }

  function saveCustomerDetails() {
    const details = {
      name: els.orderName?.value || '',
      phone: els.orderPhone?.value || '',
      address: els.orderAddress?.value || '',
      date: els.orderDate?.value || '',
      time: els.orderTime?.value || '',
      notes: els.orderNotes?.value || ''
    };
    localStorage.setItem('bakery_customer_details', JSON.stringify(details));
  }

  function restoreCustomerDetails() {
    const details = readStored('bakery_customer_details', {});
    if (!details || typeof details !== 'object') return;
    if (els.orderName) els.orderName.value = details.name || '';
    if (els.orderPhone) els.orderPhone.value = details.phone || '';
    if (els.orderAddress) els.orderAddress.value = details.address || '';
    if (els.orderDate) els.orderDate.value = details.date || '';
    if (els.orderTime) els.orderTime.value = details.time || '';
    if (els.orderNotes) els.orderNotes.value = details.notes || '';
  }

  function persistBoxes() {
    const box = activeBox();
    if (box) {
      box.items = cart;
      box.size = selectedBoxSize;
      box.group = currentBoxGroup();
    }
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem('bakery_boxes', JSON.stringify(boxes));
    localStorage.setItem('bakery_active_box', activeBoxId);
    localStorage.setItem('bakery_box_size', String(selectedBoxSize));
  }

  function renderBoxTray() {
    if (!els.boxTray || !MENU_DATA?.products) return;
    els.boxTray.innerHTML = boxes.map((box, index) => {
      const items = box.items || [];
      const thumbs = items.flatMap(item => Array.from({ length: Number(item.qty || 0) }, () => item)).map(item => {
        const product = MENU_DATA.products.find(candidate => candidate.id === item.id);
        const shape = product?.category?.startsWith('brownie') ? 'box-tray-thumb--brownie' : 'box-tray-thumb--cookie';
        return product ? `<img class="box-tray-thumb ${shape}" src="${esc(product.image)}" alt="" loading="lazy">` : '';
      }).join('');
      const label = box.group === 'brownies' ? 'Brownies' : box.group === 'cookies' ? 'Cookies' : 'Choose bakes';
      return `<div class="box-tray-entry">
        <button type="button" class="box-tray-card${box.id === activeBoxId ? ' is-active' : ''}" data-action="select-box" data-box-id="${esc(box.id)}">
          <span class="box-tray-thumbs">${thumbs || '<span class="box-tray-empty">+</span>'}</span>
          <span class="box-tray-copy"><strong>Box ${index + 1}</strong><small>${label} · ${boxCount(items)}/${box.size}</small></span>
        </button>
        ${boxes.length > 1 ? `<button type="button" class="box-tray-remove" data-action="remove-box" data-box-id="${esc(box.id)}" aria-label="Remove box ${index + 1}">×</button>` : ''}
      </div>`;
    }).join('') + '<button type="button" class="box-tray-add" data-action="add-box">+ Add another box</button>';
  }

  function saveCart() {
    persistBoxes();
    updateBadge();
    updateProductActions();
    renderCart();
    updateStickyBar();
    updateBoxProgress();
    renderBoxTray();
  }

  function updateProductActions() {
    document.querySelectorAll('[data-product-actions]').forEach(actions => {
      const productId = actions.dataset.productActions;
      const item = cart.find(cartItem => cartItem.id === productId);
      if (!item) {
        if (actions.dataset.unavailable === 'true') {
          actions.innerHTML = '<button class="btn-add" type="button" disabled>Unavailable</button>';
          return;
        }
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
    const totalQty = boxes.reduce((sum, box) => sum + boxCount(box.items), 0);
    if (els.cartBadge) els.cartBadge.textContent = totalQty;
    if (els.drawerItemCount) els.drawerItemCount.textContent = totalQty + (totalQty === 1 ? ' item' : ' items');
    if (els.stickyBarCount) els.stickyBarCount.textContent = totalQty;
    if (els.stickyBarCountPlural) els.stickyBarCountPlural.textContent = totalQty !== 1 ? 's' : '';
  }

  function addToCart(product, selectedQty) {
    if (product.availability === 'unavailable') {
      showToast(`${product.name} is temporarily unavailable.`);
      return false;
    }
    let unitPrice = product.pricePerPiece || 0;
    const quantity = Math.max(1, parseInt(selectedQty, 10) || 1);
    const group = productGroup(product);
    if (currentBoxGroup() && currentBoxGroup() !== group) {
      showToast('Cookies and brownies need separate boxes. Finish this box before choosing the other kind.');
      return false;
    }
    const selected = cart.reduce((sum, item) => sum + item.qty, 0);
    const max = maxBoxSize(group);
    if (selected + quantity > max) {
      showToast(`Your Box of ${max} is full. Start another box to add more.`);
      return false;
    }
    if (selected + quantity > selectedBoxSize) {
      selectedBoxSize = nextBoxSize(selectedBoxSize, group);
      const box = activeBox();
      if (box) box.size = selectedBoxSize;
    }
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

  function updateBoxProgress() {
    const selected = cart.reduce((sum, item) => sum + item.qty, 0);
    const group = currentBoxGroup();
    const percent = Math.min(100, (selected / selectedBoxSize) * 100);
    if (els.cartTitle) els.cartTitle.textContent = group ? `Make Your ${group === 'brownies' ? 'Brownie' : 'Cookie'} Box` : 'Make Your Box';
    if (els.boxProgressFill) els.boxProgressFill.style.width = `${percent}%`;
    if (els.boxProgressLabel) {
      const groupName = group ? groupLabel(group) : 'bakes';
      els.boxProgressLabel.textContent = selected === selectedBoxSize
        ? 'Your box is complete!'
        : `${selected} of ${selectedBoxSize} ${groupName} added. Add ${Math.max(0, selectedBoxSize - selected)} more.`;
    }
    els.boxSizeOptions?.forEach(option => {
      option.classList.toggle('is-selected', Number(option.dataset.boxSize) === selectedBoxSize);
      option.setAttribute('aria-pressed', Number(option.dataset.boxSize) === selectedBoxSize ? 'true' : 'false');
    });
  }

  function removeFromCart(cartKey) {
    cart = cart.filter(i => i.id !== cartKey);
    adjustBoxSizeToContents();
    saveCart();
  }

  function updateQty(cartKey, delta) {
    const item = cart.find(i => i.id === cartKey);
    if (!item) return;
    const group = currentBoxGroup();
    const max = maxBoxSize(group);
    if (delta > 0) {
      if (cart.reduce((sum, entry) => sum + entry.qty, 0) + 1 > max) {
        showToast(`Your Box of ${max} is full. Start another box to add more.`);
        return;
      }
      if (cart.reduce((sum, entry) => sum + entry.qty, 0) + 1 > selectedBoxSize) {
        selectedBoxSize = nextBoxSize(selectedBoxSize, group);
        const box = activeBox();
        if (box) box.size = selectedBoxSize;
      }
    }
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    item.lineTotal = item.qty * item.price;
    adjustBoxSizeToContents();
    saveCart();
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

  function boxItems(box) {
    return box && box.id === activeBoxId ? cart : (box ? box.items || [] : []);
  }

  function boxSubtotal(box) {
    return boxItems(box).reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
  }

  function cartSubtotalVal() {
    return boxes.reduce((sum, box) => sum + boxSubtotal(box), 0);
  }

  function setCartSubtotalDisplay(amount) {
    if (els.cartSubtotal) els.cartSubtotal.textContent = fmtMoney(amount);
    const label = document.querySelector('.cart-subtotal span:first-child');
    if (label) label.textContent = boxes.length > 1 ? `Subtotal (Box ${boxes.indexOf(activeBox()) + 1})` : 'Subtotal';
  }

  function cartTotalVal() {
    const subtotal = cartSubtotalVal();
    const hasItems = boxes.some(box => boxCount(boxItems(box)) > 0);
    if (orderMode === 'delivery' && hasItems) {
      return subtotal + deliveryCharge;
    }
    return subtotal;
  }

  function renderCart() {
    if (!els.cartItems) return;
    const boxOverview = boxes.length > 1 ? `<div class="drawer-box-overview" aria-label="Boxes in this order">
      ${boxes.map((box, index) => {
        const count = boxCount(box.items);
        const label = box.group === 'brownies' ? 'Brownies' : box.group === 'cookies' ? 'Cookies' : 'Choose bakes';
        return `<button type="button" class="drawer-box-chip${box.id === activeBoxId ? ' is-active' : ''}" data-action="select-box" data-box-id="${esc(box.id)}">
          <strong>Box ${index + 1}</strong><span>${label} · ${count}/${box.size}</span>
        </button>`;
      }).join('')}
    </div>` : '';
    const grandSubtotal = cartSubtotalVal();
    const activeSubtotal = boxSubtotal(activeBox());
    const hasItems = boxes.some(box => boxCount(boxItems(box)) > 0);
    const delivery = orderMode === 'delivery' && hasItems ? deliveryCharge : 0;
    const total = grandSubtotal + delivery;

    if (cart.length === 0) {
      els.cartItems.innerHTML = boxOverview + (hasItems
        ? '<div class="cart-empty"><p>This box is empty</p></div>'
        : '<div class="cart-empty"><p>Your cart is empty</p></div>');
      setCartSubtotalDisplay(activeSubtotal);
      if (hasItems) {
        upsertCartTotalLines(delivery, total);
      } else {
        document.querySelector('.cart-delivery-line')?.remove();
        document.querySelector('.cart-total-line')?.remove();
        document.querySelectorAll('.cart-box-subtotal-line').forEach(line => line.remove());
      }
      return;
    }

    els.cartItems.innerHTML = boxOverview + cart.map(item => {
      const cartKey = item.id;
      const product = MENU_DATA.products.find(candidate => candidate.id === item.id);
      const thumbShape = product?.category?.startsWith('brownie') ? 'cart-item-thumb--brownie' : 'cart-item-thumb--cookie';
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            ${product ? `<img class="cart-item-thumb ${thumbShape}" src="${esc(product.image)}" alt="" loading="lazy">` : ''}
            <div class="cart-item-name">${esc(item.name)}</div>
          </div>
          <div class="cart-item-price">${fmtMoney(item.price)} / pc</div>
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

    setCartSubtotalDisplay(activeSubtotal);
    upsertCartTotalLines(delivery, total);
  }

  function upsertCartTotalLines(delivery, total) {
    const footer = els.cartDrawer.querySelector('.cart-footer');
    const whatsappBtn = footer.querySelector('.cart-whatsapp-btn');

    document.querySelectorAll('.cart-box-subtotal-line').forEach(line => line.remove());
    if (boxes.length > 1) {
      const anchor = document.querySelector('.cart-delivery-line') || document.querySelector('.cart-total-line') || whatsappBtn;
      boxes.forEach((box, index) => {
        if (box.id === activeBoxId || boxCount(boxItems(box)) === 0) return;
        const line = document.createElement('div');
        line.className = 'cart-box-subtotal-line';
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.fontSize = '0.9rem';
        line.style.color = 'var(--color-dark-gray)';
        line.innerHTML = `<span>Box ${index + 1} subtotal</span><span>${fmtMoney(boxSubtotal(box))}</span>`;
        footer.insertBefore(line, anchor);
      });
    }
    const deliveryLine = document.querySelector('.cart-delivery-line');
    if (delivery > 0) {
      if (!deliveryLine) {
        const line = document.createElement('div');
        line.className = 'cart-delivery-line';
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.fontSize = '0.9rem';
        line.style.color = 'var(--color-dark-gray)';
        line.innerHTML = '<span>Delivery charge (up to 5 km)</span><span>' + fmtMoney(deliveryCharge) + '</span>';
        const footer = els.cartDrawer.querySelector('.cart-footer');
        footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
      } else {
        deliveryLine.querySelector('span:last-child').textContent = fmtMoney(deliveryCharge);
      }
    } else if (deliveryLine) {
      deliveryLine.remove();
    }

    let existingTotal = document.querySelector('.cart-total-line');
    const totalLabel = boxes.length > 1 ? 'Total (all boxes)' : 'Total';
    if (!existingTotal) {
      const line = document.createElement('div');
      line.className = 'cart-total-line';
      line.style.display = 'flex';
      line.style.justifyContent = 'space-between';
      line.style.fontSize = '1.1rem';
      line.style.fontWeight = '700';
      line.style.color = 'var(--color-ink)';
      line.style.marginTop = '8px';
      line.innerHTML = `<span>${totalLabel}</span><span id="cart-total-display">${fmtMoney(total)}</span>`;
      footer.insertBefore(line, whatsappBtn);
    } else {
      existingTotal.querySelector('span:first-child').textContent = totalLabel;
      existingTotal.querySelector('#cart-total-display').textContent = fmtMoney(total);
    }
  }

  function updateStickyBar() {
    const totalQty = boxes.reduce((sum, box) => sum + boxCount(boxItems(box)), 0);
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

  let checkoutInProgress = false;

  function checkoutWhatsApp() {
    persistBoxes();
    const filledBoxes = boxes
      .map((box, boxIndex) => ({ box, boxIndex }))
      .filter(({ box }) => boxCount(boxItems(box)) > 0);
    if (!filledBoxes.length) {
      showToast('Add some bakes before placing your order.');
      return;
    }
    const incompleteEntry = filledBoxes.find(({ box }) => boxCount(boxItems(box)) !== Number(box.size || 4));
    if (incompleteEntry) {
      const incomplete = incompleteEntry.box;
      activeBoxId = incomplete.id;
      cart = boxItems(incomplete);
      selectedBoxSize = Number(incomplete.size) || 4;
      updateProductActions();
      updateBoxProgress();
      renderBoxTray();
      showToast(`Complete Box ${incompleteEntry.boxIndex + 1} before placing your order.`);
      return;
    }
    validatePhoneNumber();
    if (els.checkoutForm && !els.checkoutForm.reportValidity()) {
      showToast('Please complete the required details before continuing.');
      return;
    }

    const name = els.orderName ? els.orderName.value.trim() : '';
    const phone = els.orderPhone ? els.orderPhone.value.trim() : '';
    const address = els.orderAddress ? els.orderAddress.value.trim() : '';
    const preferredDate = els.orderDate ? els.orderDate.value : '';
    const preferredTime = els.orderTime ? els.orderTime.options[els.orderTime.selectedIndex].text : '';
    const dateLabel = preferredDate
      ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(`${preferredDate}T00:00:00`))
      : '';
    const notes = els.orderNotes ? els.orderNotes.value.trim() : '';
    const items = filledBoxes.map(({ box, boxIndex }) => {
      const itemsInBox = boxItems(box);
      const group = box.group || (itemsInBox[0] ? productGroup(itemsInBox[0]) : null);
      const boxLabel = group === 'brownies' ? 'Brownies' : 'Cookies';
      return [
        `*Box ${boxIndex + 1} — ${boxLabel} · Box of ${box.size}*`,
        ...itemsInBox.map(i => `• ${i.name} × ${i.qty} — ${fmtMoney(i.lineTotal)}`),
        `Box subtotal: ${fmtMoney(boxSubtotal(box))}`
      ].join('\n');
    }).join('\n\n');
    const subtotal = cartSubtotalVal();
    const total = cartTotalVal();
    const delivery = total - subtotal;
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

    if (checkoutInProgress) return;
    checkoutInProgress = true;
    const whatsappNumber = CONFIG.contact && CONFIG.contact.whatsapp
      ? CONFIG.contact.whatsapp
      : MENU_DATA.whatsappNumber || '918826105137';
    const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
    const whatsappWindow = window.open(url, '_blank');
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      window.location.assign('order-sent.html');
    } else {
      checkoutInProgress = false;
      showToast('WhatsApp could not open. Please allow pop-ups and try again.');
    }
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
      document.documentElement.classList.add('cart-open');
    } else {
      els.cartDrawer.classList.remove('open');
      els.cartDrawer.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('cart-open');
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

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  function initCart() {
    restoreCustomerDetails();
    [els.orderName, els.orderPhone, els.orderAddress, els.orderDate, els.orderTime, els.orderNotes]
      .filter(Boolean)
      .forEach(field => {
        field.addEventListener('input', saveCustomerDetails);
        field.addEventListener('change', saveCustomerDetails);
      });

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
    updateBoxProgress();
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
    const storedGroup = currentBoxGroup();
    if (storedGroup) cart = cart.filter(item => productGroup(item) === storedGroup);
    const active = activeBox();
    if (active) {
      active.items = cart;
      active.size = selectedBoxSize;
      active.group = currentBoxGroup();
    }
    persistBoxes();
    updateBadge();
    renderCart();
    updateStickyBar();
    renderBoxTray();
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
          const wasEmpty = cart.length === 0;
          if (addToCart(product, 1)) {
            showToast(product.name + ' added to your box');
            if (wasEmpty) toggleCartDrawer(true);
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
        showToast('Product removed from your box.');
      } else if (action === 'close-cart') {
        toggleCartDrawer(false);
      } else if (action === 'checkout') {
        checkoutWhatsApp();
      } else if (action === 'add-box') {
        const nextNumber = boxes.length + 1;
        const newBox = { id: `box-${Date.now()}`, size: 4, group: null, items: [] };
        boxes.push(newBox);
        activeBoxId = newBox.id;
        cart = [];
        selectedBoxSize = 4;
        persistBoxes();
        updateProductActions();
        renderCart();
        updateBoxProgress();
        updateStickyBar();
        renderBoxTray();
        showToast(`Box ${nextNumber} started. Choose cookies or brownies.`);
      } else if (action === 'select-box') {
        const target = boxes.find(box => box.id === actionBtn.dataset.boxId);
        if (!target) return;
        if (target.id === activeBoxId) {
          toggleCartDrawer(true);
          return;
        }
        persistBoxes();
        activeBoxId = target.id;
        cart = Array.isArray(target.items) ? target.items : [];
        selectedBoxSize = Number(target.size) || 4;
        updateProductActions();
        updateBadge();
        renderCart();
        updateBoxProgress();
        updateStickyBar();
        renderBoxTray();
        toggleCartDrawer(true);
      } else if (action === 'remove-box') {
        if (boxes.length === 1) {
          showToast('Keep at least one box in your order.');
          return;
        }
        const removeId = actionBtn.dataset.boxId;
        const removeIndex = boxes.findIndex(box => box.id === removeId);
        if (removeIndex < 0) return;
        boxes.splice(removeIndex, 1);
        if (activeBoxId === removeId) {
          const replacement = boxes[Math.max(0, removeIndex - 1)] || boxes[0];
          activeBoxId = replacement.id;
          cart = replacement.items || [];
          selectedBoxSize = Number(replacement.size) || 4;
        }
        persistBoxes();
        updateProductActions();
        updateBadge();
        renderCart();
        updateBoxProgress();
        updateStickyBar();
        renderBoxTray();
        showToast('Box removed from your order.');
      } else if (action === 'clear-boxes') {
        boxes = [{ id: 'box-1', size: 4, group: null, items: [] }];
        activeBoxId = 'box-1';
        cart = [];
        selectedBoxSize = 4;
        persistBoxes();
        updateProductActions();
        updateBadge();
        renderCart();
        updateBoxProgress();
        updateStickyBar();
        renderBoxTray();
        showToast('All boxes cleared.');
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

    if (els.stickyCheckout) {
      els.stickyCheckout.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCartDrawer(true);
      });
    }

    if (window.location.hash === '#make-your-box') {
      window.setTimeout(() => toggleCartDrawer(true), 0);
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
