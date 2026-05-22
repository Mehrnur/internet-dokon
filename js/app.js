import { store } from './store.js';
import { renderProductCard, renderRatingStars, showToast, showModal } from './components.js';

// Global variables for caching active views state
let activeFilters = {
  category: '',
  priceMin: '',
  priceMax: '',
  rating: '',
  discountOnly: false,
  searchQuery: ''
};

let tempAdminSpecs = []; // Temporarily holds spec inputs when adding/editing products

// Initialize the Application
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initRouter();
  initGlobalEvents();
});

// Navbar Header updates
function initNavbar() {
  const updateNavbarInfo = () => {
    // 1. Update Cart Badge Count
    const cart = store.getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartBadge = document.getElementById('navbar-cart-count');
    if (cartBadge) {
      cartBadge.textContent = totalItems;
      cartBadge.style.display = totalItems > 0 ? 'inline' : 'none';
    }

    // 2. Update Profile Indicator
    const currentUser = store.getCurrentUser();
    const navAuthWrapper = document.getElementById('navbar-auth-indicator');
    if (navAuthWrapper) {
      if (currentUser) {
        const isAdmin = currentUser.role === 'admin';
        navAuthWrapper.innerHTML = `
          <div class="nav-profile-indicator" id="navbar-profile-trigger">
            <div class="nav-profile-avatar">${currentUser.name[0]}${currentUser.surname[0]}</div>
            <div class="nav-profile-name">${currentUser.name} ${isAdmin ? '(Admin)' : ''}</div>
          </div>
        `;
        document.getElementById('navbar-profile-trigger').addEventListener('click', () => {
          window.location.hash = isAdmin ? '#/admin' : '#/profile';
        });
      } else {
        navAuthWrapper.innerHTML = `
          <a href="#/profile" class="btn btn-secondary btn-sm" style="display:flex; align-items:center; gap:6px;">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            Kirish
          </a>
        `;
      }
    }
  };

  // Listen to store events
  window.addEventListener('minishop_cart_updated', updateNavbarInfo);
  window.addEventListener('minishop_auth_changed', updateNavbarInfo);
  updateNavbarInfo();
}

// Router configuration
function initRouter() {
  const handleRouting = () => {
    const hash = window.location.hash || '#/home';
    const [route, queryString] = hash.split('?');
    const params = new URLSearchParams(queryString || '');

    // Reset general state scroll
    window.scrollTo(0, 0);

    // Active Navigation Highlight
    document.querySelectorAll('.nav-item').forEach(item => {
      const link = item.querySelector('a');
      if (link && link.getAttribute('href') === route) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    const appContainer = document.getElementById('app');
    if (!appContainer) return;

    // Route controllers mapping
    if (route === '#/home' || route === '#/') {
      renderHome(appContainer);
    } else if (route === '#/products') {
      // Parse category query if exists
      if (params.has('category')) {
        activeFilters.category = params.get('category');
      }
      renderProducts(appContainer);
    } else if (route === '#/product-detail') {
      const productId = params.get('id');
      if (productId) {
        renderProductDetail(appContainer, productId);
      } else {
        window.location.hash = '#/products';
      }
    } else if (route === '#/cart') {
      renderCart(appContainer);
    } else if (route === '#/checkout') {
      renderCheckout(appContainer);
    } else if (route === '#/profile') {
      renderProfile(appContainer);
    } else if (route === '#/admin') {
      renderAdmin(appContainer);
    } else {
      // Fallback
      appContainer.innerHTML = `<div class="container page-section glass-panel"><h2>Sahifa topilmadi!</h2><p>Qidirilayotgan bo'lim mavjud emas.</p><a href="#/home" class="btn btn-primary" style="margin-top:20px;">Bosh sahifaga qaytish</a></div>`;
    }
  };

  window.addEventListener('hashchange', handleRouting);
  window.addEventListener('load', handleRouting);
}

// Global Event Listeners
function initNavbarSearch(inputElement) {
  if (!inputElement) return;

  inputElement.addEventListener('input', (e) => {
    activeFilters.searchQuery = e.target.value;
  });

  inputElement.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      activeFilters.searchQuery = e.target.value;
      window.location.hash = `#/products`;
      // Trigger rendering if we are already on products page
      if (window.location.hash.startsWith('#/products')) {
        const appContainer = document.getElementById('app');
        renderProducts(appContainer);
      }
    }
  });
}

function initGlobalEvents() {
  const globalSearch = document.getElementById('global-search-input');
  initNavbarSearch(globalSearch);

  // Delegate clicks on Add to Cart buttons
  document.addEventListener('click', (e) => {
    const cardAddBtn = e.target.closest('.cart-add-btn');
    if (cardAddBtn) {
      e.stopPropagation();
      const id = cardAddBtn.dataset.id;
      store.addToCart(id, 1);
      showToast("Mahsulot savatchaga qo'shildi!");
    }

    // Delegate clicks on Wishlist Heart buttons
    const wishlistBtn = e.target.closest('.wishlist-btn');
    if (wishlistBtn) {
      e.stopPropagation();
      const id = wishlistBtn.dataset.id;
      store.toggleWishlist(id);
      wishlistBtn.classList.toggle('active');
      const isFav = store.isInWishlist(id);
      showToast(isFav ? "Sevimli mahsulotlarga qo'shildi!" : "Sevimli mahsulotlardan olib tashlandi!", "info");
    }

    // View detail button in card overlay
    const viewDetailBtn = e.target.closest('.view-detail-btn');
    if (viewDetailBtn) {
      const id = viewDetailBtn.dataset.id;
      window.location.hash = `#/product-detail?id=${id}`;
    }

    // Product Title link click
    const titleClick = e.target.closest('.product-title');
    if (titleClick) {
      const id = titleClick.dataset.id;
      window.location.hash = `#/product-detail?id=${id}`;
    }
  });
}

// ----------------------------------------------------
// 1. HOME PAGE CONTROLLER
// ----------------------------------------------------
function renderHome(container) {
  const products = store.getProducts();
  const populars = products.filter(p => p.popular).slice(0, 4);
  const newArrivals = products.filter(p => p.newArrival).slice(0, 4);

  container.innerHTML = `
    <div class="container page-section">
      <!-- Hero Banner -->
      <div class="hero-banner">
        <div class="hero-image-bg"></div>
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <span class="hero-badge">Acer Maxsus Taklifi</span>
          <h1 class="hero-title">Yangi Avlod <span>Kuch va Tezligi</span></h1>
          <p class="hero-desc">Acer va Predator seriyasidagi eng yangi va kuchli noutbuklar, geymerlar monitorlari hamda aksessuarlarini eng hamyonbop narxda xarid qiling.</p>
          <a href="#/products" class="btn btn-accent btn-md" style="align-self: flex-start;">Katalogni ko'rish</a>
        </div>
      </div>

      <!-- Categories Navigation -->
      <div class="section-header">
        <h2 class="section-title">Kategoriyalar</h2>
      </div>
      <div class="categories-container">
        <div class="category-card" data-cat="laptops">
          <div class="category-card-bg" style="background-image: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.8));"></div>
          <div class="category-card-content">
            <div class="category-icon">💻</div>
            <div class="category-details">
              <h3>Noutbuklar</h3>
              <span>Acer Swift, Aspire, Predator</span>
            </div>
          </div>
        </div>
        <div class="category-card" data-cat="monitors">
          <div class="category-card-bg" style="background-image: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.8));"></div>
          <div class="category-card-content">
            <div class="category-icon">🖥️</div>
            <div class="category-details">
              <h3>Monitorlar</h3>
              <span>Nitro va Predator Gaming</span>
            </div>
          </div>
        </div>
        <div class="category-card" data-cat="accessories">
          <div class="category-card-bg" style="background-image: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.8));"></div>
          <div class="category-card-content">
            <div class="category-icon">⌨️</div>
            <div class="category-details">
              <h3>Aksessuarlar</h3>
              <span>Sichqoncha, klaviatura va boshqalar</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Popular Products -->
      <div class="section-header">
        <h2 class="section-title">Ommabop Tovaralari</h2>
        <a href="#/products" class="btn btn-secondary btn-sm">Barchasi &rarr;</a>
      </div>
      <div class="products-grid" style="margin-bottom: 60px;">
        ${populars.map(p => renderProductCard(p)).join('')}
      </div>

      <!-- New Products -->
      <div class="section-header">
        <h2 class="section-title">Yangi Kelgan Tovaralari</h2>
        <a href="#/products" class="btn btn-secondary btn-sm">Barchasi &rarr;</a>
      </div>
      <div class="products-grid">
        ${newArrivals.map(p => renderProductCard(p)).join('')}
      </div>
    </div>
  `;

  // Bind categories clicks
  container.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.cat;
      activeFilters.category = cat;
      window.location.hash = `#/products?category=${cat}`;
    });
  });
}

