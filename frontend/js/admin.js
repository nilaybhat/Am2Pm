// ============================
// Configuration
// ============================
const API_BASE_URL = 'http://127.0.0.1:5000/api';
let currentAdmin = null;

// ============================
// Authentication Check
// ============================
function checkAdminAuth() {
  const token = localStorage.getItem('accessToken');
  const user = localStorage.getItem('user');

  if (!token || !user) {
    window.location.href = 'login.html';
    return;
  }

  const userData = JSON.parse(user);
  if (userData.type !== 'admin') {
    window.location.href = 'login.html';
    return;
  }

  currentAdmin = userData;
  document.getElementById('adminName').textContent = userData.name;
}

// ============================
// Sidebar Navigation
// ============================
document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const section = link.getAttribute('data-section');
    switchSection(section);
  });
});

function switchSection(sectionName) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
  });

  // Remove active class from links
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.classList.remove('active');
  });

  // Show selected section
  const section = document.getElementById(sectionName);
  if (section) {
    section.classList.add('active');
  }

  // Mark link as active
  document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

  // Load data for section
  if (sectionName === 'dashboard') {
    loadDashboard();
  } else if (sectionName === 'orders') {
    loadOrders();
  } else if (sectionName === 'menu') {
    loadMenuItems();
  } else if (sectionName === 'analytics') {
    loadAnalytics();
  } else if (sectionName === 'reports') {
    loadReports();
  } else if (sectionName === 'employees') {
    loadEmployees();
  } else if (sectionName === 'debts') {
    loadDebts();
  } else if (sectionName === 'expenses') {
    loadExpenses();
  }
}

