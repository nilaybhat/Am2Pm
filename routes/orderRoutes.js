const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// User routes
router.post('/', authenticateToken, orderController.createOrder);
router.get('/my-orders', authenticateToken, orderController.getUserOrders);
router.get('/:id', authenticateToken, orderController.getOrder);
router.post('/:id/cancel', authenticateToken, orderController.cancelOrder);

// Admin routes
router.get('/', authenticateToken, adminOnly, orderController.getAllOrders);
router.put('/:id/status', authenticateToken, adminOnly, orderController.updateOrderStatus);

module.exports = router;