// ----------------------------------------------------
// 2. PRODUCTS CATALOG CONTROLLER
// ----------------------------------------------------
function renderProducts(container) {
  container.innerHTML = `
    <div class="container page-section">
      <div class="catalog-layout">
        <!-- Sidebar Filters -->
        <aside class="filter-sidebar">
          <div class="filter-section">
            <div class="filter-title">Kategoriyalar <button class="btn btn-secondary btn-sm" id="clear-filters-btn" style="padding:4px 8px; font-size:0.75rem;">Tozalash</button></div>
            <ul class="filter-links">
              <li class="${activeFilters.category === '' ? 'active' : ''}"><a href="#" data-cat="">Barchasi</a></li>
              <li class="${activeFilters.category === 'laptops' ? 'active' : ''}"><a href="#" data-cat="laptops">Noutbuklar</a></li>
              <li class="${activeFilters.category === 'monitors' ? 'active' : ''}"><a href="#" data-cat="monitors">Monitorlar</a></li>
              <li class="${activeFilters.category === 'accessories' ? 'active' : ''}"><a href="#" data-cat="accessories">Aksessuarlar</a></li>
            </ul>
          </div>
          <div class="filter-section">
            <div class="filter-title">Narx Oralig'i (UZS)</div>
            <div class="price-inputs">
              <input type="number" id="filter-price-min" placeholder="Min" value="${activeFilters.priceMin}">
              <input type="number" id="filter-price-max" placeholder="Max" value="${activeFilters.priceMax}">
            </div>
          </div>
          <div class="filter-section">
            <div class="filter-title">Minimal Reyting</div>
            <div class="filter-checkbox-list">
              <label class="checkbox-label"><input type="radio" name="rating-filter" value="" ${activeFilters.rating === '' ? 'checked' : ''}> Barchasi</label>
              <label class="checkbox-label"><input type="radio" name="rating-filter" value="4.8" ${activeFilters.rating === '4.8' ? 'checked' : ''}> 4.8 ★ va yuqori</label>
              <label class="checkbox-label"><input type="radio" name="rating-filter" value="4.5" ${activeFilters.rating === '4.5' ? 'checked' : ''}> 4.5 ★ va yuqori</label>
            </div>
          </div>
          <div class="filter-section">
            <div class="filter-title">Aksiyalar</div>
            <label class="checkbox-label">
              <input type="checkbox" id="filter-discount-only" ${activeFilters.discountOnly ? 'checked' : ''}> Faqat chegirmali tovarlar
            </label>
          </div>
        </aside>

        <!-- Catalog Products Content -->
        <main class="catalog-content">
          <div class="catalog-top">
            <div class="results-count" id="catalog-results-count">Yuklanmoqda...</div>
            <div class="catalog-sort">
              <span>Saralash:</span>
              <select id="catalog-sort-select">
                <option value="popular">Mashhurligi bo'yicha</option>
                <option value="new">Yangi kelganlar</option>
                <option value="price-asc">Narxi: Arzon - Qimmat</option>
                <option value="price-desc">Narxi: Qimmat - Arzon</option>
              </select>
            </div>
          </div>

          <div class="products-grid" id="catalog-products-grid">
            <!-- Filtered products dynamically loaded here -->
          </div>
        </main>
      </div>
    </div>
  `;

  // Initialize sorting dropdown UI state
  const sortSelect = container.querySelector('#catalog-sort-select');

  // Load and apply initial filters rendering
  updateCatalogProductsList();

  // Bind Sidebar Events
  container.querySelectorAll('.filter-links a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const cat = link.dataset.cat;
      activeFilters.category = cat;
      
      // Update UI active link
      container.querySelectorAll('.filter-links li').forEach(li => li.classList.remove('active'));
      link.parentElement.classList.add('active');

      updateCatalogProductsList();
    });
  });

  const priceMinInput = container.querySelector('#filter-price-min');
  const priceMaxInput = container.querySelector('#filter-price-max');
  
  const debouncedPriceFilter = debounce(() => {
    activeFilters.priceMin = priceMinInput.value;
    activeFilters.priceMax = priceMaxInput.value;
    updateCatalogProductsList();
  }, 500);

  priceMinInput.addEventListener('input', debouncedPriceFilter);
  priceMaxInput.addEventListener('input', debouncedPriceFilter);

  container.querySelectorAll('input[name="rating-filter"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      activeFilters.rating = e.target.value;
      updateCatalogProductsList();
    });
  });

  const discountCheckbox = container.querySelector('#filter-discount-only');
  discountCheckbox.addEventListener('change', (e) => {
    activeFilters.discountOnly = e.target.checked;
    updateCatalogProductsList();
  });

  sortSelect.addEventListener('change', () => {
    updateCatalogProductsList();
  });

  container.querySelector('#clear-filters-btn').addEventListener('click', () => {
    activeFilters = {
      category: '',
      priceMin: '',
      priceMax: '',
      rating: '',
      discountOnly: false,
      searchQuery: ''
    };
    // Clean global search text too
    const globSearch = document.getElementById('global-search-input');
    if (globSearch) globSearch.value = '';

    // Re-render
    renderProducts(container);
  });
}

function updateCatalogProductsList() {
  const grid = document.getElementById('catalog-products-grid');
  const countLabel = document.getElementById('catalog-results-count');
  const sortSelect = document.getElementById('catalog-sort-select');
  if (!grid || !countLabel) return;

  let filtered = store.getProducts();

  // Apply filters
  if (activeFilters.category) {
    filtered = filtered.filter(p => p.category === activeFilters.category);
  }
  if (activeFilters.priceMin !== '') {
    filtered = filtered.filter(p => p.price >= parseFloat(activeFilters.priceMin));
  }
  if (activeFilters.priceMax !== '') {
    filtered = filtered.filter(p => p.price <= parseFloat(activeFilters.priceMax));
  }
  if (activeFilters.rating !== '') {
    filtered = filtered.filter(p => p.rating >= parseFloat(activeFilters.rating));
  }
  if (activeFilters.discountOnly) {
    filtered = filtered.filter(p => p.discount && p.discount > 0);
  }
  if (activeFilters.searchQuery) {
    const q = activeFilters.searchQuery.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  // Apply sorting
  const sortVal = sortSelect ? sortSelect.value : 'popular';
  if (sortVal === 'popular') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortVal === 'new') {
    filtered.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
  } else if (sortVal === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortVal === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  }

  // Update UI count
  countLabel.textContent = `Natija: ${filtered.length} ta mahsulot`;

  // Render cards
  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 40px 0; color:var(--text-secondary);">Qidiruv yoki filtrlarga mos tovar topilmadi!</div>`;
  } else {
    grid.innerHTML = filtered.map(p => renderProductCard(p)).join('');
  }
}

