const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');

// User routes
router.post('/create-order', authenticateToken, paymentController.createPaymentOrder);
router.post('/verify', paymentController.verifyPayment);
router.get('/:order_id', authenticateToken, paymentController.getPayment);

// Razorpay webhook (public)
router.post('/webhook/razorpay', paymentController.handlePaymentWebhook);

module.exports = router;
