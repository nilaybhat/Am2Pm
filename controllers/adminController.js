const pool = require('../config/database');

// Get dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let whereClause = 'WHERE DATE(created_at) = CURDATE()';
    let params = [];

    if (start_date && end_date) {
      whereClause = 'WHERE DATE(created_at) BETWEEN ? AND ?';
      params = [start_date, end_date];
    }

    const connection = await pool.getConnection();

    // Total orders
    const [orderStats] = await connection.execute(
      `SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as completed_orders,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders,
        SUM(total_amount + tax_amount + delivery_charges) as total_revenue
      FROM orders ${whereClause}`,
      params
    );

    // Daily breakdown
    const [dailyStats] = await connection.execute(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total_amount + tax_amount + delivery_charges) as revenue,
        SUM(tax_amount) as tax_revenue
      FROM orders ${whereClause}
      GROUP BY DATE(created_at)
      ORDER BY date DESC`,
      params
    );

    // Top selling items
    const [topItems] = await connection.execute(
      `SELECT 
        m.id,
        m.name,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.subtotal) as total_revenue
      FROM order_items oi
      JOIN menu_items m ON oi.menu_item_id = m.id
      JOIN orders o ON oi.order_id = o.id
      ${whereClause && whereClause !== 'WHERE DATE(created_at) = CURDATE()' ? whereClause.replace('orders', 'o') : 'WHERE DATE(o.created_at) = CURDATE()'}
      GROUP BY m.id, m.name
      ORDER BY total_quantity DESC
      LIMIT 10`,
      params
    );

    // Total expenses
    const [expenses] = await connection.execute(
      `SELECT 
        SUM(amount) as total_expenses,
        COUNT(*) as expense_count
      FROM expenses ${whereClause.replace('created_at', 'date')}`,
      params
    );

    // Employee payroll
    const [payroll] = await connection.execute(
      'SELECT SUM(salary) as total_payroll, COUNT(*) as employee_count FROM employees WHERE is_active = TRUE'
    );

    // Pending payments
    const [pendingPayments] = await connection.execute(
      'SELECT COUNT(*) as pending_count, SUM(amount) as pending_amount FROM payments WHERE status = "pending"'
    );

    connection.release();

    const totalRevenue = orderStats[0].total_revenue || 0;
    const totalExpenses = expenses[0].total_expenses || 0;
    const profit = totalRevenue - totalExpenses;

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          total_orders: orderStats[0].total_orders || 0,
          completed_orders: orderStats[0].completed_orders || 0,
          cancelled_orders: orderStats[0].cancelled_orders || 0,
          total_revenue: totalRevenue,
          total_expenses: totalExpenses,
          profit: profit
        },
        daily_stats: dailyStats,
        top_items: topItems,
        payroll: {
          total_payroll: payroll[0].total_payroll || 0,
          employee_count: payroll[0].employee_count || 0
        },
        pending_payments: {
          count: pendingPayments[0].pending_count || 0,
          amount: pendingPayments[0].pending_amount || 0
        }
      }
    });

  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Get income report
const getIncomeReport = async (req, res) => {
  try {
    const { start_date, end_date, group_by } = req.query;

    let grouping = 'DATE(created_at)';
    let label = 'date';

    if (group_by === 'week') {
      grouping = 'YEARWEEK(created_at)';
      label = 'week';
    } else if (group_by === 'month') {
      grouping = 'DATE_FORMAT(created_at, "%Y-%m")';
      label = 'month';
    }

    let whereClause = '';
    let params = [];

    if (start_date && end_date) {
      whereClause = 'WHERE DATE(created_at) BETWEEN ? AND ?';
      params = [start_date, end_date];
    }

    const connection = await pool.getConnection();
    const [report] = await connection.execute(
      `SELECT 
        ${grouping} as period,
        COUNT(*) as total_orders,
        SUM(total_amount) as subtotal,
        SUM(tax_amount) as tax,
        SUM(delivery_charges) as delivery,
        SUM(total_amount + tax_amount + delivery_charges) as total_revenue,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled
      FROM orders
      ${whereClause}
      GROUP BY ${grouping}
      ORDER BY period DESC`,
      params
    );
    connection.release();

    return res.status(200).json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error('Get income report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch income report',
      error: error.message
    });
  }
};

// Get expense report
const getExpenseReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let whereClause = 'WHERE DATE(date) = CURDATE()';
    let params = [];

    if (start_date && end_date) {
      whereClause = 'WHERE DATE(date) BETWEEN ? AND ?';
      params = [start_date, end_date];
    }

    const connection = await pool.getConnection();

    // Total expenses by type
    const [expensesByType] = await connection.execute(
      `SELECT 
        type,
        COUNT(*) as count,
        SUM(amount) as total
      FROM expenses
      ${whereClause}
      GROUP BY type
      ORDER BY total DESC`,
      params
    );

    // Daily expenses
    const [dailyExpenses] = await connection.execute(
      `SELECT 
        DATE(date) as date,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expenses
      ${whereClause}
      GROUP BY DATE(date)
      ORDER BY date DESC`,
      params
    );

    connection.release();

    return res.status(200).json({
      success: true,
      data: {
        by_type: expensesByType,
        daily: dailyExpenses
      }
    });

  } catch (error) {
    console.error('Get expense report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expense report',
      error: error.message
    });
  }
};

// Get payroll report
const getPayrollReport = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [employees] = await connection.execute(
      `SELECT 
        id,
        name,
        position,
        salary,
        hire_date,
        (salary * 12) as annual_salary,
        is_active
      FROM employees
      ORDER BY salary DESC`
    );

    const [summary] = await connection.execute(
      `SELECT 
        COUNT(*) as total_employees,
        COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active_employees,
        SUM(salary) as monthly_payroll,
        SUM(salary * 12) as annual_payroll,
        AVG(salary) as average_salary,
        MAX(salary) as highest_salary,
        MIN(salary) as lowest_salary
      FROM employees`
    );

    connection.release();

    return res.status(200).json({
      success: true,
      data: {
        summary: summary[0],
        employees
      }
    });

  } catch (error) {
    console.error('Get payroll report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch payroll report',
      error: error.message
    });
  }
};

// Get debt report
const getDebtReport = async (req, res) => {
  try {
    const { status } = req.query;

    let whereClause = 'WHERE 1=1';
    let params = [];

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    const connection = await pool.getConnection();

    const [debts] = await connection.execute(
      `SELECT 
        id,
        customer_name,
        user_id,
        total,
        paid,
        pending,
        status,
        created_at
      FROM debts
      ${whereClause}
      ORDER BY created_at DESC`,
      params
    );

    const [summary] = await connection.execute(
      `SELECT 
        COUNT(*) as total_debts,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_debts,
        SUM(total) as total_debt_amount,
        SUM(paid) as total_paid,
        SUM(pending) as total_pending
      FROM debts
      ${whereClause}`,
      params
    );

    connection.release();

    return res.status(200).json({
      success: true,
      data: {
        summary: summary[0],
        debts
      }
    });

  } catch (error) {
    console.error('Get debt report error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch debt report',
      error: error.message
    });
  }
};

// Add expense
const addExpense = async (req, res) => {
  try {
    const { amount, type, description, date } = req.body;
    const created_by = req.user.id;

    if (!amount || !type) {
      return res.status(400).json({
        success: false,
        message: 'Amount and type are required'
      });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO expenses (amount, type, description, date, created_by) VALUES (?, ?, ?, ?, ?)',
      [amount, type, description || null, date || new Date().toISOString().split('T')[0], created_by]
    );
    connection.release();

    return res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: { id: result.insertId }
    });

  } catch (error) {
    console.error('Add expense error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add expense',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardAnalytics,
  getIncomeReport,
  getExpenseReport,
  getPayrollReport,
  getDebtReport,
  addExpense
};