// Helper Debounce
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// ----------------------------------------------------
// 3. PRODUCT DETAIL CONTROLLER
// ----------------------------------------------------
function renderProductDetail(container, productId) {
  const product = store.getProductById(productId);
  if (!product) {
    container.innerHTML = `<div class="container page-section glass-panel"><h2>Mahsulot topilmadi!</h2><p>Kechirasiz, siz qidirgan mahsulot bazada mavjud emas.</p><a href="#/products" class="btn btn-primary" style="margin-top:20px;">Orqaga qaytish</a></div>`;
    return;
  }

  const allProducts = store.getProducts();
  const relatedProducts = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const discountHtml = product.oldPrice 
    ? `<span class="detail-old-price">${product.oldPrice.toLocaleString()} UZS</span>` 
    : '';

  const isFavorite = store.isInWishlist(product.id);

  container.innerHTML = `
    <div class="container page-section">
      <!-- Breadcrumbs and back -->
      <div style="margin-bottom:20px;">
        <a href="#/products" style="color:var(--text-secondary); font-size:0.9rem;">&larr; Katalokka qaytish</a>
      </div>

      <div class="detail-layout">
        <!-- Gallery -->
        <div class="gallery-container">
          <div class="main-image-wrapper">
            <button class="wishlist-btn ${isFavorite ? 'active' : ''}" data-id="${product.id}" style="top:20px; right:20px; width:44px; height:44px;">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.41,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.59,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z"/>
              </svg>
            </button>
            <img class="main-image" id="detail-main-img" src="${product.images[0]}" alt="${product.name}">
          </div>
          <div class="gallery-thumbs">
            ${product.images.map((img, index) => `
              <div class="thumb-image ${index === 0 ? 'active' : ''}" data-index="${index}">
                <img src="${img}" alt="${product.name} thumb">
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Info details -->
        <div class="detail-info">
          <span class="detail-cat">${product.category.toUpperCase()}</span>
          <h1 class="detail-title">${product.name}</h1>
          ${renderRatingStars(product.rating)}
          <span style="font-size:0.9rem; color:var(--text-secondary); margin-top:-10px;">(${product.reviewsCount} sharhlar)</span>
          
          <div class="detail-price-box">
            <span class="detail-price">${product.price.toLocaleString()} UZS</span>
            ${discountHtml}
          </div>

          <p class="detail-desc">${product.description}</p>

          <div class="purchase-box">
            <div class="quantity-selector">
              <button class="quantity-btn" id="qty-minus-btn">-</button>
              <input type="number" class="quantity-input" id="qty-input" value="1" min="1">
              <button class="quantity-btn" id="qty-plus-btn">+</button>
            </div>
            <div class="purchase-actions">
              <button class="btn btn-secondary" id="detail-add-cart-btn">Savatga qo'shish</button>
              <button class="btn btn-primary" id="detail-buy-now-btn">Hoziroq sotib olish</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Specs and features -->
      <div class="glass-panel" style="margin-bottom:60px;">
        <h2 class="section-title" style="font-size:1.5rem; margin-bottom:20px;">Texnik xususiyatlari</h2>
        <table class="specs-table">
          <tbody>
            ${Object.entries(product.specs).map(([key, val]) => `
              <tr>
                <td class="specs-label">${key}</td>
                <td class="specs-val">${val}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Related Products -->
      ${relatedProducts.length > 0 ? `
        <div class="section-header">
          <h2 class="section-title" style="font-size:1.5rem;">O'xshash mahsulotlar</h2>
        </div>
        <div class="products-grid">
          ${relatedProducts.map(p => renderProductCard(p)).join('')}
        </div>
      ` : ''}
    </div>
  `;

  // Gallery thumbnail clicks
  container.querySelectorAll('.thumb-image').forEach(thumb => {
    thumb.addEventListener('click', () => {
      container.querySelectorAll('.thumb-image').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const index = parseInt(thumb.dataset.index);
      container.querySelector('#detail-main-img').src = product.images[index];
    });
  });

  // Quantity controllers
  const qtyInput = container.querySelector('#qty-input');
  container.querySelector('#qty-minus-btn').addEventListener('click', () => {
    qtyInput.value = Math.max(1, parseInt(qtyInput.value) - 1);
  });
  container.querySelector('#qty-plus-btn').addEventListener('click', () => {
    qtyInput.value = parseInt(qtyInput.value) + 1;
  });

  // Add to cart click
  container.querySelector('#detail-add-cart-btn').addEventListener('click', () => {
    const qty = parseInt(qtyInput.value);
    store.addToCart(product.id, qty);
    showToast(`${qty} ta mahsulot savatchaga qo'shildi!`);
  });

  // Buy now click
  container.querySelector('#detail-buy-now-btn').addEventListener('click', () => {
    const qty = parseInt(qtyInput.value);
    store.addToCart(product.id, qty);
    window.location.hash = '#/checkout';
  });
}

// ----------------------------------------------------
// 4. CART CONTROLLER
// ----------------------------------------------------
function renderCart(container) {
  const cart = store.getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="container page-section glass-panel">
        <div class="empty-cart-state">
          <div class="empty-cart-icon">🛒</div>
          <p class="empty-cart-text">Savatchangiz hozircha bo'sh!</p>
          <a href="#/products" class="btn btn-primary">Xarid qilishni boshlash</a>
        </div>
      </div>
    `;
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Check if promo was previously applied in session
  const activePromo = JSON.parse(sessionStorage.getItem('minishop_active_promo')) || null;
  let discountPercent = 0;
  let discountAmount = 0;
  let promoCode = '';

  if (activePromo) {
    const check = store.checkPromoCode(activePromo.code, subtotal);
    if (check.valid) {
      discountPercent = check.discountPercent;
      discountAmount = Math.round(subtotal * (discountPercent / 100));
      promoCode = check.code;
    } else {
      sessionStorage.removeItem('minishop_active_promo'); // Clear invalid promo
    }
  }

  const total = subtotal - discountAmount;

  container.innerHTML = `
    <div class="container page-section">
      <div class="section-header">
        <h1 class="section-title">Savatcha</h1>
      </div>

      <div class="cart-layout">
        <!-- Items List -->
        <div class="cart-items-list">
          ${cart.map(item => {
            const oldPriceHtml = item.oldPrice 
              ? `<span style="text-decoration: line-through; font-size:0.8rem; color:var(--text-muted); margin-right:5px;">${item.oldPrice.toLocaleString()} UZS</span>` 
              : '';
            return `
              <div class="cart-item" data-id="${item.productId}">
                <div class="cart-item-image">
                  <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                  <a href="#/product-detail?id=${item.productId}" class="cart-item-title">${item.name}</a>
                  <div class="cart-item-price">${oldPriceHtml}<span>${item.price.toLocaleString()} UZS</span></div>
                </div>
                <div class="cart-item-qty">
                  <button class="cart-item-qty-btn qty-minus" data-id="${item.productId}">-</button>
                  <input type="number" class="cart-item-qty-input" value="${item.quantity}" min="1" readonly>
                  <button class="cart-item-qty-btn qty-plus" data-id="${item.productId}">+</button>
                </div>
                <div class="cart-item-subtotal">${(item.price * item.quantity).toLocaleString()} UZS</div>
                <button class="cart-item-remove" data-id="${item.productId}">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Summary -->
        <div class="cart-summary">
          <h2 class="summary-title">Buyurtma Tafsiloti</h2>
          <div class="summary-row">
            <span>Tovarlar summasi:</span>
            <span>${subtotal.toLocaleString()} UZS</span>
          </div>
          <div class="summary-row discount" id="cart-summary-discount-row" style="display: ${discountAmount > 0 ? 'flex' : 'none'};">
            <span>Chegirma (${discountPercent}%):</span>
            <span>-${discountAmount.toLocaleString()} UZS</span>
          </div>
          <div class="summary-row">
            <span>Yetkazib berish:</span>
            <span style="color:var(--success-color);">Bepul</span>
          </div>
          <div class="summary-row total">
            <span>Jami summa:</span>
            <span>${total.toLocaleString()} UZS</span>
          </div>

          <!-- Promo code application -->
          <div class="promo-box">
            ${promoCode ? `
              <div class="promo-active-badge">
                <span>KOD: <strong>${promoCode}</strong> (${discountPercent}% chegirma)</span>
                <button class="promo-remove-btn" id="cart-remove-promo">&times;</button>
              </div>
            ` : `
              <div class="promo-form">
                <input type="text" class="promo-input" id="cart-promo-input" placeholder="Promo kod (masalan: PROMO10)">
                <button class="btn btn-secondary btn-sm" id="cart-apply-promo-btn" style="padding:10px 16px;">Kiritish</button>
              </div>
            `}
          </div>

          <a href="#/checkout" class="btn btn-primary btn-md">Rasmiylashtirishga o'tish</a>
        </div>
      </div>
    </div>
  `;

  // Bind cart action triggers
  container.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const current = cart.find(i => i.productId === id);
      if (current && current.quantity > 1) {
        store.updateCartQuantity(id, current.quantity - 1);
        renderCart(container);
      }
    });
  });

  container.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const current = cart.find(i => i.productId === id);
      if (current) {
        store.updateCartQuantity(id, current.quantity + 1);
        renderCart(container);
      }
    });
  });

  container.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const row = container.querySelector(`.cart-item[data-id="${id}"]`);
      if (row) {
        row.classList.add('removing');
        setTimeout(() => {
          store.removeFromCart(id);
          renderCart(container);
          showToast("Mahsulot savatchadan olib tashlandi!", "warning");
        }, 300);
      }
    });
  });

  // Promo code binders
  const applyPromoBtn = container.querySelector('#cart-apply-promo-btn');
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', () => {
      const promoInput = container.querySelector('#cart-promo-input');
      const val = promoInput.value.trim().toUpperCase();
      if (!val) {
        showToast("Iltimos promo kodni kiriting!", "warning");
        return;
      }
      const check = store.checkPromoCode(val, subtotal);
      if (check.valid) {
        sessionStorage.setItem('minishop_active_promo', JSON.stringify({ code: check.code, percent: check.discountPercent }));
        showToast("Promo-kod muvaffaqiyatli kiritildi!");
        renderCart(container);
      } else {
        showToast(check.message, "error");
      }
    });
  }

  const removePromoBtn = container.querySelector('#cart-remove-promo');
  if (removePromoBtn) {
    removePromoBtn.addEventListener('click', () => {
      sessionStorage.removeItem('minishop_active_promo');
      showToast("Promo-kod olib tashlandi!", "info");
      renderCart(container);
    });
  }
}

