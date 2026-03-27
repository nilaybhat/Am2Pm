const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// All routes protected for admin only
router.get('/dashboard', authenticateToken, adminOnly, adminController.getDashboardAnalytics);
router.get('/reports/income', authenticateToken, adminOnly, adminController.getIncomeReport);
router.get('/reports/expenses', authenticateToken, adminOnly, adminController.getExpenseReport);
router.get('/reports/payroll', authenticateToken, adminOnly, adminController.getPayrollReport);
router.get('/reports/debts', authenticateToken, adminOnly, adminController.getDebtReport);
router.post('/expenses', authenticateToken, adminOnly, adminController.addExpense);

module.exports = router;
