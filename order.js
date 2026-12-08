/* ================================================================
   Order Page — order.js
   Cart management, pickup/delivery mode, WhatsApp order with details
   ================================================================ */

(function () {
  'use strict';

  const MENU = [
    { id: 'cookie-classic-choc-chip', name: 'Classic Chocolate Chip', category: 'cookies', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false },
    { id: 'cookie-golden-walnut', name: 'Golden Walnut', category: 'cookies', pricePerPiece: 125, boxPrices: { '4': 469, '6': 679 }, bestseller: false },
    { id: 'cookie-double-choc-chip', name: 'Double Chocolate Chip', category: 'cookies', pricePerPiece: 135, boxPrices: { '4': 519, '6': 749 }, bestseller: true },
    { id: 'cookie-molten-nutella-lava', name: 'Molten Nutella Lava', category: 'cookies', pricePerPiece: 140, boxPrices: { '4': 539, '6': 779 }, bestseller: true },
    { id: 'brownie-classic', name: 'Classic Brownie', category: 'brownies-classics', pricePerPiece: 120, boxPrices: { '4': 459, '6': 679, '9': 979 }, bestseller: false },
    { id: 'brownie-walnut', name: 'Walnut Brownie', category: 'brownies-classics', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1149 }, bestseller: false },
    { id: 'brownie-nutella', name: 'Nutella Brownie', category: 'brownies-specials', pricePerPiece: 135, boxPrices: { '4': 519, '6': 739, '9': 1069 }, bestseller: false },
    { id: 'brownie-biscoff', name: 'Biscoff Brownie', category: 'brownies-specials', pricePerPiece: 135, boxPrices: { '4': 519, '6': 769, '9': 1119 }, bestseller: true },
    { id: 'brownie-pistachio-kunafa', name: 'Pistachio Kunafa Brownie', category: 'brownies-specials', pricePerPiece: 140, boxPrices: { '4': 539, '6': 799, '9': 1169 }, bestseller: true },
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
    cartItems: document.getElementById('order-cart-items'),
    orderSubtotal: document.getElementById('order-subtotal'),
    orderDeliveryCharge: document.getElementById('order-delivery-charge'),
    orderTotal: document.getElementById('order-total'),
    modeButtons: document.querySelectorAll('.mode-btn'),
    optPickup: document.getElementById('opt-pickup'),
    optDelivery: document.getElementById('opt-delivery'),
    orderForm: document.getElementById('order-details-form'),
    orderSubmitBtn: document.getElementById('order-submit-btn'),
    addressInput: document.getElementById('order-address-input'),
    addressLabel: document.getElementById('order-address-label'),
  };

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCart();
  }

  function saveMode() {
    localStorage.setItem(MODE_KEY, orderMode);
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
        id: product.id, name: product.name,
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

  function renderCart() {
    if (!els.cartItems) return;
    if (cart.length === 0) {
      els.cartItems.innerHTML = '<div class="cart-empty"><p>Your cart is empty</p></div>';
      if (els.orderSubtotal) els.orderSubtotal.textContent = formatMoney(0);
      if (els.orderTotal) els.orderTotal.textContent = formatMoney(0);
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

    if (els.orderSubtotal) els.orderSubtotal.textContent = formatMoney(subtotal);
    if (els.orderDeliveryCharge) els.orderDeliveryCharge.textContent = formatMoney(delivery);
    if (els.orderTotal) els.orderTotal.textContent = formatMoney(total);

    const deliveryLine = els.orderDeliveryCharge ? els.orderDeliveryCharge.parentElement : null;
    if (deliveryLine) {
      deliveryLine.style.display = delivery > 0 ? 'flex' : 'none';
    }
  }

  function setOrderMode(mode) {
    orderMode = mode;
    saveMode();
    els.modeButtons.forEach(btn => {
      btn.classList.toggle('btn-active', btn.dataset.mode === mode);
    });
    if (els.addressInput && els.addressLabel) {
      const show = mode === 'delivery';
      els.addressInput.style.display = show ? 'block' : 'none';
      els.addressLabel.style.display = show ? 'block' : 'none';
    }
    renderCart();
  }

  function generateWhatsAppText() {
    if (cart.length === 0) return 'Your cart is empty.';
    const items = cart.map(i => `${i.name} x ${i.qty} (Box of ${i.boxSize}) — ${formatMoney(i.lineTotal)}`).join(' | ');
    const subtotal = cartSubtotal();
    const delivery = orderMode === 'delivery' && cart.length > 0 ? DELIVERY_CHARGE : 0;
    const total = subtotal + delivery;
    const modeLabel = orderMode === 'delivery' ? 'Delivery (₹50 extra)' : 'Self Pickup';

    const name = document.getElementById('order-name') ? document.getElementById('order-name').value : '';
    const phone = document.getElementById('order-phone') ? document.getElementById('order-phone').value : '';
    const address = document.getElementById('order-address') ? document.getElementById('order-address').value : '';
    const datetime = document.getElementById('order-datetime') ? document.getElementById('order-datetime').value : '';
    const notes = document.getElementById('order-notes') ? document.getElementById('order-notes').value : '';

    const lines = [
      'New Order — Franbella Bakehouse',
      'Mode: ' + modeLabel,
      'Items: ' + items,
      'Subtotal: ' + formatMoney(subtotal),
      delivery > 0 ? 'Delivery charge: ₹50' : '',
      'Total: ' + formatMoney(total),
      '',
      'Customer Details:',
      'Name: ' + name,
      'Phone: ' + phone,
      orderMode === 'delivery' ? 'Address: ' + address : '',
      'Delivery Date/Time: ' + datetime,
      'Notes: ' + notes,
    ].filter(Boolean);
    return lines.join('\n');
  }

  function openWhatsAppOrder() {
    if (cart.length === 0) {
      alert('Your cart is empty. Add some items before ordering.');
      return;
    }
    const name = document.getElementById('order-name') ? document.getElementById('order-name').value : '';
    const phone = document.getElementById('order-phone') ? document.getElementById('order-phone').value : '';
    if (!name || !phone) {
      alert('Please fill in your name and phone number.');
      return;
    }
    if (orderMode === 'delivery') {
      const address = document.getElementById('order-address') ? document.getElementById('order-address').value : '';
      if (!address) {
        alert('Please enter your delivery address.');
        return;
      }
    }
    const datetime = document.getElementById('order-datetime') ? document.getElementById('order-datetime').value : '';
    if (!datetime) {
      alert('Please select a delivery date and time.');
      return;
    }

    const text = generateWhatsAppText();
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    location.href = url;
  }

  // ----------------------------------------------------------------
  // Init
  // ----------------------------------------------------------------
  function init() {
    updateCartBadge();
    renderCart();

    // Mode buttons
    els.modeButtons.forEach(btn => {
      btn.addEventListener('click', () => setOrderMode(btn.dataset.mode));
    });
    setOrderMode(orderMode);

    // Cart event delegation
    document.body.addEventListener('click', (e) => {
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
      }
    });

    // Form submit
    if (els.orderForm) {
      els.orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        openWhatsAppOrder();
      });
    }

    // Add-to-cart buttons (delegated)
    document.body.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-product-id]');
      if (addBtn && addBtn.classList.contains('btn-add')) {
        const id = addBtn.dataset.productId;
        const product = MENU.find(p => p.id === id);
        if (product) addToCart(product);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
