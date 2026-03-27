// ============================
// Auth Configuration
// ============================
const API_BASE_URL = 'http://127.0.0.1:5000/api';

// ============================
// Tab Switching
// ============================
document.querySelectorAll('.tab-button').forEach(button => {
  button.addEventListener('click', () => {
    const tab = button.getAttribute('data-tab');
    switchTab(tab);
  });
});

document.querySelectorAll('.link-button').forEach(button => {
  button.addEventListener('click', (e) => {
    e.preventDefault();
    const tab = button.getAttribute('data-tab');
    switchTab(tab);
  });
});

function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });

  // Remove active class from buttons
  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.classList.remove('active');
  });

  // Show selected tab
  const selectedTab = document.getElementById(tabName);
  if (selectedTab) {
    selectedTab.classList.add('active');
  }

  // Mark button as active
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

  // Clear error messages
  clearAllErrors();
}

// ============================
// Login Handler
// ============================
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const rememberMe = document.getElementById('rememberMe').checked;

  // Validation
  if (!email || !password) {
    showError('loginError', 'Please fill in all fields');
    return;
  }

  try {
    showLoading(true);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        username: email,
        password: password
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Store tokens
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data));

    if (rememberMe) {
      localStorage.setItem('rememberMe', 'true');
      localStorage.setItem('rememberEmail', email);
    }

    // Redirect based on user type
    if (data.data.type === 'admin') {
      window.location.href = 'admin-dashboard.html';
    } else {
      window.location.href = 'index.html';
    }

  } catch (error) {
    console.error('Login error:', error);
    showError('loginError', error.message);
  } finally {
    showLoading(false);
  }
});

// ============================
// Register Handler
// ============================
document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;

  // Validation
  if (!name || !email || !password) {
    showError('registerError', 'Please fill in all required fields');
    return;
  }

  if (password !== confirmPassword) {
    showError('registerError', 'Passwords do not match');
    return;
  }

  if (password.length < 8) {
    showError('registerError', 'Password must be at least 8 characters long');
    return;
  }

  try {
    showLoading(true);

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        email,
        phone: phone || null,
        password
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Show success message and switch to login
    showSuccess('Registration successful! Please login with your credentials.');
    setTimeout(() => {
      document.getElementById('email').value = email;
      document.getElementById('password').value = '';
      switchTab('login');
    }, 2000);

  } catch (error) {
    console.error('Register error:', error);
    showError('registerError', error.message);
  } finally {
    showLoading(false);
  }
});

// ============================
// Helper Functions
// ============================
function showError(elementId, message) {
  const errorElement = document.getElementById(elementId);
  errorElement.textContent = message;
  errorElement.classList.add('show');
}

function clearAllErrors() {
  document.querySelectorAll('.error-message').forEach(elem => {
    elem.textContent = '';
    elem.classList.remove('show');
  });
}

function showLoading(show) {
  const spinner = document.getElementById('loadingSpinner');
  if (show) {
    spinner.classList.remove('hidden');
  } else {
    spinner.classList.add('hidden');
  }
}

function showSuccess(message) {
  const loginForm = document.getElementById('loginForm');
  let successElement = document.querySelector('.success-message');

  if (!successElement) {
    successElement = document.createElement('div');
    successElement.className = 'success-message';
    loginForm.insertBefore(successElement, loginForm.firstChild);
  }

  successElement.textContent = message;
  successElement.classList.add('show');

  setTimeout(() => {
    successElement.classList.remove('show');
  }, 3000);
}

// ============================
// Remember Me Functionality
// ============================
window.addEventListener('DOMContentLoaded', () => {
  const rememberMe = localStorage.getItem('rememberMe');
  const rememberEmail = localStorage.getItem('rememberEmail');

  if (rememberMe && rememberEmail) {
    document.getElementById('email').value = rememberEmail;
    document.getElementById('rememberMe').checked = true;
  }
});

// ============================
// Session Management
// ============================
function getAuthToken() {
  return localStorage.getItem('accessToken');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('rememberMe');
  window.location.href = 'login.html';
}

// Prevent logged-in users from accessing login page
window.addEventListener('DOMContentLoaded', () => {
  const token = getAuthToken();
  if (token) {
    const user = getUser();
    if (user && user.type === 'admin') {
      window.location.href = 'admin-dashboard.html';
    } else if (user) {
      window.location.href = 'index.html';
    }
  }
});
