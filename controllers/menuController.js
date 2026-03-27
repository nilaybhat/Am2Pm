const pool = require('../config/database');

// Get all menu items
const getMenuItems = async (req, res) => {
  try {
    const { category, available_only } = req.query;
    let query = 'SELECT * FROM menu_items WHERE 1=1';
    let params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (available_only === 'true') {
      query += ' AND is_available = TRUE';
    }

    query += ' ORDER BY category, name';

    const connection = await pool.getConnection();
    const [items] = await connection.execute(query, params);
    connection.release();

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });

  } catch (error) {
    console.error('Get menu items error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch menu items',
      error: error.message
    });
  }
};

// Get single menu item
const getMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();
    const [items] = await connection.execute('SELECT * FROM menu_items WHERE id = ?', [id]);
    connection.release();

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: items[0]
    });

  } catch (error) {
    console.error('Get menu item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch menu item',
      error: error.message
    });
  }
};

// Add menu item (Admin only)
const addMenuItem = async (req, res) => {
  try {
    const { name, description, category, price, image_url } = req.body;

    if (!name || !category || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, and price are required'
      });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO menu_items (name, description, category, price, image_url, is_available) VALUES (?, ?, ?, ?, ?, TRUE)',
      [name, description || null, category, price, image_url || null]
    );
    connection.release();

    return res.status(201).json({
      success: true,
      message: 'Menu item added successfully',
      data: {
        id: result.insertId,
        name,
        category,
        price
      }
    });

  } catch (error) {
    console.error('Add menu item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add menu item',
      error: error.message
    });
  }
};

// Update menu item (Admin only)
const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, price, image_url, is_available } = req.body;

    const connection = await pool.getConnection();

    // Build dynamic update query
    let updateFields = [];
    let params = [];

    if (name !== undefined) { updateFields.push('name = ?'); params.push(name); }
    if (description !== undefined) { updateFields.push('description = ?'); params.push(description); }
    if (category !== undefined) { updateFields.push('category = ?'); params.push(category); }
    if (price !== undefined) { updateFields.push('price = ?'); params.push(price); }
    if (image_url !== undefined) { updateFields.push('image_url = ?'); params.push(image_url); }
    if (is_available !== undefined) { updateFields.push('is_available = ?'); params.push(is_available); }

    if (updateFields.length === 0) {
      connection.release();
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    params.push(id);
    const query = `UPDATE menu_items SET ${updateFields.join(', ')} WHERE id = ?`;

    const [result] = await connection.execute(query, params);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Menu item updated successfully'
    });

  } catch (error) {
    console.error('Update menu item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update menu item',
      error: error.message
    });
  }
};

// Delete menu item (Admin only)
const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();
    const [result] = await connection.execute('DELETE FROM menu_items WHERE id = ?', [id]);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully'
    });

  } catch (error) {
    console.error('Delete menu item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete menu item',
      error: error.message
    });
  }
};

// Get categories
const getCategories = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [categories] = await connection.execute('SELECT DISTINCT category FROM menu_items ORDER BY category');
    connection.release();

    const categoryList = categories.map(cat => cat.category);

    return res.status(200).json({
      success: true,
      data: categoryList
    });

  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

module.exports = {
  getMenuItems,
  getMenuItem,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getCategories
};
