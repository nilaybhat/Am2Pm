// ============================
// Configuration
// ============================
const API_BASE_URL = 'http://127.0.0.1:5000/api';
let cart = [];
let menuItems = [];
let userOrders = [];

// ============================
// Authentication Check
// ============================
function checkAuth() {
  const token = localStorage.getItem('accessToken');
  const user = localStorage.getItem('user');

  if (!token || !user) {
    window.location.href = 'login.html';
    return;
  }

  const userData = JSON.parse(user);
  if (userData.type !== 'user') {
    window.location.href = 'login.html';
    return;
  }
}

// ============================
// API Calls
// ============================
async function fetchMenuItems() {
  try {
    const response = await fetch(`${API_BASE_URL}/menu`);
    const data = await response.json();

    if (data.success) {
      menuItems = data.data;
      displayMenuItems(menuItems);
      loadCategories();
    }
  } catch (error) {
    console.error('Error fetching menu:', error);
  }
}

async function fetchUserOrders() {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/orders/my-orders`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success) {
      userOrders = data.data;
      displayOrders(userOrders);
    }
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
}

async function createOrder() {
  try {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }

    const deliveryAddress = document.getElementById('deliveryAddress').value;
    const specialInstructions = document.getElementById('specialInstructions').value;
    const orderType = document.getElementById('orderType').value;
    const paymentMethod = document.getElementById('paymentMethod').value;

    if (!deliveryAddress && orderType === 'online') {
      alert('Delivery address is required');
      return;
    }

    const token = localStorage.getItem('accessToken');

    const orderData = {
      items: cart.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity
      })),
      delivery_address: deliveryAddress,
      special_instructions: specialInstructions,
      order_type: orderType
    };

    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });

    const data = await response.json();

    if (data.success) {
      const order_id = data.data.order_id;
      const final_total = data.data.final_total;

      // Close checkout modal
      document.getElementById('checkoutModal').classList.add('hidden');

      if (paymentMethod === 'razorpay') {
        initializePayment(order_id, final_total);
      } else {
        // Cash on delivery
        showSuccessModal(data.data.order_number, 'Your order has been placed successfully!');
        cart = [];
        updateCart();
        fetchUserOrders();
      }
    } else {
      alert(data.message || 'Failed to create order');
    }
  } catch (error) {
    console.error('Error creating order:', error);
    alert('Failed to create order');
  }
}

async function initializePayment(order_id, amount) {
  try {
    const token = localStorage.getItem('accessToken');

    const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        order_id: order_id,
        payment_method: 'razorpay'
      })
    });

    const data = await response.json();

    if (data.success) {
      const options = {
        key: process.env.RAZORPAY_KEY_ID || 'your_razorpay_key',
        amount: Math.round(amount * 100),
        currency: 'INR',
        order_id: data.data.razorpay_order_id,
        handler: handlePaymentSuccess,
        prefill: {
          name: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).name : '',
          email: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : ''
        },
        theme: {
          color: '#ff6b6b'
        }
      };

      const rzp = new Razorpay(options);
      rzp.open();
    }
  } catch (error) {
    console.error('Error initializing payment:', error);
  }
}

function handlePaymentSuccess(response) {
  // Verify payment on backend
  const token = localStorage.getItem('accessToken');

  fetch(`${API_BASE_URL}/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(response)
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showSuccessModal('Payment Successful!', 'Your order has been placed and payment received.');
        cart = [];
        updateCart();
        fetchUserOrders();
      }
    })
    .catch(error => console.error('Payment verification failed:', error));
}

// ============================
// Display Functions
// ============================
function displayMenuItems(items) {
  const grid = document.getElementById('menuGrid');
  grid.innerHTML = '';

  items.forEach(item => {
    const itemCard = document.createElement('div');
    itemCard.className = 'menu-item';
    itemCard.innerHTML = `
      <div class="menu-item-image">🍕</div>
      <div class="menu-item-content">
        <div class="menu-item-name">${item.name}</div>
        <div class="menu-item-category">${item.category}</div>
        <div class="menu-item-description">${item.description || 'Delicious food'}</div>
        <div class="menu-item-footer">
          <div class="menu-item-price">₹${item.price}</div>
          <button class="btn-add-to-cart" onclick="addToCart(${item.id}, '${item.name}', ${item.price})">
            Add
          </button>
        </div>
      </div>
    `;
    grid.appendChild(itemCard);
  });
}

function loadCategories() {
  const categories = [...new Set(menuItems.map(item => item.category))];
  const categoryButtons = document.getElementById('categoryButtons');
  categoryButtons.innerHTML = '';

  categories.forEach(category => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.textContent = category;
    btn.onclick = () => filterByCategory(category);
    categoryButtons.appendChild(btn);
  });
}

function filterByCategory(category) {
  const filtered = menuItems.filter(item => item.category === category);
  displayMenuItems(filtered);

  // Update active button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
}