// ============================
// Dashboard
// ============================
async function loadDashboard() {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      const summary = data.data.summary;
      document.getElementById('totalOrders').textContent = summary.total_orders;
      document.getElementById('totalRevenue').textContent = '₹' + summary.total_revenue.toFixed(2);
      document.getElementById('totalExpenses').textContent = '₹' + summary.total_expenses.toFixed(2);
      document.getElementById('netProfit').textContent = '₹' + summary.profit.toFixed(2);

      // Top items
      const topItemsDiv = document.getElementById('topItems');
      topItemsDiv.innerHTML = data.data.top_items.map(item => `
        <div style="padding: 10px; border-bottom: 1px solid #eee;">
          <strong>${item.name}</strong><br>
          Sold: ${item.total_quantity} | Revenue: ₹${item.total_revenue.toFixed(2)}
        </div>
      `).join('');

      // Recent orders
      const recentDiv = document.getElementById('recentOrders');
      recentDiv.innerHTML = data.data.top_items.slice(0, 5).map(order => `
        <div style="padding: 10px; border-bottom: 1px solid #eee;">
          Order details...
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Dashboard error:', error);
  }
}

// ============================
// Orders Management
// ============================
async function loadOrders() {
  try {
    const token = localStorage.getItem('accessToken');
    const status = document.getElementById('orderStatus').value;

    let url = `${API_BASE_URL}/orders?limit=100`;
    if (status) {
      url += `&status=${status}`;
    }

    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      const tableHtml = `
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${data.data.map(order => `
              <tr>
                <td>${order.order_number}</td>
                <td>${order.customer_name}</td>
                <td>₹${order.total_amount + order.tax_amount + (order.delivery_charges || 0)}</td>
                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                  <select onchange="updateOrderStatus(${order.id}, this.value)" style="padding: 5px;">
                    <option>Update</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="out_for_delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      document.getElementById('ordersList').innerHTML = tableHtml;
    }
  } catch (error) {
    console.error('Orders error:', error);
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();
    if (data.success) {
      alert('Order status updated');
      loadOrders();
    }
  } catch (error) {
    console.error('Update order error:', error);
  }
}

document.getElementById('orderStatus').addEventListener('change', loadOrders);

// ============================
// Menu Management
// ============================
async function loadMenuItems() {
  try {
    const response = await fetch(`${API_BASE_URL}/menu`);
    const data = await response.json();

    if (data.success) {
      const menuHtml = `
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Available</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${data.data.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>₹${item.price}</td>
                <td>${item.is_available ? '✅' : '❌'}</td>
                <td>
                  <button class="btn btn-secondary" onclick="editMenuItem(${item.id})">Edit</button>
                  <button class="btn btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      document.getElementById('menuList').innerHTML = menuHtml;
    }
  } catch (error) {
    console.error('Menu error:', error);
  }
}

document.getElementById('addMenuBtn').addEventListener('click', () => {
  document.getElementById('menuForm').reset();
  document.getElementById('menuModal').classList.remove('hidden');
});

document.getElementById('menuForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const menuData = {
    name: document.getElementById('itemName').value,
    description: document.getElementById('itemDescription').value,
    category: document.getElementById('itemCategory').value,
    price: parseFloat(document.getElementById('itemPrice').value)
  };

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/menu`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(menuData)
    });

    const data = await response.json();
    if (data.success) {
      alert('Menu item added');
      document.getElementById('menuModal').classList.add('hidden');
      loadMenuItems();
    }
  } catch (error) {
    console.error('Add menu error:', error);
  }
});

async function deleteMenuItem(itemId) {
  if (!confirm('Delete this item?')) return;

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/menu/${itemId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    if (data.success) {
      alert('Item deleted');
      loadMenuItems();
    }
  } catch (error) {
    console.error('Delete error:', error);
  }
}

// ============================
// Analytics
// ============================
async function loadAnalytics() {
  try {
    const token = localStorage.getItem('accessToken');

    // Income Report
    const incomeResponse = await fetch(`${API_BASE_URL}/admin/reports/income`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const incomeData = await incomeResponse.json();

    if (incomeData.success) {
      const incomeHtml = `
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Orders</th>
              <th>Revenue</th>
              <th>Tax</th>
            </tr>
          </thead>
          <tbody>
            ${incomeData.data.slice(0, 10).map(item => `
              <tr>
                <td>${item.period}</td>
                <td>${item.total_orders}</td>
                <td>₹${item.total_revenue}</td>
                <td>₹${item.tax}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
      document.getElementById('incomeReport').innerHTML = incomeHtml;
    }

    // Expense Report
    const expenseResponse = await fetch(`${API_BASE_URL}/admin/reports/expenses`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const expenseData = await expenseResponse.json();

    if (expenseData.success) {
      const expenseHtml = `
        <h4>By Type</h4>
        <table>
          <thead>
            <tr><th>Type</th><th>Amount</th><th>Count</th></tr>
          </thead>
          <tbody>
            ${expenseData.data.by_type.map(item => `
              <tr>
                <td>${item.type}</td>
                <td>₹${item.total}</td>
                <td>${item.count}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
      document.getElementById('expenseReport').innerHTML = expenseHtml;
    }

    // Payroll Report
    const payrollResponse = await fetch(`${API_BASE_URL}/admin/reports/payroll`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const payrollData = await payrollResponse.json();

    if (payrollData.success) {
      const summary = payrollData.data.summary;
      const payrollHtml = `
        <div style="margin-bottom: 20px;">
          <strong>Summary:</strong><br>
          Total Employees: ${summary.total_employees}<br>
          Monthly Payroll: ₹${summary.monthly_payroll}<br>
          Annual Payroll: ₹${summary.annual_payroll}
        </div>
        <table>
          <thead>
            <tr><th>Name</th><th>Position</th><th>Salary</th></tr>
          </thead>
          <tbody>
            ${payrollData.data.employees.map(emp => `
              <tr>
                <td>${emp.name}</td>
                <td>${emp.position}</td>
                <td>₹${emp.salary}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
      document.getElementById('payrollReport').innerHTML = payrollHtml;
    }
  } catch (error) {
    console.error('Analytics error:', error);
  }
}

// ============================
// Analytics Tabs
// ============================
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active from all tabs and content
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));

    // Add active to clicked button and target content
    btn.classList.add('active');
    const tabId = btn.getAttribute('data-tab');
    const targetTab = document.getElementById(tabId);
    if (targetTab) {
      targetTab.classList.add('active');
    }
  });
});

// ============================
// Reports
// ============================
function loadReports() {
  document.getElementById('generateReportBtn').addEventListener('click', generateReport);
}

async function generateReport() {
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;

  if (!startDate || !endDate) {
    alert('Please select date range');
    return;
  }

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/admin/reports/income?start_date=${startDate}&end_date=${endDate}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    if (data.success) {
      alert('Report generated - check console');
      console.log(data);
    }
  } catch (error) {
    console.error('Report error:', error);
  }
}

// ============================
// Employees
// ============================
async function loadEmployees() {
  // Placeholder for employees list
  document.getElementById('employeesList').innerHTML = '<p>Employees management coming soon...</p>';
}

document.getElementById('addEmployeeBtn')?.addEventListener('click', () => {
  document.getElementById('employeeForm')?.reset();
  document.getElementById('employeeModal')?.classList.remove('hidden');
});

// ============================
// Debts
// ============================
async function loadDebts() {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/admin/reports/debts`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    if (data.success) {
      const debtHtml = `
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Pending</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${data.data.debts.map(debt => `
              <tr>
                <td>${debt.customer_name}</td>
                <td>₹${debt.total}</td>
                <td>₹${debt.paid}</td>
                <td>₹${debt.pending}</td>
                <td>${debt.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
      document.getElementById('debtsList').innerHTML = debtHtml;
    }
  } catch (error) {
    console.error('Debts error:', error);
  }
}

// ============================
// Expenses
// ============================
async function loadExpenses() {
  // Placeholder for expenses
  document.getElementById('expensesList').innerHTML = '<p>Expenses management loaded</p>';
}

document.getElementById('addExpenseBtn')?.addEventListener('click', () => {
  document.getElementById('expenseForm')?.reset();
  document.getElementById('expenseModal')?.classList.remove('hidden');
});

document.getElementById('expenseForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const expenseData = {
    amount: parseFloat(document.getElementById('expAmount').value),
    type: document.getElementById('expCategory').value,
    description: document.getElementById('expDescription').value
  };

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/admin/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(expenseData)
    });

    const data = await response.json();
    if (data.success) {
      alert('Expense added');
      document.getElementById('expenseModal').classList.add('hidden');
      loadExpenses();
    }
  } catch (error) {
    console.error('Add expense error:', error);
  }
});

// ============================
// Modal Close
// ============================
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', function() {
    this.closest('.modal').classList.add('hidden');
  });
});

document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
});

// ============================
// Logout
// ============================
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'login.html';
});

// ============================
// Initialize
// ============================
window.addEventListener('DOMContentLoaded', () => {
  checkAdminAuth();
  loadDashboard();
});
