const pool = require('../config/database');

// Generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD${timestamp}${random}`;
};

// Create new order
const createOrder = async (req, res) => {
  try {
    const { items, delivery_address, special_instructions, order_type } = req.body;
    const user_id = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    if (order_type === 'online' && !delivery_address) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address required for online orders'
      });
    }

    const connection = await pool.getConnection();

    try {
      // Calculate totals
      let total_amount = 0;
      const itemsWithPrice = [];

      for (const item of items) {
        const [menuItem] = await connection.execute(
          'SELECT price FROM menu_items WHERE id = ?',
          [item.menu_item_id]
        );

        if (menuItem.length === 0) {
          throw new Error(`Menu item ${item.menu_item_id} not found`);
        }

        const price = menuItem[0].price;
        const subtotal = price * item.quantity;
        total_amount += subtotal;

        itemsWithPrice.push({
          ...item,
          unit_price: price,
          subtotal
        });
      }

      // Add delivery charges if online order
      let delivery_charges = 0;
      if (order_type === 'online') {
        delivery_charges = 40; // Fixed delivery charge
      }

      const tax_amount = (total_amount * 0.05); // 5% tax
      const final_total = total_amount + tax_amount + delivery_charges;

      const order_number = generateOrderNumber();

      // Insert order
      const [orderResult] = await connection.execute(
        `INSERT INTO orders 
        (user_id, order_number, total_amount, tax_amount, delivery_charges, status, order_type, delivery_address, special_instructions) 
        VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
        [user_id, order_number, total_amount, tax_amount, delivery_charges, order_type, delivery_address || null, special_instructions || null]
      );

      const order_id = orderResult.insertId;

      // Insert order items
      for (const item of itemsWithPrice) {
        await connection.execute(
          `INSERT INTO order_items 
          (order_id, menu_item_id, quantity, unit_price, subtotal) 
          VALUES (?, ?, ?, ?, ?)`,
          [order_id, item.menu_item_id, item.quantity, item.unit_price, item.subtotal]
        );
      }

      connection.release();

      return res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: {
          order_id,
          order_number,
          total_amount,
          tax_amount,
          delivery_charges,
          final_total,
          status: 'pending',
          items: itemsWithPrice
        }
      });

    } catch (error) {
      connection.release();
      throw error;
    }

  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// Get user orders
const getUserOrders = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { status, limit, offset } = req.query;

    let query = 'SELECT * FROM orders WHERE user_id = ?';
    let params = [user_id];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    if (limit) {
      const limitValue = Math.min(parseInt(limit) || 10, 100);
      const offsetValue = parseInt(offset) || 0;
      query += ` LIMIT ${limitValue} OFFSET ${offsetValue}`;
    }

    const connection = await pool.getConnection();
    const [orders] = await connection.execute(query, params);

    // Get items for each order
    for (let order of orders) {
      const [items] = await connection.execute(
        `SELECT oi.*, m.name, m.category 
        FROM order_items oi 
        JOIN menu_items m ON oi.menu_item_id = m.id 
        WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    connection.release();

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('Get user orders error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const connection = await pool.getConnection();
    const [orders] = await connection.execute('SELECT * FROM orders WHERE id = ? AND user_id = ?', [id, user_id]);

    if (orders.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = orders[0];

    // Get order items
    const [items] = await connection.execute(
      `SELECT oi.*, m.name, m.description, m.category 
      FROM order_items oi 
      JOIN menu_items m ON oi.menu_item_id = m.id 
      WHERE oi.order_id = ?`,
      [id]
    );

    order.items = items;

    // Get payment info
    const [payments] = await connection.execute('SELECT * FROM payments WHERE order_id = ?', [id]);
    order.payment = payments[0] || null;

    connection.release();

    return res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Get order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message
    });
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const connection = await pool.getConnection();

    // Check if order exists and belongs to user
    const [orders] = await connection.execute('SELECT status FROM orders WHERE id = ? AND user_id = ?', [id, user_id]);

    if (orders.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (orders[0].status !== 'pending' && orders[0].status !== 'confirmed') {
      connection.release();
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    // Update order status
    const [result] = await connection.execute('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', id]);

    connection.release();

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel order',
      error: error.message
    });
  }
};

// Admin: Get all orders
const getAllOrders = async (req, res) => {
  try {
    const { status, order_type, start_date, end_date, limit, offset } = req.query;

    let query = 'SELECT o.*, u.name as customer_name, u.email FROM orders o JOIN users u ON o.user_id = u.id WHERE 1=1';
    let params = [];

    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
    }

    if (order_type) {
      query += ' AND o.order_type = ?';
      params.push(order_type);
    }

    if (start_date && end_date) {
      query += ' AND DATE(o.created_at) BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY o.created_at DESC';

    if (limit) {
      const limitValue = Math.min(parseInt(limit) || 10, 100);
      const offsetValue = parseInt(offset) || 0;
      query += ` LIMIT ${limitValue} OFFSET ${offsetValue}`;
    }

    const connection = await pool.getConnection();
    const [orders] = await connection.execute(query, params);
    connection.release();

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('Get all orders error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// Admin: Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully'
    });

  } catch (error) {
    console.error('Update order status error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus
};