// ----------------------------------------------------
// 5. CHECKOUT CONTROLLER
// ----------------------------------------------------
function renderCheckout(container) {
  const cart = store.getCart();

  if (cart.length === 0) {
    window.location.hash = '#/cart';
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate promo discount if active
  const activePromo = JSON.parse(sessionStorage.getItem('minishop_active_promo')) || null;
  let discountAmount = 0;
  let promoCodeUsed = null;

  if (activePromo) {
    const check = store.checkPromoCode(activePromo.code, subtotal);
    if (check.valid) {
      discountAmount = Math.round(subtotal * (check.discountPercent / 100));
      promoCodeUsed = check.code;
    }
  }

  // Delivery options default values
  let shippingCost = 0;
  let deliveryMethod = 'standard';
  let paymentMethod = 'cash';

  const calculateFinalTotal = () => {
    return subtotal - discountAmount + shippingCost;
  };

  const updateSummaryCostUI = () => {
    const shipCostLabel = document.getElementById('checkout-shipping-cost-label');
    const finalTotalLabel = document.getElementById('checkout-final-total-label');
    if (shipCostLabel && finalTotalLabel) {
      shipCostLabel.textContent = shippingCost === 0 ? "Bepul" : `${shippingCost.toLocaleString()} UZS`;
      finalTotalLabel.textContent = `${calculateFinalTotal().toLocaleString()} UZS`;
    }
  };

  const currentUser = store.getCurrentUser() || {};

  container.innerHTML = `
    <div class="container page-section">
      <div class="section-header">
        <h1 class="section-title">Buyurtmani Rasmiylashtirish</h1>
      </div>

      <div class="checkout-layout">
        <!-- Left details form -->
        <div class="glass-panel">
          <form id="checkout-main-form">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Shaxsiy Ma'lumotlar</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="checkout-name">Ismingiz *</label>
                <input type="text" id="checkout-name" class="form-control" value="${currentUser.name || ''}" required>
              </div>
              <div class="form-group">
                <label for="checkout-surname">Familiyangiz *</label>
                <input type="text" id="checkout-surname" class="form-control" value="${currentUser.surname || ''}" required>
              </div>
            </div>

            <div class="form-group">
              <label for="checkout-phone">Telefon raqamingiz *</label>
              <input type="tel" id="checkout-phone" class="form-control" placeholder="+998901234567" value="${currentUser.phone || ''}" required>
            </div>

            <div class="form-group">
              <label for="checkout-address">Yetkazib berish manzili *</label>
              <textarea id="checkout-address" class="form-control" rows="3" placeholder="Shahar, Tuman, Ko'cha, Uy raqami" required>${currentUser.address || ''}</textarea>
            </div>

            <!-- Shipping methods selection -->
            <h3 style="font-family:var(--font-heading); margin-top:30px; margin-bottom:20px; color:#fff;">Yetkazib Berish Usuli (O'zbekiston bo'yicha)</h3>
            <div class="shipping-options">
              <div class="shipping-card active" data-method="standard" data-cost="0">
                <div class="shipping-icon">🚚</div>
                <div class="shipping-title">Standart</div>
                <div class="shipping-desc">Viloyatlar bo'ylab 3-5 kun. Toshkentda 24 soat ichida.</div>
                <div class="shipping-desc" style="color:var(--success-color); font-weight:700;">BEPUL</div>
              </div>
              <div class="shipping-card" data-method="express" data-cost="50000">
                <div class="shipping-icon">⚡</div>
                <div class="shipping-title">Tezkor</div>
                <div class="shipping-desc">Toshkent shahri ichida 3 soat ichida yetkaziladi.</div>
                <div class="shipping-desc" style="font-weight:700;">50,000 UZS</div>
              </div>
            </div>

            <!-- Payment methods selection -->
            <h3 style="font-family:var(--font-heading); margin-top:30px; margin-bottom:20px; color:#fff;">To'lov Usuli</h3>
            <div class="payment-methods">
              <div class="payment-card active" data-method="cash">
                <div class="payment-icon">💵</div>
                <div class="payment-title">Naqd Pul</div>
                <div class="payment-desc">Mahsulotni qo'lingizga olgandan keyin to'laysiz</div>
              </div>
              <div class="payment-card" data-method="click">
                <div class="payment-icon">💳</div>
                <div class="payment-title">Click.uz</div>
                <div class="payment-desc">Click orqali to'lov oynasiga yo'naltiriladi</div>
              </div>
              <div class="payment-card" data-method="payme">
                <div class="payment-icon">📱</div>
                <div class="payment-title">Payme</div>
                <div class="payment-desc">Payme orqali to'lov oynasiga yo'naltiriladi</div>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-md" style="width:100%; height:50px; margin-top:40px; font-size:1.1rem;">Buyurtmani Tasdiqlash</button>
          </form>
        </div>

        <!-- Right Summary panel -->
        <div class="cart-summary">
          <h2 class="summary-title">Buyurtma Tarkibi</h2>
          
          <div class="checkout-summary-list">
            ${cart.map(item => `
              <div class="checkout-summary-item">
                <span>${item.name} (x${item.quantity})</span>
                <strong>${(item.price * item.quantity).toLocaleString()} UZS</strong>
              </div>
            `).join('')}
          </div>

          <div style="margin-top:20px; padding-top:15px; border-top:1px solid rgba(255,255,255,0.05);">
            <div class="summary-row" style="font-size:0.85rem;">
              <span>Subtotal:</span>
              <span>${subtotal.toLocaleString()} UZS</span>
            </div>
            ${discountAmount > 0 ? `
              <div class="summary-row discount" style="font-size:0.85rem;">
                <span>Chegirma:</span>
                <span>-${discountAmount.toLocaleString()} UZS</span>
              </div>
            ` : ''}
            <div class="summary-row" style="font-size:0.85rem;">
              <span>Yetkazish xizmati:</span>
              <span id="checkout-shipping-cost-label">Bepul</span>
            </div>
            <div class="summary-row total" style="margin-top:10px; padding-top:10px; font-size:1.15rem;">
              <span>Jami Summa:</span>
              <span id="checkout-final-total-label">${calculateFinalTotal().toLocaleString()} UZS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind shipping select events
  const shippingCards = container.querySelectorAll('.shipping-card');
  shippingCards.forEach(card => {
    card.addEventListener('click', () => {
      shippingCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      deliveryMethod = card.dataset.method;
      shippingCost = parseFloat(card.dataset.cost);
      updateSummaryCostUI();
    });
  });

  // Bind payment select events
  const paymentCards = container.querySelectorAll('.payment-card');
  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      paymentCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      paymentMethod = card.dataset.method;
    });
  });

  // Handle order submit form
  const form = container.querySelector('#checkout-main-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = container.querySelector('#checkout-name').value.trim();
    const surname = container.querySelector('#checkout-surname').value.trim();
    const phone = container.querySelector('#checkout-phone').value.trim();
    const address = container.querySelector('#checkout-address').value.trim();

    if (!name || !surname || !phone || !address) {
      showToast("Iltimos, barcha majburiy maydonlarni to'ldiring!", "error");
      return;
    }

    const orderData = {
      name,
      surname,
      phone,
      address,
      deliveryMethod,
      paymentMethod,
      promoCode: promoCodeUsed,
      discountAmount,
      totalAmount: calculateFinalTotal()
    };

    // If Click/Payme selected, show mock loading modal before success
    if (paymentMethod === 'click' || paymentMethod === 'payme') {
      showModal({
        title: `${paymentMethod.toUpperCase()} to'lov tizimi`,
        content: `
          <div style="text-align:center; padding:10px 0;">
            <p>Siz <strong>${calculateFinalTotal().toLocaleString()} UZS</strong> to'lovni tasdiqlamoqchisiz.</p>
            <p style="font-size:0.8rem; color:var(--text-muted); margin-top:8px;">(Bu to'lov gateway tizimi integratsiyasi uchun demo-oyna hisoblanadi)</p>
          </div>
        `,
        confirmText: "To'lash",
        cancelText: "Bekor qilish",
        onConfirm: () => {
          finalizeOrder(orderData, container);
        }
      });
    } else {
      finalizeOrder(orderData, container);
    }
  });
}

