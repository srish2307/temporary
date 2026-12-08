/* ================================================================
   Bakery Home Page — script.js
   Loads config.json, renders all sections, cart logic
   ================================================================ */

(function () {
  'use strict';

  // ----------------------------------------------------------------
  // Config (loaded from config.json)
  // ----------------------------------------------------------------
  let CONFIG = null;

  async function loadConfig() {
    try {
      const res = await fetch('config.json');
      CONFIG = await res.json();
    } catch (e) {
      console.error('Failed to load config.json', e);
      CONFIG = {};
    }
    applyFestival();
    renderHome();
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
  // Render home page from config
  // ----------------------------------------------------------------
  function renderHome() {
    if (!CONFIG) return;

    const home = CONFIG.home || {};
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
      if (label === 'contact' && nav.contact) link.href = nav.contact;
    });

    // Hero section
    const hero = home.hero || {};
    const heroKicker = document.querySelector('.hero-kicker');
    const heroTitle = document.querySelector('.hero-title');
    const heroSub = document.querySelector('.hero-sub');
    const heroDetail = document.querySelector('.hero-detail');
    const heroBadge = document.querySelector('.badge-text');
    const heroImg = document.querySelector('.hero-figure img');
    const orderBtn = document.querySelector('.hero-ctas .btn-primary');
    const visitBtn = document.querySelector('.hero-ctas .btn-outline');

    if (heroKicker) heroKicker.textContent = esc(hero.kicker || '');
    if (heroTitle) heroTitle.innerHTML = esc(hero.title || '');
    if (heroSub) heroSub.textContent = esc(hero.subtitle || '');
    if (heroDetail) heroDetail.textContent = esc(hero.detail || '');
    if (heroBadge) heroBadge.textContent = esc(hero.badge || '');
    if (heroImg && hero.image) {
      heroImg.src = hero.image;
      heroImg.alt = hero.imageAlt || '';
    }
    if (orderBtn && buttons.orderOnline) orderBtn.textContent = esc(buttons.orderOnline);
    if (orderBtn && nav.menu) orderBtn.href = nav.menu;
    if (visitBtn && buttons.visitBakery) visitBtn.textContent = esc(buttons.visitBakery);
    if (visitBtn && nav.visit) visitBtn.href = nav.visit;

    // About section
    const about = home.about || {};
    const aboutKicker = document.querySelector('.about-kicker');
    const aboutTitle = document.querySelector('.about-title');
    const aboutSub = document.querySelector('.about-sub');
    const aboutImg = document.querySelector('.about-figure img');

    if (aboutKicker) aboutKicker.textContent = esc(about.kicker || '');
    if (aboutTitle) aboutTitle.textContent = esc(about.title || '');
    if (aboutSub) aboutSub.textContent = esc(about.subtitle || '');
    if (aboutImg && about.image) {
      aboutImg.src = about.image;
      aboutImg.alt = about.imageAlt || '';
    }

    // About list items
    const aboutList = document.querySelector('.about-list');
    if (aboutList && about.items) {
      aboutList.innerHTML = about.items.map(item =>
        `<li><strong>${esc(item.label)}</strong> — ${esc(item.text)}</li>`
      ).join('');
    }

    // Visit section
    const visit = home.visit || {};
    const visitKicker = document.querySelector('.visit-kicker');
    const visitTitle = document.querySelector('.visit-title');
    const visitSub = document.querySelector('.visit-sub');
    const visitImg = document.querySelector('.visit-figure img');

    if (visitKicker) visitKicker.textContent = esc(visit.kicker || '');
    if (visitTitle) visitTitle.textContent = esc(visit.title || '');
    if (visitSub) visitSub.textContent = esc(visit.subtitle || '');
    if (visitImg && visit.image) {
      visitImg.src = visit.image;
      visitImg.alt = visit.imageAlt || '';
    }

    // Visit address
    const visitAddress = document.querySelector('.visit-address');
    if (visitAddress && visit.address) {
      const addrHtml = `<strong>Location:</strong> ${esc(visit.address)}<br>` +
        `<a href="${esc(contact.mapLink)}" target="_blank" rel="noopener">See on map</a>`;
      visitAddress.innerHTML = addrHtml;
    }

    // WhatsApp link in visit section
    const visitWhatsapp = document.querySelector('.visit-address p:nth-of-type(2) a');
    if (visitWhatsapp && contact.whatsapp) {
      visitWhatsapp.href = `https://wa.me/${contact.whatsapp}`;
      visitWhatsapp.textContent = `WhatsApp: ${contact.whatsapp}`;
    }

    // Festival sections
    const fest = CONFIG.festival || {};
    ['christmas', 'diwali', 'newyear'].forEach(key => {
      const f = fest[key];
      if (!f) return;
      const section = document.getElementById('festival-' + key);
      if (!section) return;
      const kicker = section.querySelector('.festival-kicker');
      const title = section.querySelector('.festival-title');
      const subtitle = section.querySelector('.festival-sub');
      const btn = section.querySelector('.festival-figure ~ .btn, .btn.btn-primary');
      const img = section.querySelector('.festival-figure img');

      if (kicker) kicker.textContent = esc(f.kicker || '');
      if (title) title.textContent = esc(f.title || '');
      if (subtitle) subtitle.textContent = esc(f.subtitle || '');
      if (btn) btn.textContent = esc(f.button || '');
      if (btn && nav.menu) btn.href = nav.menu;
      if (img && f.image) {
        img.src = f.image;
        img.alt = f.imageAlt || '';
      }
    });

    // Contact section
    const contactSec = home.contact || {};
    const contactKicker = document.querySelector('.contact-kicker');
    const contactTitle = document.querySelector('.contact-title');
    const contactSub = document.querySelector('.contact-sub');

    if (contactKicker) contactKicker.textContent = esc(contactSec.kicker || '');
    if (contactTitle) contactTitle.textContent = esc(contactSec.title || '');
    if (contactSub) contactSub.textContent = esc(contactSec.subtitle || '');

    // Contact list items
    const contactList = document.querySelector('.contact-list');
    if (contactList && contact) {
      contactList.innerHTML = `
        <li><a href="mailto:${contact.email}" target="_blank" rel="noopener">${esc(contact.email)}</a></li>
        <li><a href="https://wa.me/${contact.whatsapp}" target="_blank" rel="noopener">WhatsApp: ${contact.whatsapp}</a></li>
        <li><a href="${contact.mapLink}" target="_blank" rel="noopener">See on map</a></li>
      `;
    }

    // Footer
    const footerBrand = document.querySelector('.footer-brand img');
    if (footerBrand && site.footerLogo) {
      footerBrand.src = site.footerLogo;
    }
    const footerDesc = document.querySelector('.footer-desc');
    if (footerDesc && footer.brandDesc) footerDesc.textContent = esc(footer.brandDesc);
    const footerDisclaimer = document.querySelector('.footer-disclaimer');
    if (footerDisclaimer && contact.disclaimer) footerDisclaimer.textContent = esc(contact.disclaimer);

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
  // Cart (shared with menu-order page via localStorage)
  // ----------------------------------------------------------------
  function initCart() {
    const cartBadge = document.getElementById('cart-badge');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartItems = document.getElementById('cart-items');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartModeSelect = document.getElementById('cart-mode');
    const drawerClose = document.querySelector('.drawer-close');
    const cartTrigger = document.querySelector('.cart-trigger');
    const cartBackdrop = document.querySelector('.drawer-backdrop');
    const whatsappBtn = document.querySelector('.cart-whatsapp-btn');

    let cart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
    let orderMode = localStorage.getItem('bakery_order_mode') || 'pickup';
    const deliveryCharge = (CONFIG && CONFIG.deliveryCharge) || 50;
    const whatsappNumber = (CONFIG && CONFIG.whatsappNumber) || '918826105137';

    function saveCart() {
      localStorage.setItem('bakery_cart', JSON.stringify(cart));
      updateBadge();
      renderCart();
    }

    function updateBadge() {
      const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
      if (cartBadge) cartBadge.textContent = totalQty;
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
      if (!cartItems) return;
      if (cart.length === 0) {
        cartItems.innerHTML = '<div class="cart-empty"><p>Your cart is empty</p></div>';
        if (cartSubtotal) cartSubtotal.textContent = fmtMoney(0);
        return;
      }

      cartItems.innerHTML = cart.map(item => {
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

      if (cartSubtotal) cartSubtotal.textContent = fmtMoney(subtotal);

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
          const footer = cartDrawer.querySelector('.cart-footer');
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
        const footer = cartDrawer.querySelector('.cart-footer');
        footer.insertBefore(line, footer.querySelector('.cart-whatsapp-btn'));
      } else {
        existingTotal.querySelector('#cart-total-display').textContent = fmtMoney(total);
      }
    }

    function toggleCartDrawer(show) {
      if (!cartDrawer) return;
      const isOpen = cartDrawer.classList.contains('open');
      if (show === undefined) show = !isOpen;
      if (show) {
        cartDrawer.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
        renderCart();
        document.body.style.overflow = 'hidden';
      } else {
        cartDrawer.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    }

    function checkoutWhatsApp() {
      if (cart.length === 0) {
        alert('Your cart is empty. Add some items before ordering.');
        return;
      }
      const items = cart.map(i => `${i.name} x ${i.qty} (Box of ${item.boxSize}) — ${fmtMoney(i.lineTotal)}`).join(' | ');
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
    }

    // Event delegation
    document.body.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      if (action === 'close-cart') {
        toggleCartDrawer(false);
      } else if (action === 'checkout') {
        checkoutWhatsApp();
      } else if (action === 'update-qty') {
        const cartKey = actionBtn.dataset.cartkey;
        const delta = parseInt(actionBtn.dataset.delta, 10);
        updateQty(cartKey, delta);
      } else if (action === 'remove-item') {
        const cartKey = actionBtn.dataset.cartkey;
        removeFromCart(cartKey);
      }
    });

    if (cartTrigger) {
      cartTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        toggleCartDrawer(true);
      });
    }

    if (cartBackdrop) {
      cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));
    }

    if (drawerClose) {
      drawerClose.addEventListener('click', () => toggleCartDrawer(false));
    }

    if (cartModeSelect) {
      cartModeSelect.addEventListener('change', (e) => {
        orderMode = e.target.value;
        localStorage.setItem('bakery_order_mode', orderMode);
        renderCart();
      });
    }

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', checkoutWhatsApp);
    }

    // Init badge
    updateBadge();
  }

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadConfig);
  } else {
    loadConfig();
  }

})();
