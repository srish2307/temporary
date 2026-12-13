/* Franbella homepage interactions */
(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero-section');
  const setHeaderState = () => {
    if (!header) return;
    const heroBottom = hero?.offsetHeight || 600;
    header.classList.toggle('scrolled', window.scrollY > heroBottom - 82);
  };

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
    const updateStoryMoment = () => {
      storyFrame = 0;
      const rect = storySection.getBoundingClientRect();
      const travel = rect.height + window.innerHeight;
      const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - rect.top) / travel));
      storySection.style.setProperty('--story-progress', progress.toFixed(3));
      storySection.querySelectorAll('.story-card__copy p').forEach((paragraph, index) => {
        const lineProgress = Math.max(0, Math.min(1, (progress - index * 0.12) / 0.3));
        paragraph.style.setProperty('--line-progress', lineProgress.toFixed(3));
      });
      storySection.querySelectorAll('.story-frame').forEach(frame => {
        frame.classList.toggle('is-story-alternate', progress > 0.58);
      });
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
    const renderHomeMenu = products => {
      const bestsellers = products.filter(product => product.bestseller);
      productGrid.innerHTML = bestsellers.map(product => `
        <article class="product-feature" data-category="${escapeHtml(product.category.startsWith('brownie') ? 'brownies' : 'cookies')}" data-product-id="${escapeHtml(product.id)}">
          <a class="product-photo" href="menu-order.html" aria-label="View ${escapeHtml(product.name)}">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="1350" height="1800">
          </a>
          <div class="product-info">
            <p>${product.bestseller ? 'Bestseller · ' : ''}${escapeHtml(product.category.startsWith('brownie') ? 'Brownie' : 'Cookie')}</p>
            <h3>${escapeHtml(product.name)}</h3>
            <span>₹${Number(product.pricePerPiece).toLocaleString('en-IN')} / piece</span>
            <button class="button button-outline home-add" type="button" data-home-id="${escapeHtml(product.id)}">Add to box</button>
          </div>
        </article>
      `).join('');
    };
    homeMenuReady = fetch('menu.json').then(response => response.ok ? response.json() : Promise.reject(new Error('Menu unavailable')))
      .then(data => renderHomeMenu(data.products || []))
      .catch(() => renderHomeMenu(window.FRANBELLA_MENU_DATA?.products || []));

    const updateHomeBoxSummary = cart => {
      let summary = document.querySelector('.home-box-summary');
      const totalItems = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      if (!totalItems) {
        summary?.classList.remove('show');
        return;
      }
      if (!summary) {
        summary = document.createElement('aside');
        summary.className = 'home-box-summary';
        summary.setAttribute('aria-live', 'polite');
        document.body.appendChild(summary);
      }
      const itemNames = cart.slice(-2).map(item => `${item.name} × ${item.qty}`).join(' · ');
      const extra = cart.length > 2 ? ` + ${cart.length - 2} more` : '';
      const total = cart.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
      summary.innerHTML = `
        <div class="home-box-summary__copy">
          <strong>Your box · ${totalItems} ${totalItems === 1 ? 'piece' : 'pieces'}</strong>
          <span>${escapeHtml(itemNames)}${extra}</span>
        </div>
        <span class="home-box-summary__total">₹${total.toLocaleString('en-IN')}</span>
        <a class="button button-primary" href="menu-order.html#make-your-box">Complete your order</a>
      `;
      summary.classList.add('show');
    };

    const cookieCards = Array.from(productGrid.querySelectorAll('[data-category="cookies"]'));
    const brownieCards = Array.from(productGrid.querySelectorAll('[data-category="brownies"]'));
    [...cookieCards, ...brownieCards].forEach(card => productGrid.appendChild(card));

    document.body.addEventListener('click', event => {
      const addButton = event.target.closest('.home-add');
      if (!addButton) return;
      event.preventDefault();
      fetch('menu.json').then(response => response.ok ? response.json() : Promise.reject(new Error('Menu unavailable')))
      .catch(() => window.FRANBELLA_MENU_DATA || { products: [] }).then(data => {
        const product = (data.products || []).find(item => item.id === addButton.dataset.homeId);
        if (!product) return;
        let cart = [];
        try { cart = JSON.parse(localStorage.getItem('bakery_cart')) || []; } catch { cart = []; }
        const existing = cart.find(item => item.id === product.id);
        if (existing) existing.qty += 1;
        else cart.push({ id: product.id, name: product.name, category: product.category, price: product.pricePerPiece, boxSize: 'piece', qty: 1, lineTotal: product.pricePerPiece });
        cart.forEach(item => { item.lineTotal = item.qty * item.price; });
        localStorage.setItem('bakery_cart', JSON.stringify(cart));
        updateHomeBoxSummary(cart);
        let toast = document.querySelector('.home-toast');
        if (!toast) { toast = document.createElement('div'); toast.className = 'home-toast'; document.body.appendChild(toast); }
        toast.textContent = `${product.name} added to your box`;
        toast.classList.add('show');
        window.setTimeout(() => toast.classList.remove('show'), 2200);
      }).catch(() => {});
    });

    try {
      const storedCart = JSON.parse(localStorage.getItem('bakery_cart')) || [];
      updateHomeBoxSummary(Array.isArray(storedCart) ? storedCart : []);
    } catch { updateHomeBoxSummary([]); }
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
