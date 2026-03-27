const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// Public routes
router.get('/', menuController.getMenuItems);
router.get('/categories', menuController.getCategories);
router.get('/:id', menuController.getMenuItem);

// Admin routes
router.post('/', authenticateToken, adminOnly, menuController.addMenuItem);
router.put('/:id', authenticateToken, adminOnly, menuController.updateMenuItem);
router.delete('/:id', authenticateToken, adminOnly, menuController.deleteMenuItem);

module.exports = router;
