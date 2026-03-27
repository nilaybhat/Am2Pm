const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Public routes
router.post('/login', authController.login);
router.post('/register', authController.registerUser);
router.post('/refresh-token', authController.refreshAccessToken);
router.post('/logout', authController.logout);

module.exports = router;
