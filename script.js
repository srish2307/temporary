/* Franbella homepage interactions */
(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero-section');
  const setHeaderState = () => {
    if (!header) return;
    const heroBottom = hero?.offsetHeight || 600;
    const headerHeight = header.offsetHeight || 82;
    header.classList.toggle('scrolled', window.scrollY > Math.max(0, heroBottom - headerHeight));
  };

  document.addEventListener('click', event => {
    const orderLink = event.target.closest('a[href*="menu-order.html"]');
    if (!orderLink) return;
    try { sessionStorage.setItem('franbella:skipLoader', '1'); } catch {}
  });

  let scrollFrame = 0;
  const handleScroll = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      setHeaderState();
    });
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });

  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  const giftingGallery = document.querySelector('[data-carousel]');
  if (giftingGallery) {
    let giftingAnimating = false;
    const rotateGifting = direction => {
      const photos = [...giftingGallery.querySelectorAll('.gifting-photo')];
      if (photos.length < 2 || giftingAnimating) return;
      const next = direction > 0 ? photos[0] : photos[photos.length - 1];
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        direction > 0 ? giftingGallery.appendChild(next) : giftingGallery.insertBefore(next, photos[0]);
        return;
      }

      giftingAnimating = true;
      giftingGallery.classList.add('is-changing');
      window.setTimeout(() => {
        direction > 0 ? giftingGallery.appendChild(next) : giftingGallery.insertBefore(next, photos[0]);
        giftingGallery.classList.remove('is-changing');
        window.setTimeout(() => { giftingAnimating = false; }, 260);
      }, 220);
    };
    let giftingTimer = window.setInterval(() => rotateGifting(1), 4200);
    let giftingStartX = 0;
    giftingGallery.addEventListener('touchstart', event => {
      giftingStartX = event.touches[0]?.clientX || 0;
      window.clearInterval(giftingTimer);
    }, { passive: true });
    giftingGallery.addEventListener('touchend', event => {
      const endX = event.changedTouches[0]?.clientX || giftingStartX;
      const distance = endX - giftingStartX;
      if (Math.abs(distance) > 42) rotateGifting(distance < 0 ? 1 : -1);
      giftingTimer = window.setInterval(() => rotateGifting(1), 4200);
    }, { passive: true });
    giftingGallery.addEventListener('mouseenter', () => window.clearInterval(giftingTimer));
    giftingGallery.addEventListener('mouseleave', () => { giftingTimer = window.setInterval(() => rotateGifting(1), 4200); });
    giftingGallery.querySelector('[data-carousel-prev]')?.addEventListener('click', () => rotateGifting(-1));
    giftingGallery.querySelector('[data-carousel-next]')?.addEventListener('click', () => rotateGifting(1));
  }

  const heroStage = document.querySelector('.hero-product-stage');
  if (heroStage && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroStage.addEventListener('pointermove', event => {
      const rect = heroStage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 20;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 16;
      heroStage.style.setProperty('--stage-main-x', `${x * -0.15}px`);
      heroStage.style.setProperty('--stage-main-y', `${y * -0.12}px`);
      heroStage.style.setProperty('--stage-left-x', `${x * 0.38}px`);
      heroStage.style.setProperty('--stage-left-y', `${y * 0.24}px`);
      heroStage.style.setProperty('--stage-right-x', `${x * -0.44}px`);
      heroStage.style.setProperty('--stage-right-y', `${y * 0.22}px`);
      heroStage.style.setProperty('--stage-back-x', `${x * 0.12}px`);
      heroStage.style.setProperty('--stage-back-y', `${y * -0.28}px`);
    });
    heroStage.addEventListener('pointerleave', () => {
      ['main', 'left', 'right', 'back'].forEach(layer => {
        heroStage.style.setProperty(`--stage-${layer}-x`, '0px');
        heroStage.style.setProperty(`--stage-${layer}-y`, '0px');
      });
    });
  }

  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && heroStage && motionOK) {
    let heroFrame = 0;
    const updateHeroScroll = () => {
      heroFrame = 0;
      const rect = hero.getBoundingClientRect();
      const range = Math.max(1, hero.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / range));
      const shift = progress * 42;
      heroStage.style.setProperty('--scroll-left', `${shift}px`);
      heroStage.style.setProperty('--scroll-right', `${-shift}px`);
      heroStage.style.setProperty('--scroll-main-y', `${-progress * 12}px`);
    };
    const requestHeroScroll = () => {
      if (!heroFrame) heroFrame = window.requestAnimationFrame(updateHeroScroll);
    };
    updateHeroScroll();
    window.addEventListener('scroll', requestHeroScroll, { passive: true });
    window.addEventListener('resize', requestHeroScroll);
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealTargets = document.querySelectorAll('[data-reveal], .gifting-gallery');
    const revealInView = () => {
      revealTargets.forEach(target => {
        const rect = target.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.82 && rect.bottom > 0) {
          target.classList.add('is-visible');
        }
      });
    };
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.18 });
    revealTargets.forEach(target => revealObserver.observe(target));
    revealInView();
    window.addEventListener('scroll', revealInView, { passive: true });
    window.addEventListener('resize', revealInView);
  } else {
    document.querySelectorAll('[data-reveal], .gifting-gallery').forEach(target => {
      target.classList.add('is-visible');
    });
  }

  const storySection = document.querySelector('[data-deal="story-reveal"]');
  if (storySection && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let storyFrame = 0;
    const storyboard = storySection.querySelector('.story-storyboard');
    const values = storySection.querySelector('.story-values');
    const leftFrame = storySection.querySelector('.story-frame-left');
    const rightFrame = storySection.querySelector('.story-frame-right');
    const clamp01 = value => Math.max(0, Math.min(1, value));
    const updateStoryMoment = () => {
      storyFrame = 0;
      const rect = storySection.getBoundingClientRect();
      const isSticky = storyboard && getComputedStyle(storyboard).position === 'sticky';
      const progress = isSticky
        ? clamp01((window.innerHeight * 0.55 - rect.top) / Math.max(1, rect.height - window.innerHeight * 0.65))
        : clamp01((window.innerHeight * 0.8 - rect.top) / Math.max(1, rect.height + window.innerHeight * 0.25));
      storySection.style.setProperty('--story-progress', progress.toFixed(3));
      storySection.querySelectorAll('.story-card__copy p').forEach((paragraph, index) => {
        const start = index * 0.16;
        const lineProgress = clamp01((progress - start) / 0.24);
        paragraph.style.setProperty('--line-progress', lineProgress.toFixed(3));
      });
      if (values) {
        values.style.setProperty('--values-progress', clamp01((progress - 0.64) / 0.22).toFixed(3));
      }
      if (leftFrame) {
        leftFrame.style.setProperty('--frame-mix', clamp01((progress - 0.24) / 0.24).toFixed(3));
      }
      if (rightFrame) {
        rightFrame.style.setProperty('--frame-mix', clamp01((progress - 0.52) / 0.24).toFixed(3));
      }
    };
    const requestStoryMoment = () => {
      if (storyFrame) return;
      storyFrame = window.requestAnimationFrame(updateStoryMoment);
    };
    updateStoryMoment();
    window.addEventListener('scroll', requestStoryMoment, { passive: true });
    window.addEventListener('resize', requestStoryMoment);
  }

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
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  let homeMenuReady = Promise.resolve();
  const productGrid = document.querySelector('.featured-products');
  if (productGrid) {
    const escapeHtml = value => String(value).replace(/[&<>\"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[character]));
    const renderHomeMenu = (products, cart = []) => {
      productGrid.innerHTML = products.map(product => {
        const displayName = product.name.replace(/\s+(?:Cookie|Brownie)s?$/i, '');
        const inCart = cart.find(item => item.id === product.id);
        const qty = inCart ? inCart.qty : 0;
        const group = product.category?.startsWith('brownie') ? 'brownies' : 'cookies';
        const existingType = cart.length > 0 ? boxTypeFromCart(cart) : null;
        const canAdd = !existingType || existingType === group;
        const isFull = qty > 0 && qty >= maxBoxSize(group);
        return `
        <article class="product-feature" data-category="${escapeHtml(group)}" data-product-id="${escapeHtml(product.id)}">
          <a class="product-photo" href="menu-order.html" aria-label="View ${escapeHtml(displayName)}">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="1350" height="1800">
          </a>
          <div class="product-info">
            <p>${product.bestseller ? 'Bestseller · ' : ''}${escapeHtml(group === 'brownies' ? 'Brownie' : 'Cookie')}</p>
            <h3>${escapeHtml(displayName)}</h3>
            <span>₹${Number(product.pricePerPiece).toLocaleString('en-IN')} / piece</span>
            ${qty > 0
              ? `<div class="home-qty-control" aria-label="${escapeHtml(product.name)} quantity">
                   <button class="home-qty-step" type="button" data-action="home-qty" data-home-id="${escapeHtml(product.id)}" data-delta="-1" aria-label="Decrease ${escapeHtml(product.name)}">−</button>
                   <span class="home-qty-value">${qty}</span>
                   <button class="home-qty-step" type="button" data-action="home-qty" data-home-id="${escapeHtml(product.id)}" data-delta="1" aria-label="Increase ${escapeHtml(product.name)}">+</button>
                 </div>`
              : `<button class="button button-outline home-add${!canAdd ? ' home-add-disabled' : ''}${isFull ? ' home-add-disabled' : ''}" type="button" data-home-id="${escapeHtml(product.id)}"${!canAdd || isFull ? ' disabled' : ''}>Add to box</button>`}
          </div>
        </article>
      `;
      }).join('');
    };
    homeMenuReady = fetch('menu.json').then(response => response.ok ? response.json() : Promise.reject(new Error('Menu unavailable')))
      .then(data => renderHomeMenu(data.products || []))
      .catch(() => renderHomeMenu(window.FRANBELLA_MENU_DATA?.products || []));

    const maxBoxSize = category => (category?.startsWith('brownie') ? 9 : 6);

    const showHomeToast = message => {
      let toast = document.querySelector('.home-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'home-toast';
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
    };

    const getCart = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem('bakery_cart')) || [];
        return Array.isArray(parsed) ? parsed : [];
      } catch { return []; }
    };

    const saveCart = cart => {
      cart.forEach(item => { item.lineTotal = Number(item.qty || 0) * Number(item.price || 0); });
      localStorage.setItem('bakery_cart', JSON.stringify(cart));
    };

    const ensureBoxDrawer = () => {
      let drawer = document.getElementById('home-box-drawer');
      if (drawer) return drawer;
      drawer = document.createElement('aside');
      drawer.id = 'home-box-drawer';
      drawer.className = 'home-box-drawer';
      drawer.setAttribute('aria-hidden', 'true');
      drawer.setAttribute('aria-label', 'Your box selection');
      drawer.innerHTML = `
        <div class="home-box-drawer__panel" role="region" aria-labelledby="home-box-drawer-title">
          <div class="home-box-drawer__header">
            <div>
              <p class="eyebrow">Your selection</p>
              <h3 id="home-box-drawer-title">Make Your Box</h3>
            </div>
            <button class="home-box-drawer__close" type="button" data-drawer-close aria-label="Minimize box panel">×</button>
          </div>
          <div class="home-box-drawer__body" id="home-box-drawer-body"></div>
          <div class="home-box-drawer__footer" id="home-box-drawer-footer"></div>
        </div>
      `;
      document.body.appendChild(drawer);

      drawer.addEventListener('click', event => {
        if (event.target.closest('[data-drawer-close]')) {
          closeBoxDrawer();
          return;
        }
        const qtyBtn = event.target.closest('[data-box-qty]');
        if (qtyBtn) {
          const id = qtyBtn.dataset.boxId;
          const delta = Number(qtyBtn.dataset.boxQty);
          const cart = getCart();
          const idx = cart.findIndex(item => item.id === id);
          if (idx !== -1) {
            if (delta > 0) {
              const group = cart[idx].category?.startsWith('brownie') ? 'brownies' : 'cookies';
              const max = maxBoxSize(group);
              const selected = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
              if (selected + 1 > max) {
                showHomeToast(`Your Box of ${max} is full.`);
                return;
              }
            }
            cart[idx].qty = Number(cart[idx].qty || 0) + delta;
            if (cart[idx].qty <= 0) cart.splice(idx, 1);
            saveCart(cart);
            renderBoxDrawer(cart);
          }
          return;
        }
        const removeBtn = event.target.closest('[data-box-remove]');
        if (removeBtn) {
          const id = removeBtn.dataset.boxRemove;
          const cart = getCart().filter(item => item.id !== id);
          saveCart(cart);
          renderBoxDrawer(cart);
        }
      });

      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeBoxDrawer();
        }
      });
      return drawer;
    };

    const renderBoxDrawer = cart => {
      const drawer = ensureBoxDrawer();
      const body = drawer.querySelector('#home-box-drawer-body');
      const footer = drawer.querySelector('#home-box-drawer-footer');
      const totalItems = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      const total = cart.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
      const type = boxTypeFromCart(cart);
      const max = type ? boxMaxSize(type) : 0;
      const typeLabel = type === 'brownies' ? 'Brownies' : type === 'cookies' ? 'Cookies' : 'Mixed box';
      const isFull = type && totalItems >= max;
      const isOverMax = type && totalItems > max;

      if (!totalItems) {
        body.innerHTML = `<p class="home-box-drawer__empty">Your box is empty. Add cookies or brownies from the menu to get started.</p>`;
        footer.innerHTML = `
          <button class="button button-outline home-box-drawer__continue" type="button" data-drawer-close>Continue browsing</button>
        `;
        return;
      }

      body.innerHTML = cart.map(item => `
        <div class="home-box-drawer__item">
          <div class="home-box-drawer__item-info">
            <strong>${escapeHtml(item.name)}</strong>
            <span>₹${Number(item.price).toLocaleString('en-IN')} / piece</span>
          </div>
          <div class="home-box-drawer__item-controls">
            <button type="button" class="home-box-drawer__qty-btn" data-box-id="${escapeHtml(item.id)}" data-box-qty="-1" aria-label="Decrease ${escapeHtml(item.name)}">−</button>
            <span>${Number(item.qty)}</span>
            <button type="button" class="home-box-drawer__qty-btn" data-box-id="${escapeHtml(item.id)}" data-box-qty="1" aria-label="Increase ${escapeHtml(item.name)}">+</button>
          </div>
          <div class="home-box-drawer__item-meta">
            <strong>₹${Number(item.lineTotal).toLocaleString('en-IN')}</strong>
            <button type="button" class="home-box-drawer__remove" data-box-remove="${escapeHtml(item.id)}">Remove</button>
          </div>
        </div>
      `).join('');

      footer.innerHTML = `
        <div class="home-box-drawer__total">
          <span>${totalItems} of ${max} ${typeLabel.toLowerCase()}</span>
          <strong>₹${total.toLocaleString('en-IN')}</strong>
        </div>
        <div class="home-box-drawer__actions">
          <a class="button button-primary${isFull ? ' button-disabled' : ''}" href="menu-order.html#make-your-box">Complete your order</a>
          <button class="button button-outline" type="button" data-drawer-close>Continue browsing</button>
        </div>
        ${isOverMax ? '<p class="home-box-drawer__warn">Box full — start another box to add more.</p>' : ''}
      `;
    };

    const boxTypeFromCart = cart => {
      const types = new Set(cart.map(item => item.category?.startsWith('brownie') ? 'brownies' : 'cookies'));
      if (types.size === 0) return null;
      if (types.size > 1) return 'mixed';
      return types.has('brownies') ? 'brownies' : 'cookies';
    };

    const boxMaxSize = type => (type === 'brownies' ? 9 : 6);

    const updateHomeBoxSummary = cart => {
      let summary = document.querySelector('.home-box-summary');
      const totalItems = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      const drawerOpen = document.getElementById('home-box-drawer')?.classList.contains('is-open');
      if (!totalItems || drawerOpen) {
        summary?.classList.remove('show');
        return;
      }
      if (!summary) {
        summary = document.createElement('aside');
        summary.className = 'home-box-summary';
        summary.setAttribute('aria-live', 'polite');
        summary.setAttribute('role', 'button');
        summary.setAttribute('tabindex', '0');
        summary.setAttribute('aria-label', 'Open your box');
        document.body.appendChild(summary);
        summary.addEventListener('click', event => {
          if (event.target.closest('a')) return;
          openBoxDrawer(getCart());
        });
        summary.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openBoxDrawer(getCart());
          }
        });
      }
      const type = boxTypeFromCart(cart);
      const max = type ? boxMaxSize(type) : 0;
      const itemNames = cart.slice(-2).map(item => `${item.name} × ${item.qty}`).join(' · ');
      const extra = cart.length > 2 ? ` + ${cart.length - 2} more` : '';
      const total = cart.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
      const typeLabel = type === 'brownies' ? 'Brownies' : type === 'cookies' ? 'Cookies' : 'Mixed box';
      const isFull = type && totalItems >= max;
      const isOverMax = type && totalItems > max;
      summary.innerHTML = `
        <div class="home-box-summary__copy">
          <div class="home-box-summary__row">
            <span class="home-box-summary__badge">${typeLabel}</span>
            <span class="home-box-summary__progress">${totalItems} of ${max} ${typeLabel.toLowerCase()}</span>
          </div>
          <span class="${isOverMax ? 'home-box-summary__over' : ''}">${escapeHtml(itemNames)}${extra}</span>
        </div>
        <span class="home-box-summary__total">₹${total.toLocaleString('en-IN')}</span>
        <a class="button button-primary${isFull ? ' button-disabled' : ''}" href="menu-order.html#make-your-box">Complete your order</a>
        ${isOverMax ? '<span class="home-box-summary__warn">Box full — start another box to add more</span>' : ''}
      `;
      summary.classList.add('show');
    };

    const openBoxDrawer = cart => {
      const drawer = ensureBoxDrawer();
      renderBoxDrawer(cart);
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('box-drawer-open');
      drawer.classList.add('is-open');
      updateHomeBoxSummary(cart);
    };

    const closeBoxDrawer = () => {
      const drawer = document.getElementById('home-box-drawer');
      if (!drawer) return;
      drawer.classList.remove('is-open');
      document.body.classList.remove('box-drawer-open');
      drawer.setAttribute('aria-hidden', 'true');
      updateHomeBoxSummary(getCart());
    };

    updateHomeBoxSummary(getCart());

    document.body.addEventListener('click', event => {
      const qtyBtn = event.target.closest('[data-action="home-qty"]');
      if (qtyBtn) {
        event.preventDefault();
        const productId = qtyBtn.dataset.homeId;
        const delta = Number(qtyBtn.dataset.delta);
        const cart = getCart();
        const idx = cart.findIndex(item => item.id === productId);
        if (idx !== -1) {
          const product = cart[idx];
          const group = product.category?.startsWith('brownie') ? 'brownies' : 'cookies';
          if (delta > 0) {
            const max = maxBoxSize(group);
            const selected = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
            if (selected + 1 > max) {
              showHomeToast(`Your Box of ${max} is full. Start another box to add more.`);
              return;
            }
          }
          cart[idx].qty = Number(cart[idx].qty || 0) + delta;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
          saveCart(cart);
          fetch('menu.json').then(response => response.ok ? response.json() : Promise.reject(new Error('Menu unavailable')))
            .then(data => {
              renderHomeMenu(data.products || [], cart);
              updateHomeBoxSummary(getCart());
              openBoxDrawer(getCart());
            }).catch(() => {});
        }
        return;
      }

      const addButton = event.target.closest('.home-add');
      if (!addButton) return;
      event.preventDefault();
      fetch('menu.json').then(response => response.ok ? response.json() : Promise.reject(new Error('Menu unavailable')))
      .catch(() => window.FRANBELLA_MENU_DATA || { products: [] }).then(data => {
        const product = (data.products || []).find(item => item.id === addButton.dataset.homeId);
        if (!product) return;
        const cart = getCart();
        const group = product.category?.startsWith('brownie') ? 'brownies' : 'cookies';
        const existingType = cart.length > 0 ? boxTypeFromCart(cart) : null;
        if (existingType && existingType !== group) {
          const currentLabel = existingType === 'brownies' ? 'Brownies' : 'Cookies';
          const addLabel = group === 'brownies' ? 'Brownies' : 'Cookies';
          showHomeToast(`Cannot add ${addLabel} — your current box is ${currentLabel}.`);
          return;
        }
        const max = maxBoxSize(group);
        const selected = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
        if (selected + 1 > max) {
          showHomeToast(`Your Box of ${max} is full. Start another box to add more.`);
          return;
        }
        const existing = cart.find(item => item.id === product.id);
        if (existing) existing.qty += 1;
        else cart.push({ id: product.id, name: product.name, category: product.category, price: product.pricePerPiece, boxSize: 'piece', qty: 1, lineTotal: product.pricePerPiece });
        saveCart(cart);
        openBoxDrawer(cart);
        renderHomeMenu(data.products || [], cart);
      }).catch(() => {});
    });
  }

  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      document.querySelectorAll('.category-tab').forEach(item => {
        item.classList.toggle('active', item === tab);
        item.setAttribute('aria-selected', item === tab ? 'true' : 'false');
      });
      document.querySelectorAll('.product-feature').forEach(card => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      });
      productGrid.classList.remove('filtering');
      void productGrid.offsetWidth;
      productGrid.classList.add('filtering');
      window.setTimeout(() => productGrid.classList.remove('filtering'), 650);
    });
  });

  document.querySelectorAll('.faq-list details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      document.querySelectorAll('.faq-list details').forEach(other => {
        if (other !== detail) other.open = false;
      });
    });
  });

  const instagramRail = document.querySelector('.instagram-rail');
  if (instagramRail && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let instagramPaused = false;
    let instagramFrame = 0;
    const moveInstagramRail = () => {
      if (!instagramPaused && instagramRail.scrollWidth > instagramRail.clientWidth + 4) {
        instagramRail.scrollLeft += 0.35;
        if (instagramRail.scrollLeft + instagramRail.clientWidth >= instagramRail.scrollWidth - 2) {
          instagramRail.scrollLeft = 0;
        }
      }
      instagramFrame = window.requestAnimationFrame(moveInstagramRail);
    };
    instagramRail.addEventListener('mouseenter', () => { instagramPaused = true; });
    instagramRail.addEventListener('mouseleave', () => { instagramPaused = false; });
    instagramRail.addEventListener('focusin', () => { instagramPaused = true; });
    instagramRail.addEventListener('focusout', () => { instagramPaused = false; });
    instagramRail.addEventListener('pointerdown', () => { instagramPaused = true; }, { passive: true });
    instagramRail.addEventListener('pointerup', () => { instagramPaused = false; }, { passive: true });
    moveInstagramRail();
    window.addEventListener('pagehide', () => window.cancelAnimationFrame(instagramFrame), { once: true });
  }

  const reviewRail = document.querySelector('.review-rail');
  if (reviewRail && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let reviewPaused = false;
    let reviewFrame = 0;
    const moveReviewRail = () => {
      if (!reviewPaused && reviewRail.scrollWidth > reviewRail.clientWidth + 4) {
        reviewRail.scrollLeft += 0.22;
        if (reviewRail.scrollLeft + reviewRail.clientWidth >= reviewRail.scrollWidth - 2) reviewRail.scrollLeft = 0;
      }
      reviewFrame = window.requestAnimationFrame(moveReviewRail);
    };
    reviewRail.addEventListener('mouseenter', () => { reviewPaused = true; });
    reviewRail.addEventListener('mouseleave', () => { reviewPaused = false; });
    reviewRail.addEventListener('focusin', () => { reviewPaused = true; });
    reviewRail.addEventListener('focusout', () => { reviewPaused = false; });
    reviewRail.addEventListener('pointerdown', () => { reviewPaused = true; }, { passive: true });
    reviewRail.addEventListener('pointerup', () => { reviewPaused = false; }, { passive: true });
    moveReviewRail();
    window.addEventListener('pagehide', () => window.cancelAnimationFrame(reviewFrame), { once: true });
  }

  homeMenuReady.finally(() => window.dispatchEvent(new Event('franbella:ready')));

})();
