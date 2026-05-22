import { initialProducts, initialUsers, initialPromoCodes, initialOrders } from './mockData.js';

// Initialize LocalStorage if not already set
const initStorage = (key, defaultData) => {
  if (!localStorage.getItem(key)) {
    localStorage.setItem(key, JSON.stringify(defaultData));
  }
};

initStorage('minishop_products', initialProducts);
initStorage('minishop_users', initialUsers);
initStorage('minishop_promo_codes', initialPromoCodes);
initStorage('minishop_orders', initialOrders);
initStorage('minishop_cart', []);
initStorage('minishop_current_user', null); // Stores logged-in user object or null

export const store = {
  // --- Products ---
  getProducts() {
    return JSON.parse(localStorage.getItem('minishop_products'));
  },

  getProductById(id) {
    return this.getProducts().find(p => p.id === id);
  },

  saveProducts(products) {
    localStorage.setItem('minishop_products', JSON.stringify(products));
    // Trigger storage event for custom listeners if needed
    window.dispatchEvent(new Event('minishop_products_updated'));
  },

  addProduct(product) {
    const products = this.getProducts();
    // Generate simple ID if not present
    if (!product.id) {
      product.id = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    }
    products.push(product);
    this.saveProducts(products);
    return product;
  },

  updateProduct(updatedProduct) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedProduct };
      this.saveProducts(products);
      return true;
    }
    return false;
  },

  deleteProduct(id) {
    let products = this.getProducts();
    products = products.filter(p => p.id !== id);
    this.saveProducts(products);
    return true;
  },

  // --- Auth & Users ---
  getUsers() {
    return JSON.parse(localStorage.getItem('minishop_users'));
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('minishop_current_user'));
  },

  saveCurrentUser(user) {
    localStorage.setItem('minishop_current_user', JSON.stringify(user));
    // Sync back to users list
    if (user) {
      const users = this.getUsers();
      const idx = users.findIndex(u => u.id === user.id);
      if (idx !== -1) {
        users[idx] = user;
        localStorage.setItem('minishop_users', JSON.stringify(users));
      }
    }
    window.dispatchEvent(new Event('minishop_auth_changed'));
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      this.saveCurrentUser(user);
      // Migrate guest cart to user cart if necessary
      return { success: true, user };
    }
    return { success: false, message: "Email yoki parol xato!" };
  },

  register(userData) {
    const users = this.getUsers();
    const exists = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (exists) {
      return { success: false, message: "Ushbu email bilan allaqachon ro'yxatdan o'tilgan!" };
    }

    const newUser = {
      id: 'usr-' + Date.now(),
      name: userData.name,
      surname: userData.surname,
      email: userData.email,
      phone: userData.phone,
      address: userData.address || '',
      password: userData.password,
      role: 'user',
      wishlist: []
    };

    users.push(newUser);
    localStorage.setItem('minishop_users', JSON.stringify(users));
    this.saveCurrentUser(newUser);
    return { success: true, user: newUser };
  },

  logout() {
    localStorage.setItem('minishop_current_user', 'null');
    window.dispatchEvent(new Event('minishop_auth_changed'));
  },

  updateProfile(profileData) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return false;

    const updated = { ...currentUser, ...profileData };
    this.saveCurrentUser(updated);
    return true;
  },

  changePassword(oldPassword, newPassword) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return { success: false, message: "Tizimga kirmagansiz!" };
    if (currentUser.password !== oldPassword) {
      return { success: false, message: "Eski parol noto'g'ri!" };
    }
    currentUser.password = newPassword;
    this.saveCurrentUser(currentUser);
    return { success: true, message: "Parol muvaffaqiyatli o'zgartirildi!" };
  },

  // --- Cart ---
  getCart() {
    return JSON.parse(localStorage.getItem('minishop_cart'));
  },

  saveCart(cart) {
    localStorage.setItem('minishop_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('minishop_cart_updated'));
  },

  addToCart(productId, quantity = 1) {
    const product = this.getProductById(productId);
    if (!product) return false;

    let cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.productId === productId);

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice,
        discount: product.discount,
        image: product.images[0],
        quantity: quantity
      });
    }

    this.saveCart(cart);
    return true;
  },

  updateCartQuantity(productId, quantity) {
    let cart = this.getCart();
    const index = cart.findIndex(item => item.productId === productId);
    if (index !== -1) {
      cart[index].quantity = Math.max(1, quantity);
      this.saveCart(cart);
      return true;
    }
    return false;
  },

  removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(item => item.productId !== productId);
    this.saveCart(cart);
    return true;
  },

  clearCart() {
    this.saveCart([]);
  },

  getPromoCodes() {
    return JSON.parse(localStorage.getItem('minishop_promo_codes'));
  },

  checkPromoCode(codeStr, cartSubtotal) {
    const promoCodes = this.getPromoCodes();
    const promo = promoCodes.find(p => p.code.toUpperCase() === codeStr.trim().toUpperCase());
    if (!promo) {
      return { valid: false, message: "Bunday promo-kod mavjud emas!" };
    }
    if (cartSubtotal < promo.minSum) {
      return { 
        valid: false, 
        message: `Ushbu koddan foydalanish uchun minimal buyurtma summasi ${promo.minSum.toLocaleString()} so'm bo'lishi kerak!` 
      };
    }
    return { valid: true, discountPercent: promo.discountPercent, code: promo.code };
  },

  // --- Wishlist / Favorites ---
  getWishlist() {
    const user = this.getCurrentUser();
    if (user) {
      return user.wishlist || [];
    }
    // Guest wishlist saved in session or local storage
    if (!localStorage.getItem('minishop_guest_wishlist')) {
      localStorage.setItem('minishop_guest_wishlist', JSON.stringify([]));
    }
    return JSON.parse(localStorage.getItem('minishop_guest_wishlist'));
  },

  toggleWishlist(productId) {
    const user = this.getCurrentUser();
    if (user) {
      let wishlist = user.wishlist || [];
      if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
      } else {
        wishlist.push(productId);
      }
      user.wishlist = wishlist;
      this.saveCurrentUser(user);
    } else {
      let wishlist = JSON.parse(localStorage.getItem('minishop_guest_wishlist')) || [];
      if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
      } else {
        wishlist.push(productId);
      }
      localStorage.setItem('minishop_guest_wishlist', JSON.stringify(wishlist));
    }
    window.dispatchEvent(new Event('minishop_wishlist_updated'));
    return true;
  },

  isInWishlist(productId) {
    return this.getWishlist().includes(productId);
  },

  // --- Orders ---
  getOrders() {
    return JSON.parse(localStorage.getItem('minishop_orders'));
  },

  getUserOrders() {
    const user = this.getCurrentUser();
    if (!user) return [];
    return this.getOrders().filter(o => o.userId === user.id);
  },

  placeOrder(orderData) {
    const cart = this.getCart();
    if (cart.length === 0) return { success: false, message: "Savatchangiz bo'sh!" };

    const orders = this.getOrders();
    const currentUser = this.getCurrentUser();

    const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
    const newOrder = {
      id: orderId,
      userId: currentUser ? currentUser.id : 'guest',
      userName: orderData.name + ' ' + orderData.surname,
      phone: orderData.phone,
      address: orderData.address,
      date: new Date().toISOString(),
      items: cart,
      deliveryMethod: orderData.deliveryMethod,
      paymentMethod: orderData.paymentMethod,
      promoUsed: orderData.promoCode || null,
      discountAmount: orderData.discountAmount || 0,
      totalAmount: orderData.totalAmount,
      status: 'yangi' // yangi, tasdiqlangan, jo'natilgan, yetkazilgan, bekor qilingan
    };

    orders.push(newOrder);
    localStorage.setItem('minishop_orders', JSON.stringify(orders));

    // Clear cart after successful order
    this.clearCart();

    return { success: true, orderId, order: newOrder };
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = newStatus;
      localStorage.setItem('minishop_orders', JSON.stringify(orders));
      return true;
    }
    return false;
  },

  // --- Stats for Admin ---
  getAdminStats() {
    const orders = this.getOrders();
    const products = this.getProducts();
    const users = this.getUsers().filter(u => u.role !== 'admin');

    const totalSales = orders
      .filter(o => o.status !== 'bekor qilingan')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const todayDateStr = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.date.startsWith(todayDateStr));
    const todaySales = todayOrders
      .filter(o => o.status !== 'bekor qilingan')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // Count sales by category
    const salesByCategory = {};
    orders.forEach(order => {
      if (order.status === 'bekor qilingan') return;
      order.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        const cat = prod ? prod.category : 'other';
        salesByCategory[cat] = (salesByCategory[cat] || 0) + (item.price * item.quantity);
      });
    });

    return {
      totalSales,
      todaySales,
      totalOrdersCount: orders.length,
      todayOrdersCount: todayOrders.length,
      productsCount: products.length,
      usersCount: users.length,
      salesByCategory
    };
  }
};
