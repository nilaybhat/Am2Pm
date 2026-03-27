const pool = require('../config/database');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create payment order
const createPaymentOrder = async (req, res) => {
  try {
    const { order_id, payment_method } = req.body;
    const user_id = req.user.id;

    if (!order_id) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    const connection = await pool.getConnection();

    // Get order details
    const [orders] = await connection.execute('SELECT * FROM orders WHERE id = ? AND user_id = ?', [order_id, user_id]);

    if (orders.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = orders[0];
    const total_amount = order.total_amount + order.tax_amount + order.delivery_charges;

    if (payment_method === 'razorpay') {
      try {
        // Create Razorpay order
        const razorpayOrder = await razorpay.orders.create({
          amount: Math.round(total_amount * 100), // Amount in paise
          currency: 'INR',
          receipt: `order_${order_id}`,
          notes: {
            order_id: order_id,
            user_id: user_id
          }
        });

        // Insert payment record
        const [paymentResult] = await connection.execute(
          `INSERT INTO payments (order_id, amount, payment_method, status, razorpay_order_id) 
          VALUES (?, ?, ?, 'pending', ?)`,
          [order_id, total_amount, payment_method, razorpayOrder.id]
        );

        connection.release();

        return res.status(200).json({
          success: true,
          message: 'Payment order created',
          data: {
            razorpay_order_id: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key_id: process.env.RAZORPAY_KEY_ID,
            payment_id: paymentResult.insertId
          }
        });

      } catch (razorpayError) {
        connection.release();
        console.error('Razorpay error:', razorpayError);
        return res.status(500).json({
          success: false,
          message: 'Failed to create payment order',
          error: razorpayError.message
        });
      }

    } else {
      // For other payment methods (cash, card, etc.)
      const [paymentResult] = await connection.execute(
        `INSERT INTO payments (order_id, amount, payment_method, status) 
        VALUES (?, ?, ?, 'completed')`,
        [order_id, total_amount, payment_method]
      );

      // Update order status to confirmed
      await connection.execute('UPDATE orders SET status = ? WHERE id = ?', ['confirmed', order_id]);

      connection.release();

      return res.status(200).json({
        success: true,
        message: 'Payment recorded successfully',
        data: {
          payment_id: paymentResult.insertId,
          payment_method,
          amount: total_amount
        }
      });
    }

  } catch (error) {
    console.error('Create payment order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
      error: error.message
    });
  }
};

// Verify Razorpay payment
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Verify signature
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    const connection = await pool.getConnection();

    // Update payment record
    const [updateResult] = await connection.execute(
      `UPDATE payments 
      SET status = 'completed', razorpay_payment_id = ?, razorpay_signature = ? 
      WHERE razorpay_order_id = ?`,
      [razorpay_payment_id, razorpay_signature, razorpay_order_id]
    );

    if (updateResult.affectedRows === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    // Get order ID from payment
    const [payments] = await connection.execute(
      'SELECT order_id FROM payments WHERE razorpay_order_id = ?',
      [razorpay_order_id]
    );

    if (payments.length > 0) {
      // Update order status to confirmed
      await connection.execute('UPDATE orders SET status = ? WHERE id = ?', ['confirmed', payments[0].order_id]);
    }

    connection.release();

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully'
    });

  } catch (error) {
    console.error('Verify payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
};

// Razorpay webhook handler
const handlePaymentWebhook = async (req, res) => {
  try {
    const event = req.body.event;
    const payload = req.body.payload.payment;

    const connection = await pool.getConnection();

    if (event === 'payment.authorized') {
      // Payment authorized
      const [updateResult] = await connection.execute(
        `UPDATE payments SET status = 'completed', razorpay_payment_id = ? 
        WHERE razorpay_order_id = ?`,
        [payload.entity.id, payload.entity.order_id]
      );

      // Update order status
      const [payments] = await connection.execute(
        'SELECT order_id FROM payments WHERE razorpay_order_id = ?',
        [payload.entity.order_id]
      );

      if (payments.length > 0) {
        await connection.execute('UPDATE orders SET status = ? WHERE id = ?', ['confirmed', payments[0].order_id]);
      }

    } else if (event === 'payment.failed') {
      // Payment failed
      const [updateResult] = await connection.execute(
        `UPDATE payments SET status = 'failed' WHERE razorpay_order_id = ?`,
        [payload.entity.order_id]
      );
    }

    connection.release();

    return res.status(200).json({
      success: true,
      message: 'Webhook processed'
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
      error: error.message
    });
  }
};

// Get payment details
const getPayment = async (req, res) => {
  try {
    const { order_id } = req.params;
    const user_id = req.user.id;

    const connection = await pool.getConnection();

    // Verify order belongs to user
    const [orders] = await connection.execute('SELECT id FROM orders WHERE id = ? AND user_id = ?', [order_id, user_id]);

    if (orders.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Get payment details
    const [payments] = await connection.execute('SELECT * FROM payments WHERE order_id = ?', [order_id]);
    connection.release();

    if (payments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: payments[0]
    });

  } catch (error) {
    console.error('Get payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch payment',
      error: error.message
    });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handlePaymentWebhook,
  getPayment
};