function finalizeOrder(orderData, container) {
  const result = store.placeOrder(orderData);
  if (result.success) {
    // Clear promo state
    sessionStorage.removeItem('minishop_active_promo');

    // Render Success Page
    container.innerHTML = `
      <div class="container page-section">
        <div class="glass-panel success-card">
          <div class="success-icon-wrapper">✓</div>
          <h1 class="success-title">Buyurtmangiz Qabul Qilindi!</h1>
          <p class="success-desc">Hurmatli ${orderData.name}, buyurtmangiz muvaffaqiyatli qabul qilindi. Tez orada operatorimiz siz bilan bog'lanadi.</p>
          
          <div class="success-order-details">
            <div class="success-order-row">
              <span>Buyurtma raqami:</span>
              <strong>${result.orderId}</strong>
            </div>
            <div class="success-order-row">
              <span>Sana:</span>
              <strong>${new Date(result.order.date).toLocaleString()}</strong>
            </div>
            <div class="success-order-row">
              <span>Yetkazish manzili:</span>
              <strong>${orderData.address}</strong>
            </div>
            <div class="success-order-row">
              <span>To'lov usuli:</span>
              <strong style="text-transform: uppercase;">${orderData.paymentMethod}</strong>
            </div>
            <div class="success-order-row" style="border-top:1px dashed rgba(255,255,255,0.1); padding-top:15px; margin-top:5px;">
              <span style="font-size:1.05rem; color:#fff; font-weight:700;">Jami summa:</span>
              <strong style="font-size:1.15rem; color:var(--secondary-color);">${orderData.totalAmount.toLocaleString()} UZS</strong>
            </div>
          </div>

          <div class="success-actions">
            <a href="#/home" class="btn btn-primary">Bosh sahifaga qaytish</a>
            <a href="#/profile" class="btn btn-secondary">Buyurtmalarim ro'yxati</a>
          </div>
        </div>
      </div>
    `;
    showToast("Buyurtma rasmiylashtirildi!", "success");
  } else {
    showToast(result.message, "error");
  }
}

// ----------------------------------------------------
// 6. PROFILE / AUTH CONTROLLER
// ----------------------------------------------------
function renderProfile(container) {
  const currentUser = store.getCurrentUser();

  if (!currentUser) {
    renderAuthForm(container);
    return;
  }

  // User is logged in, show dashboard layout
  container.innerHTML = `
    <div class="container page-section">
      <div class="profile-layout">
        <!-- Sidebar Navigation -->
        <aside>
          <div class="profile-header-info">
            <div class="profile-avatar-large">${currentUser.name[0]}${currentUser.surname[0]}</div>
            <div class="profile-meta">
              <h2>${currentUser.name} ${currentUser.surname}</h2>
              <span>Foydalanuvchi</span>
            </div>
          </div>

          <ul class="profile-nav">
            <li class="profile-nav-item active" data-tab="profile-details-section">Shaxsiy ma'lumotlar</li>
            <li class="profile-nav-item" data-tab="profile-orders-section">Buyurtmalar tarixi</li>
            <li class="profile-nav-item" data-tab="profile-wishlist-section">Sevimli tovarlar</li>
            <li class="profile-nav-item" data-tab="profile-password-section">Parolni o'zgartirish</li>
            <li class="profile-nav-item logout-item" id="profile-logout-btn">Chiqish</li>
          </ul>
        </aside>

        <!-- Main Workspace -->
        <main class="glass-panel">
          
          <!-- Tab 1: Shaxsiy ma'lumotlar -->
          <div class="profile-section active" id="profile-details-section">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Shaxsiy Ma'lumotlarni Tahrirlash</h3>
            <form id="profile-update-form">
              <div class="form-row">
                <div class="form-group">
                  <label for="profile-name">Ism *</label>
                  <input type="text" id="profile-name" class="form-control" value="${currentUser.name}" required>
                </div>
                <div class="form-group">
                  <label for="profile-surname">Familiya *</label>
                  <input type="text" id="profile-surname" class="form-control" value="${currentUser.surname}" required>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="profile-email">Elektron pochta (O'zgartirib bo'lmaydi)</label>
                  <input type="email" id="profile-email" class="form-control" value="${currentUser.email}" readonly style="opacity:0.6;">
                </div>
                <div class="form-group">
                  <label for="profile-phone">Telefon raqam *</label>
                  <input type="tel" id="profile-phone" class="form-control" value="${currentUser.phone}" required>
                </div>
              </div>
              <div class="form-group">
                <label for="profile-address">Yetkazib berish manzili</label>
                <textarea id="profile-address" class="form-control" rows="3">${currentUser.address || ''}</textarea>
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">Ma'lumotlarni saqlash</button>
            </form>
          </div>

          <!-- Tab 2: Buyurtmalar tarixi -->
          <div class="profile-section" id="profile-orders-section">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Mening Buyurtmalarim</h3>
            <div class="orders-list" id="profile-orders-list">
              <!-- Dynamically populated orders -->
            </div>
          </div>

          <!-- Tab 3: Sevimli tovarlar -->
          <div class="profile-section" id="profile-wishlist-section">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Sevimlilar (Wishlist)</h3>
            <div class="wishlist-grid" id="profile-wishlist-grid">
              <!-- Dynamically populated favorites -->
            </div>
          </div>

          <!-- Tab 4: Parolni o'zgartirish -->
          <div class="profile-section" id="profile-password-section">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Parolni Yangilash</h3>
            <form id="profile-password-form">
              <div class="form-group">
                <label for="profile-old-pwd">Hozirgi parol *</label>
                <input type="password" id="profile-old-pwd" class="form-control" required>
              </div>
              <div class="form-group">
                <label for="profile-new-pwd">Yangi parol *</label>
                <input type="password" id="profile-new-pwd" class="form-control" minlength="6" required>
              </div>
              <div class="form-group">
                <label for="profile-new-pwd-confirm">Yangi parolni tasdiqlang *</label>
                <input type="password" id="profile-new-pwd-confirm" class="form-control" minlength="6" required>
              </div>
              <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">Parolni o'zgartirish</button>
            </form>
          </div>

        </main>
      </div>
    </div>
  `;

  // Bind profile tabs selection
  const navItems = container.querySelectorAll('.profile-nav-item:not(.logout-item)');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const targetSectionId = item.dataset.tab;
      container.querySelectorAll('.profile-section').forEach(s => s.classList.remove('active'));
      const targetSec = container.querySelector(`#${targetSectionId}`);
      if (targetSec) targetSec.classList.add('active');

      // Populate tab content lazily
      if (targetSectionId === 'profile-orders-section') {
        populateProfileOrders();
      } else if (targetSectionId === 'profile-wishlist-section') {
        populateProfileWishlist();
      }
    });
  });

  // Save profile information form submit
  const profileForm = container.querySelector('#profile-update-form');
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#profile-name').value.trim();
    const surname = container.querySelector('#profile-surname').value.trim();
    const phone = container.querySelector('#profile-phone').value.trim();
    const address = container.querySelector('#profile-address').value.trim();

    store.updateProfile({ name, surname, phone, address });
    showToast("Profil ma'lumotlari muvaffaqiyatli yangilandi!");
    renderProfile(container);
  });

  // Change password form submit
  const pwdForm = container.querySelector('#profile-password-form');
  pwdForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const oldP = container.querySelector('#profile-old-pwd').value;
    const newP = container.querySelector('#profile-new-pwd').value;
    const newPConf = container.querySelector('#profile-new-pwd-confirm').value;

    if (newP !== newPConf) {
      showToast("Yangi parollar mos kelmadi!", "error");
      return;
    }

    const res = store.changePassword(oldP, newP);
    if (res.success) {
      showToast(res.message);
      pwdForm.reset();
    } else {
      showToast(res.message, "error");
    }
  });

  // Logout click
  container.querySelector('#profile-logout-btn').addEventListener('click', () => {
    showModal({
      title: "Chiqish",
      content: "Tizimdan chiqmoqchiligingizni tasdiqlaysizmi?",
      onConfirm: () => {
        store.logout();
        showToast("Tizimdan chiqdingiz", "info");
        window.location.hash = '#/home';
      }
    });
  });
}

