const { verifyAccessToken } = require('../utils/jwtUtils');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token required' 
      });
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ 
      success: false, 
      message: 'Invalid or expired token',
      error: error.message 
    });
  }
};

// Middleware to check user role
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not authenticated' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Required role: ${allowedRoles.join(', ')}` 
      });
    }

    next();
  };
};

// Middleware for admin only access
const adminOnly = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'super_admin' && req.user.role !== 'owner' && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin access required' 
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Authorization error',
      error: error.message 
    });
  }
};

// Middleware for super admin only
const superAdminOnly = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Super admin access required' 
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Authorization error',
      error: error.message 
    });
  }
};

module.exports = {
  authenticateToken,
  authorizeRole,
  adminOnly,
  superAdminOnly
};