function displayOrders(orders) {
  const list = document.getElementById('ordersList');
  list.innerHTML = '';

  if (orders.length === 0) {
    list.innerHTML = '<p style="text-align: center; padding: 40px;">No orders yet</p>';
    return;
  }

  orders.forEach(order => {
    const orderCard = document.createElement('div');
    orderCard.className = 'order-card';
    orderCard.innerHTML = `
      <div class="order-card-header">
        <div>
          <div class="order-number">Order #${order.order_number}</div>
          <div class="order-date">${new Date(order.created_at).toLocaleDateString()}</div>
        </div>
        <span class="order-status ${order.status}">${order.status.replace(/_/g, ' ').toUpperCase()}</span>
      </div>
      <div class="order-items">
        ${order.items ? order.items.map(item => `
          <div class="order-item">
            <span>${item.name} x${item.quantity}</span>
            <span>₹${item.subtotal}</span>
          </div>
        `).join('') : ''}
      </div>
      <div class="order-footer">
        <div class="order-total">₹${order.total_amount + order.tax_amount + (order.delivery_charges || 0)}</div>
      </div>
    `;
    list.appendChild(orderCard);
  });
}

// ============================
// Cart Functions
// ============================
function addToCart(itemId, itemName, itemPrice) {
  const existingItem = cart.find(item => item.id === itemId);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: itemId,
      name: itemName,
      price: itemPrice,
      quantity: 1
    });
  }

  updateCart();
  showCartSidebar();
}

function removeFromCart(itemId) {
  cart = cart.filter(item => item.id !== itemId);
  updateCart();
}

function updateQuantity(itemId, change) {
  const item = cart.find(item => item.id === itemId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateCart();
    }
  }
}

function updateCart() {
  const cartItemsDiv = document.getElementById('cartItems');
  const cartCount = document.getElementById('cartCount');

  if (cart.length === 0) {
    cartItemsDiv.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
    updateCartSummary();
    cartCount.textContent = '0';
    return;
  }

  cartItemsDiv.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-name">${item.name}</div>
      <div class="cart-item-quantity">
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
      </div>
      <div class="cart-item-price">₹${item.price * item.quantity}</div>
      <button class="remove-item" onclick="removeFromCart(${item.id})">🗑️</button>
    </div>
  `).join('');

  updateCartSummary();
  cartCount.textContent = cart.length;
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const delivery = subtotal > 0 ? 40 : 0;
  const total = subtotal + tax + delivery;

  document.getElementById('subtotal').textContent = subtotal.toFixed(2);
  document.getElementById('tax').textContent = tax.toFixed(2);
  document.getElementById('delivery').textContent = delivery.toFixed(2);
  document.getElementById('total').textContent = total.toFixed(2);

  // Update checkout modal
  document.getElementById('checkoutSubtotal').textContent = subtotal.toFixed(2);
  document.getElementById('checkoutTax').textContent = tax.toFixed(2);
  document.getElementById('checkoutDelivery').textContent = delivery.toFixed(2);
  document.getElementById('checkoutTotal').textContent = total.toFixed(2);
}

function clearCart() {
  if (confirm('Are you sure you want to clear the cart?')) {
    cart = [];
    updateCart();
  }
}

function showCartSidebar() {
  document.querySelector('.cart-sidebar').classList.add('active');
}

// ============================
// Modal Functions
// ============================
function showCheckoutModal() {
  if (cart.length === 0) {
    alert('Your cart is empty');
    return;
  }
  document.getElementById('checkoutModal').classList.remove('hidden');
}

function showSuccessModal(orderNumber, message) {
  document.getElementById('successMessage').textContent = message;
  document.getElementById('orderId').textContent = orderNumber;
  document.getElementById('successModal').classList.remove('hidden');
}

function showProfileModal() {
  const user = JSON.parse(localStorage.getItem('user'));
  const profileContent = document.getElementById('profileContent');

  profileContent.innerHTML = `
    <div class="profile-field">
      <span class="profile-field-label">Name:</span>
      <span class="profile-field-value">${user.name}</span>
    </div>
    <div class="profile-field">
      <span class="profile-field-label">Email:</span>
      <span class="profile-field-value">${user.email}</span>
    </div>
    <div class="profile-field">
      <span class="profile-field-label">Role:</span>
      <span class="profile-field-value">${user.role}</span>
    </div>
  `;

  document.getElementById('profileModal').classList.remove('hidden');
}

// ============================
// Event Listeners
// ============================
document.getElementById('closeCart').addEventListener('click', () => {
  document.querySelector('.cart-sidebar').classList.remove('active');
});

document.getElementById('cartToggle').addEventListener('click', showCartSidebar);

document.getElementById('checkoutBtn').addEventListener('click', showCheckoutModal);

document.getElementById('clearCartBtn').addEventListener('click', clearCart);

document.getElementById('checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  createOrder();
});

document.getElementById('continueShoppingBtn').addEventListener('click', () => {
  document.getElementById('successModal').classList.add('hidden');
  document.querySelector('.cart-sidebar').classList.remove('active');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'login.html';
});

document.getElementById('profileBtn').addEventListener('click', showProfileModal);

document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', function() {
    this.closest('.modal').classList.add('hidden');
  });
});

// Close modal on outside click
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
});

// Navigation tabs
document.querySelector('[href="#orders"]').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('.menu-section').classList.add('hidden');
  document.querySelector('.orders-section').classList.remove('hidden');
  fetchUserOrders();
});

document.querySelector('[href="#menu"]').addEventListener('click', (e) => {
  e.preventDefault();
  document.querySelector('.menu-section').classList.remove('hidden');
  document.querySelector('.orders-section').classList.add('hidden');
});

// ============================
// Initialize Page
// ============================
window.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  fetchMenuItems();
  updateCart();
});