function renderAuthForm(container) {
  container.innerHTML = `
    <div class="container page-section">
      <div class="auth-wrapper glass-panel">
        
        <!-- Tabs -->
        <div class="auth-tabs">
          <button class="auth-tab-btn active" id="auth-tab-login">Kirish</button>
          <button class="auth-tab-btn" id="auth-tab-register">Ro'yxatdan o'tish</button>
        </div>

        <!-- Login Form -->
        <div class="auth-form-container" id="login-form-container">
          <form id="login-main-form">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff; font-size:1.5rem;">Hisobga Kirish</h3>
            <div class="form-group">
              <label for="login-email">Elektron pochta *</label>
              <input type="email" id="login-email" class="form-control" placeholder="example@minishop.uz" required>
            </div>
            <div class="form-group">
              <label for="login-pwd">Parol *</label>
              <input type="password" id="login-pwd" class="form-control" placeholder="******" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:10px;">Tizimga kirish</button>
          </form>
          <div class="auth-footer">
            Demo testlar uchun admin akkaunt:<br><strong>admin@minishop.uz</strong> / Parol: <strong>admin123</strong>
          </div>
        </div>

        <!-- Register Form -->
        <div class="auth-form-container" id="register-form-container" style="display:none;">
          <form id="register-main-form">
            <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff; font-size:1.5rem;">Yangi Hisob Ochish</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="reg-name">Ismingiz *</label>
                <input type="text" id="reg-name" class="form-control" placeholder="Kamron" required>
              </div>
              <div class="form-group">
                <label for="reg-surname">Familiyangiz *</label>
                <input type="text" id="reg-surname" class="form-control" placeholder="Karimov" required>
              </div>
            </div>

            <div class="form-group">
              <label for="reg-email">Elektron pochta *</label>
              <input type="email" id="reg-email" class="form-control" placeholder="kamron@gmail.com" required>
            </div>

            <div class="form-group">
              <label for="reg-phone">Telefon raqam *</label>
              <input type="tel" id="reg-phone" class="form-control" placeholder="+998997654321" required>
            </div>

            <div class="form-group">
              <label for="reg-pwd">Parol (minimal 6 ta belgi) *</label>
              <input type="password" id="reg-pwd" class="form-control" minlength="6" placeholder="******" required>
            </div>

            <button type="submit" class="btn btn-accent" style="width:100%; margin-top:10px; color:#0b0e17;">Ro'yxatdan o'tish</button>
          </form>
        </div>

      </div>
    </div>
  `;

  const btnLoginTab = container.querySelector('#auth-tab-login');
  const btnRegTab = container.querySelector('#auth-tab-register');
  const loginFormDiv = container.querySelector('#login-form-container');
  const regFormDiv = container.querySelector('#register-form-container');

  btnLoginTab.addEventListener('click', () => {
    btnLoginTab.classList.add('active');
    btnRegTab.classList.remove('active');
    loginFormDiv.style.display = 'block';
    regFormDiv.style.display = 'none';
  });

  btnRegTab.addEventListener('click', () => {
    btnRegTab.classList.add('active');
    btnLoginTab.classList.remove('active');
    regFormDiv.style.display = 'block';
    loginFormDiv.style.display = 'none';
  });

  // Login handler
  container.querySelector('#login-main-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = container.querySelector('#login-email').value.trim();
    const pwd = container.querySelector('#login-pwd').value;

    const res = store.login(email, pwd);
    if (res.success) {
      showToast(`Xush kelibsiz, ${res.user.name}!`);
      // Redirect based on role
      if (res.user.role === 'admin') {
        window.location.hash = '#/admin';
      } else {
        renderProfile(container);
      }
    } else {
      showToast(res.message, "error");
    }
  });

  // Register handler
  container.querySelector('#register-main-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#reg-name').value.trim();
    const surname = container.querySelector('#reg-surname').value.trim();
    const email = container.querySelector('#reg-email').value.trim();
    const phone = container.querySelector('#reg-phone').value.trim();
    const password = container.querySelector('#reg-pwd').value;

    const res = store.register({ name, surname, email, phone, password });
    if (res.success) {
      showToast("Muvaffaqiyatli ro'yxatdan o'tdingiz!");
      renderProfile(container);
    } else {
      showToast(res.message, "error");
    }
  });
}

function populateProfileOrders() {
  const ordersListDiv = document.getElementById('profile-orders-list');
  if (!ordersListDiv) return;

  const orders = store.getUserOrders();

  if (orders.length === 0) {
    ordersListDiv.innerHTML = `<p style="color:var(--text-secondary); text-align:center; padding: 20px 0;">Sizda hali buyurtmalar mavjud emas.</p>`;
    return;
  }

  ordersListDiv.innerHTML = orders.reverse().map(order => `
    <div class="order-accordion-card" data-id="${order.id}">
      <div class="order-header-trigger">
        <div class="order-info-group">
          <span class="order-num">${order.id}</span>
          <span class="order-date">${new Date(order.date).toLocaleDateString()} ${new Date(order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
        <span class="status-badge status-${order.status}">${order.status}</span>
        <span class="order-summary-price">${order.totalAmount.toLocaleString()} UZS</span>
        <span class="accordion-arrow">&#9662;</span>
      </div>
      <div class="order-body-content">
        <div class="order-body-inner">
          <div class="order-products-table">
            ${order.items.map(item => `
              <div class="order-product-row">
                <span class="order-prod-name"><span>${item.name}</span> x${item.quantity}</span>
                <span class="order-prod-price">${(item.price * item.quantity).toLocaleString()} UZS</span>
              </div>
            `).join('')}
          </div>
          <div class="order-details-summary">
            <div>
              <p><strong>Yetkazish manzili:</strong> ${order.address}</p>
              <p><strong>Telefon:</strong> ${order.phone}</p>
            </div>
            <div>
              <p><strong>To'lov usuli:</strong> ${order.paymentMethod.toUpperCase()}</p>
              <p><strong>Yetkazish turi:</strong> ${order.deliveryMethod === 'express' ? 'Tezkor (3 soat ichida)' : 'Standart'}</p>
              ${order.promoUsed ? `<p><strong>Foydalanilgan promo:</strong> ${order.promoUsed} (-${order.discountAmount.toLocaleString()} UZS)</p>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Accordion events
  document.querySelectorAll('.order-header-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.order-accordion-card');
      card.classList.toggle('expanded');
    });
  });
}

function populateProfileWishlist() {
  const wishlistGrid = document.getElementById('profile-wishlist-grid');
  if (!wishlistGrid) return;

  const wishlistIds = store.getWishlist();
  
  if (wishlistIds.length === 0) {
    wishlistGrid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 30px 0; color:var(--text-secondary);">Sevimli tovarlaringiz hozircha mavjud emas.</div>`;
    return;
  }

  const products = store.getProducts().filter(p => wishlistIds.includes(p.id));
  wishlistGrid.innerHTML = products.map(p => renderProductCard(p)).join('');
}

