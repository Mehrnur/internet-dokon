import { store } from './store.js';

// Render rating stars as HTML string
export function renderRatingStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  let starsHtml = '';
  
  for (let i = 0; i < fullStars; i++) {
    starsHtml += `<i class="star-icon full">★</i>`;
  }
  if (hasHalf) {
    starsHtml += `<i class="star-icon half">★</i>`;
  }
  for (let i = 0; i < emptyStars; i++) {
    starsHtml += `<i class="star-icon empty">☆</i>`;
  }

  return `<div class="rating-stars" title="Reyting: ${rating}/5">${starsHtml} <span class="rating-value">${rating}</span></div>`;
}

// Render product card
export function renderProductCard(product) {
  const isInWishlist = store.isInWishlist(product.id);
  const discountTag = product.discount 
    ? `<span class="product-badge discount">-${product.discount}% Chegirma</span>` 
    : '';
  
  const oldPriceHtml = product.oldPrice 
    ? `<span class="product-old-price">${product.oldPrice.toLocaleString()} UZS</span>` 
    : '';

  const isNew = product.newArrival ? `<span class="product-badge new">Yangi</span>` : '';

  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image-container">
        ${isNew}
        ${discountTag}
        <button class="wishlist-btn ${isInWishlist ? 'active' : ''}" data-id="${product.id}" aria-label="Sevimlilarga qo'shish">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.41,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.59,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z"/>
          </svg>
        </button>
        <img class="product-card-img" src="${product.images[0]}" alt="${product.name}" loading="lazy">
        <div class="product-card-overlay">
          <button class="btn btn-primary btn-sm view-detail-btn" data-id="${product.id}">Batafsil ko'rish</button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-cat">${product.category.toUpperCase()}</span>
        <h3 class="product-title" data-id="${product.id}">${product.name}</h3>
        ${renderRatingStars(product.rating)}
        <div class="product-price-row">
          <div class="price-container">
            ${oldPriceHtml}
            <span class="product-price">${product.price.toLocaleString()} UZS</span>
          </div>
          <button class="cart-add-btn" data-id="${product.id}" aria-label="Savatga qo'shish">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Show standard Toast notification
export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast-message toast-${type}`;
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '❌';
  if (type === 'warning') icon = '⚠️';

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-text">${message}</span>
  `;

  container.appendChild(toast);

  // Trigger animation after adding to DOM
  setTimeout(() => toast.classList.add('show'), 10);

  // Remove toast after 3.5 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400); // match transition duration
  }, 3500);
}

// Show custom confirmation Modal
export function showModal({ title, content, confirmText = 'Ha', cancelText = 'Yo\'q', onConfirm }) {
  const modalContainer = document.createElement('div');
  modalContainer.className = 'custom-modal-backdrop';

  modalContainer.innerHTML = `
    <div class="custom-modal-content">
      <div class="custom-modal-header">
        <h3>${title}</h3>
        <button class="close-modal-btn">&times;</button>
      </div>
      <div class="custom-modal-body">
        ${content}
      </div>
      <div class="custom-modal-footer">
        <button class="btn btn-secondary cancel-btn">${cancelText}</button>
        <button class="btn btn-primary confirm-btn">${confirmText}</button>
      </div>
    </div>
  `;

  document.body.appendChild(modalContainer);

  const closeModal = () => {
    modalContainer.classList.add('hide');
    setTimeout(() => modalContainer.remove(), 300);
  };

  modalContainer.querySelector('.close-modal-btn').addEventListener('click', closeModal);
  modalContainer.querySelector('.cancel-btn').addEventListener('click', closeModal);
  
  modalContainer.querySelector('.confirm-btn').addEventListener('click', () => {
    if (typeof onConfirm === 'function') {
      onConfirm();
    }
    closeModal();
  });

  // Simple click outside to close
  modalContainer.addEventListener('click', (e) => {
    if (e.target === modalContainer) {
      closeModal();
    }
  });

  // Focus confirm button
  setTimeout(() => {
    modalContainer.querySelector('.confirm-btn').focus();
  }, 100);
}
