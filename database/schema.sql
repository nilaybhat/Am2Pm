-- Am2Pm Food Delivery System Database Schema
-- Owner: Sudipto Kundu
-- Developer: Nilay Bhattacharya

CREATE DATABASE IF NOT EXISTS am2pm;
USE am2pm;

-- ==========================================
-- ADMINS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'owner', 'admin') DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- ==========================================
-- USERS TABLE (Customers)
-- ==========================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  role ENUM('user') DEFAULT 'user',
  address TEXT,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- ==========================================
-- EMPLOYEES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS employees (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  position VARCHAR(100),
  salary DECIMAL(10, 2) NOT NULL,
  hire_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- ==========================================
-- MENU ITEMS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS menu_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(255),
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==========================================
-- ORDERS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  delivery_charges DECIMAL(10, 2) DEFAULT 0,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  status ENUM('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled') DEFAULT 'pending',
  order_type ENUM('online', 'offline', 'walk_in') DEFAULT 'online',
  delivery_address TEXT,
  special_instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- ==========================================
-- ORDER ITEMS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT,
  INDEX idx_order_id (order_id)
);

-- ==========================================
-- PAYMENTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('cash', 'card', 'upi', 'razorpay', 'wallet') DEFAULT 'cash',
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  razorpay_order_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  razorpay_signature VARCHAR(255),
  transaction_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_id (order_id),
  INDEX idx_status (status),
  INDEX idx_razorpay_payment_id (razorpay_payment_id)
);

-- ==========================================
-- EXPENSES TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS expenses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  amount DECIMAL(10, 2) NOT NULL,
  type VARCHAR(100) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_date (date),
  INDEX idx_type (type)
);

-- ==========================================
-- DEBTS TABLE (Customer Debts/Credit)
-- ==========================================
CREATE TABLE IF NOT EXISTS debts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(255) NOT NULL,
  user_id INT,
  total DECIMAL(10, 2) NOT NULL,
  paid DECIMAL(10, 2) DEFAULT 0,
  pending DECIMAL(10, 2) NOT NULL,
  reason TEXT,
  status ENUM('active', 'partially_paid', 'fully_paid', 'closed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_user_id (user_id)
);

-- ==========================================
-- ANALYTICS TABLE (for faster reports)
-- ==========================================
CREATE TABLE IF NOT EXISTS daily_analytics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  date DATE UNIQUE NOT NULL,
  total_orders INT DEFAULT 0,
  total_revenue DECIMAL(12, 2) DEFAULT 0,
  total_expenses DECIMAL(12, 2) DEFAULT 0,
  profit DECIMAL(12, 2) DEFAULT 0,
  employee_salaries DECIMAL(12, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_date (date)
);

-- ==========================================
-- INSERT DEFAULT ADMIN
-- ==========================================
INSERT INTO admins (name, username, email, password, role) VALUES 
('Nilay Bhattacharya', 'niluextra', 'nilaybhattacharya388@gmail.com', 
'$2b$10$xK1sm5eR3Q9C2G8B1L9Z9O2X3Y4V5W6U7T8S9R0Q1P2O3N4M5L6K7J', 
'super_admin');

-- ==========================================
-- INSERT SAMPLE MENU ITEMS
-- ==========================================
INSERT INTO menu_items (name, description, category, price, is_available) VALUES 
('Butter Chicken', 'Tender chicken in rich butter sauce', 'Non-Veg', 280.00, TRUE),
('Paneer Tikka', 'Grilled cottage cheese with spices', 'Veg', 220.00, TRUE),
('Biryani', 'Fragrant rice with meat and spices', 'Non-Veg', 320.00, TRUE),
('Dal Makhani', 'Creamy lentil curry', 'Veg', 180.00, TRUE),
('Garlic Naan', 'Soft bread with garlic butter', 'Veg', 50.00, TRUE),
('Samosa', 'Crispy pastry with filling', 'Veg', 30.00, TRUE),
('Tandoori Chicken', 'Grilled chicken with tandoori spices', 'Non-Veg', 250.00, TRUE),
('Coke', 'Soft drink', 'Beverages', 40.00, TRUE),
('Lassi', 'Traditional yogurt drink', 'Beverages', 60.00, TRUE),
('Gulab Jamun', 'Sweet milk solids in syrup', 'Dessert', 80.00, TRUE);

-- ==========================================
-- CREATE INDEXES FOR PERFORMANCE
-- ==========================================
CREATE INDEX idx_admin_email ON admins(email);
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_order_status ON orders(status);
CREATE INDEX idx_payment_status ON payments(status);
CREATE INDEX idx_employees_active ON employees(is_active);

-- ==========================================
-- CREATE VIEWS FOR ANALYTICS
-- ==========================================
CREATE VIEW order_summary AS
SELECT 
  DATE(o.created_at) as order_date,
  COUNT(*) as total_orders,
  SUM(o.total_amount) as total_revenue,
  COUNT(CASE WHEN o.status = 'delivered' THEN 1 END) as completed_orders,
  COUNT(CASE WHEN o.status = 'cancelled' THEN 1 END) as cancelled_orders
FROM orders o
GROUP BY DATE(o.created_at);

CREATE VIEW employee_payroll AS
SELECT 
  e.id,
  e.name,
  e.position,
  e.salary,
  e.salary as monthly_payroll,
  (e.salary * 12) as yearly_payroll
FROM employees e
WHERE e.is_active = TRUE;