// ----------------------------------------------------
// 7. ADMINISTRATOR PANEL CONTROLLER
// ----------------------------------------------------
let activeAdminTab = 'dashboard';

function renderAdmin(container) {
  const currentUser = store.getCurrentUser();

  if (!currentUser || currentUser.role !== 'admin') {
    container.innerHTML = `
      <div class="container page-section glass-panel" style="text-align:center;">
        <h2 style="color:var(--danger-color);">Kirish Taqiqlanadi!</h2>
        <p style="margin:20px 0; color:var(--text-secondary);">Ushbu sahifa faqat administratorlar uchun mo'ljallangan.</p>
        <a href="#/profile" class="btn btn-primary">Kirish sahifasiga o'tish</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="container page-section">
      <div class="section-header">
        <h1 class="section-title">Administrator boshqaruv paneli</h1>
        <button class="btn btn-secondary btn-sm" id="admin-logout-btn">Chiqish</button>
      </div>

      <!-- Admin Tab Navigation Links -->
      <div class="admin-tabs">
        <button class="admin-tab-btn ${activeAdminTab === 'dashboard' ? 'active' : ''}" data-admin-tab="dashboard">Dashboard</button>
        <button class="admin-tab-btn ${activeAdminTab === 'products' ? 'active' : ''}" data-admin-tab="products">Tovarlar boshqaruvi</button>
        <button class="admin-tab-btn ${activeAdminTab === 'orders' ? 'active' : ''}" data-admin-tab="orders">Buyurtmalar boshqaruvi</button>
        <button class="admin-tab-btn ${activeAdminTab === 'users' ? 'active' : ''}" data-admin-tab="users">Foydalanuvchilar</button>
      </div>

      <!-- Content panels container -->
      <div class="admin-content-wrapper" id="admin-active-panel">
        <!-- Dynamilc workspace tabs populate here -->
      </div>
    </div>
  `;

  // Bind tab links
  container.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeAdminTab = btn.dataset.adminTab;
      loadAdminTabContent();
    });
  });

  // Admin Logout Binder
  container.querySelector('#admin-logout-btn').addEventListener('click', () => {
    store.logout();
    showToast("Tizimdan chiqdingiz", "info");
    window.location.hash = '#/home';
  });

  loadAdminTabContent();
}

function loadAdminTabContent() {
  const activePanel = document.getElementById('admin-active-panel');
  if (!activePanel) return;

  if (activeAdminTab === 'dashboard') {
    renderAdminDashboard(activePanel);
  } else if (activeAdminTab === 'products') {
    renderAdminProductsManager(activePanel);
  } else if (activeAdminTab === 'orders') {
    renderAdminOrdersManager(activePanel);
  } else if (activeAdminTab === 'users') {
    renderAdminUsersManager(activePanel);
  }
}

function renderAdminDashboard(panel) {
  const stats = store.getAdminStats();

  // Calculate percentage of category sales
  const maxSalesVal = Math.max(...Object.values(stats.salesByCategory), 1);

  panel.innerHTML = `
    <div class="admin-stats-grid">
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Bugungi Buyurtmalar</span>
          <span class="stat-number">${stats.todayOrdersCount} ta</span>
        </div>
        <div class="stat-icon-wrapper">📦</div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Bugungi Savdo</span>
          <span class="stat-number">${stats.todaySales.toLocaleString()} UZS</span>
        </div>
        <div class="stat-icon-wrapper">💰</div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Jami Savdo</span>
          <span class="stat-number">${stats.totalSales.toLocaleString()} UZS</span>
        </div>
        <div class="stat-icon-wrapper">💎</div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <span class="stat-label">Foydalanuvchilar</span>
          <span class="stat-number">${stats.usersCount} ta</span>
        </div>
        <div class="stat-icon-wrapper">👥</div>
      </div>
    </div>

    <div class="admin-charts-section">
      <div class="glass-panel">
        <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Kategoriyalar bo'yicha savdo</h3>
        <div class="progress-list">
          ${['laptops', 'monitors', 'accessories'].map(cat => {
            const catSales = stats.salesByCategory[cat] || 0;
            const percent = Math.round((catSales / maxSalesVal) * 100);
            return `
              <div class="progress-item">
                <div class="progress-label">
                  <span style="text-transform: capitalize;">${cat === 'laptops' ? 'Noutbuklar' : cat === 'monitors' ? 'Monitorlar' : 'Aksessuarlar'}</span>
                  <span>${catSales.toLocaleString()} UZS (${percent}%)</span>
                </div>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: ${percent}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="glass-panel">
        <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Tizim haqida</h3>
        <p style="color:var(--text-secondary); margin-bottom:12px; font-size:0.95rem;">Ushbu panel savdo statistikasini tahlil qilish uchun qulay. Dastlabki ma'lumotlar bilan boyitilgan ushbu model yordamida tovarlar, sotuv hajmi va foydalanuvchilar faolligini kuzatish mumkin.</p>
        <div style="font-size:0.9rem; color:var(--text-secondary);">
          <p>🔧 Noutbuklar soni: <strong>${stats.productsCount} ta</strong></p>
          <p>📝 Buyurtmalar jami soni: <strong>${stats.totalOrdersCount} ta</strong></p>
        </div>
      </div>
    </div>
  `;
}

function renderAdminProductsManager(panel) {
  const products = store.getProducts();

  panel.innerHTML = `
    <div class="glass-panel">
      <div class="section-header" style="margin-bottom:20px;">
        <h3 style="font-family:var(--font-heading); color:#fff;">Mahsulotlar Ro'yxati</h3>
        <button class="btn btn-primary btn-sm" id="admin-add-product-btn">+ Yangi Tovar Qo'shish</button>
      </div>

      <div class="custom-table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Rasm</th>
              <th>Nomi</th>
              <th>Kategoriya</th>
              <th>Narxi</th>
              <th>Reyting</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td><img class="admin-table-img" src="${p.images[0]}" alt="${p.name}"></td>
                <td style="font-weight:600; color:#fff;">${p.name}</td>
                <td><span style="text-transform:uppercase; font-size:0.8rem; color:var(--secondary-color);">${p.category}</span></td>
                <td>${p.price.toLocaleString()} UZS</td>
                <td>⭐ ${p.rating}</td>
                <td>
                  <div class="admin-actions">
                    <button class="btn btn-secondary btn-sm edit-prod-btn" data-id="${p.id}" style="padding:6px 12px; font-size:0.8rem;">Tahrirlash</button>
                    <button class="btn btn-danger btn-sm delete-prod-btn" data-id="${p.id}" style="padding:6px 12px; font-size:0.8rem;">O'chirish</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Bind CRUD buttons
  panel.querySelector('#admin-add-product-btn').addEventListener('click', () => {
    showProductFormModal();
  });

  panel.querySelectorAll('.edit-prod-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showProductFormModal(btn.dataset.id);
    });
  });

  panel.querySelectorAll('.delete-prod-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      showModal({
        title: "Tovarni o'chirish",
        content: `Ushbu tovarni o'chirishga aminmisiz?`,
        onConfirm: () => {
          store.deleteProduct(id);
          showToast("Tovar o'chirildi", "warning");
          loadAdminTabContent();
        }
      });
    });
  });
}

function showProductFormModal(productId = null) {
  const isEdit = productId !== null;
  const product = isEdit ? store.getProductById(productId) : null;
  tempAdminSpecs = isEdit ? Object.entries(product.specs) : [];

  const updateSpecsListUI = () => {
    const listDiv = document.getElementById('modal-specs-list');
    if (listDiv) {
      if (tempAdminSpecs.length === 0) {
        listDiv.innerHTML = `<div style="text-align:center; font-size:0.8rem; color:var(--text-muted);">Xususiyatlar kiritilmagan</div>`;
      } else {
        listDiv.innerHTML = tempAdminSpecs.map(([k, v], idx) => `
          <div class="spec-list-item">
            <span>${k}: <strong>${v}</strong></span>
            <button type="button" class="remove-spec-btn" data-idx="${idx}">&times;</button>
          </div>
        `).join('');
        // Bind removal buttons inside specs
        listDiv.querySelectorAll('.remove-spec-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx);
            tempAdminSpecs.splice(idx, 1);
            updateSpecsListUI();
          });
        });
      }
    }
  };

  const modalBodyHTML = `
    <form id="admin-product-form" style="max-height: 480px; overflow-y: auto; padding-right:10px;">
      <div class="form-group">
        <label for="form-p-name">Tovar nomi *</label>
        <input type="text" id="form-p-name" class="form-control" value="${isEdit ? product.name : ''}" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="form-p-cat">Kategoriya *</label>
          <select id="form-p-cat" class="form-control" required>
            <option value="laptops" ${isEdit && product.category === 'laptops' ? 'selected' : ''}>Noutbuklar</option>
            <option value="monitors" ${isEdit && product.category === 'monitors' ? 'selected' : ''}>Monitorlar</option>
            <option value="accessories" ${isEdit && product.category === 'accessories' ? 'selected' : ''}>Aksessuarlar</option>
          </select>
        </div>
        <div class="form-group">
          <label for="form-p-price">Narxi (UZS) *</label>
          <input type="number" id="form-p-price" class="form-control" value="${isEdit ? product.price : ''}" required>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="form-p-oldprice">Eski narx (Chegirma uchun - ixtiyoriy)</label>
          <input type="number" id="form-p-oldprice" class="form-control" value="${isEdit && product.oldPrice ? product.oldPrice : ''}">
        </div>
        <div class="form-group">
          <label for="form-p-rating">Reyting (ixtiyoriy)</label>
          <input type="number" id="form-p-rating" class="form-control" step="0.1" min="1" max="5" value="${isEdit ? product.rating : '4.5'}">
        </div>
      </div>

      <div class="form-group">
        <label for="form-p-desc">Tavsif *</label>
        <textarea id="form-p-desc" class="form-control" rows="3" required>${isEdit ? product.description : ''}</textarea>
      </div>

      <!-- Specifications dynamic section -->
      <h4 style="margin-top:20px; margin-bottom:10px; font-family:var(--font-heading); color:#fff; font-size:0.95rem;">Texnik xususiyatlar</h4>
      <div class="product-spec-list" id="modal-specs-list">
        <!-- Specs list will display here -->
      </div>
      
      <div class="product-spec-input-row">
        <input type="text" id="spec-key-input" class="form-control" placeholder="Kalit (masalan: RAM)" style="padding: 8px 12px; font-size:0.85rem;">
        <input type="text" id="spec-val-input" class="form-control" placeholder="Qiymat (masalan: 16 GB)" style="padding: 8px 12px; font-size:0.85rem;">
        <button type="button" class="btn btn-secondary btn-sm" id="add-spec-btn-action" style="padding:8px 16px;">Qo'shish</button>
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? "Tovarni Tahrirlash" : "Yangi Tovar Qo'shish",
    content: modalBodyHTML,
    confirmText: isEdit ? "Saqlash" : "Qo'shish",
    onConfirm: () => {
      const name = document.getElementById('form-p-name').value.trim();
      const category = document.getElementById('form-p-cat').value;
      const price = parseFloat(document.getElementById('form-p-price').value);
      const oldPriceVal = document.getElementById('form-p-oldprice').value;
      const oldPrice = oldPriceVal !== '' ? parseFloat(oldPriceVal) : null;
      const rating = parseFloat(document.getElementById('form-p-rating').value || '4.5');
      const description = document.getElementById('form-p-desc').value.trim();

      if (!name || !price || !description) {
        showToast("Ma'lumotlar to'liq emas!", "error");
        return;
      }

      // Calculate discount percentage automatically if old price exists
      let discount = 0;
      if (oldPrice && oldPrice > price) {
        discount = Math.round(((oldPrice - price) / oldPrice) * 100);
      }

      const specsObj = {};
      tempAdminSpecs.forEach(([k, v]) => {
        specsObj[k] = v;
      });

      const payload = {
        name,
        category,
        price,
        oldPrice,
        discount,
        rating,
        description,
        specs: specsObj,
        newArrival: !isEdit // Sets newArrival if new
      };

      if (isEdit) {
        payload.id = product.id;
        payload.images = product.images; // Keep images
        store.updateProduct(payload);
        showToast("Mahsulot yangilandi!");
      } else {
        // Fallback placeholder images
        payload.images = [
          `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23131520"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23ffffff" font-family="Outfit" font-size="36">${category.toUpperCase()}</text></svg>`
        ];
        store.addProduct(payload);
        showToast("Mahsulot muvaffaqiyatli qo'shildi!");
      }

      loadAdminTabContent();
    }
  });

  // Action listeners inside modal (after rendering in DOM)
  // Ensure we populate the active specs list
  updateSpecsListUI();

  // Add Spec Button Binder
  const specKeyInput = document.getElementById('spec-key-input');
  const specValInput = document.getElementById('spec-val-input');
  const addSpecBtn = document.getElementById('add-spec-btn-action');
  
  if (addSpecBtn) {
    addSpecBtn.addEventListener('click', () => {
      const k = specKeyInput.value.trim();
      const v = specValInput.value.trim();
      if (k && v) {
        tempAdminSpecs.push([k, v]);
        specKeyInput.value = '';
        specValInput.value = '';
        updateSpecsListUI();
      } else {
        showToast("Xususiyat kalit va qiymatini to'ldiring!", "warning");
      }
    });
  }
}

function renderAdminOrdersManager(panel) {
  const orders = store.getOrders();

  panel.innerHTML = `
    <div class="glass-panel">
      <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Buyurtmalar Boshqaruvi</h3>
      <div class="custom-table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Mijoz</th>
              <th>Sana</th>
              <th>Summa</th>
              <th>Holati</th>
              <th>Amal (Status)</th>
            </tr>
          </thead>
          <tbody>
            ${orders.reverse().map(o => `
              <tr>
                <td style="font-weight:700; color:#fff;">${o.id}</td>
                <td>
                  <div style="font-weight:600;">${o.userName}</div>
                  <div style="font-size:0.8rem; color:var(--text-secondary);">${o.phone}</div>
                </td>
                <td style="font-size:0.85rem;">${new Date(o.date).toLocaleDateString()}</td>
                <td style="font-weight:700; color:#fff;">${o.totalAmount.toLocaleString()} UZS</td>
                <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                <td>
                  <select class="admin-status-select" data-id="${o.id}">
                    <option value="yangi" ${o.status === 'yangi' ? 'selected' : ''}>Yangi</option>
                    <option value="tasdiqlangan" ${o.status === 'tasdiqlangan' ? 'selected' : ''}>Tasdiqlangan</option>
                    <option value="jo'natilgan" ${o.status === 'jo\'natilgan' ? 'selected' : ''}>Jo'natilgan</option>
                    <option value="yetkazilgan" ${o.status === 'yetkazilgan' ? 'selected' : ''}>Yetkazilgan</option>
                    <option value="bekor qilingan" ${o.status === 'bekor qilingan' ? 'selected' : ''}>Bekor qilingan</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Bind change order status
  panel.querySelectorAll('.admin-status-select').forEach(select => {
    select.addEventListener('change', (e) => {
      const id = select.dataset.id;
      const status = e.target.value;
      store.updateOrderStatus(id, status);
      showToast(`Buyurtma statusi "${status}" ga o'zgartirildi!`);
      loadAdminTabContent();
    });
  });
}

function renderAdminUsersManager(panel) {
  const users = store.getUsers().filter(u => u.role !== 'admin'); // Hide admins

  panel.innerHTML = `
    <div class="glass-panel">
      <h3 style="font-family:var(--font-heading); margin-bottom:20px; color:#fff;">Foydalanuvchilar Ro'yxati</h3>
      <div class="custom-table-wrapper">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Foydalanuvchi</th>
              <th>Email</th>
              <th>Telefon</th>
              <th>Manzil</th>
              <th>Rol</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td style="font-weight:600; color:#fff;">${u.name} ${u.surname}</td>
                <td>${u.email}</td>
                <td>${u.phone}</td>
                <td>${u.address || `<em style="color:var(--text-muted);">Kiritilmagan</em>`}</td>
                <td><span style="text-transform:uppercase; font-size:0.75rem; font-weight:700; color:var(--success-color);">${u.role}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
