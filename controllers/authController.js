const pool = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/passwordUtils');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwtUtils');

// SMART LOGIN SYSTEM - Checks both admin and user tables
const login = async (req, res) => {
  try {
    const { email, username, password } = req.body;

    // Validate input
    if ((!email && !username) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/Username and password are required'
      });
    }

    // Query to check admin table first
    let connection;
    let adminQuery = 'SELECT * FROM admins WHERE email = ? OR username = ?';
    let userQuery = 'SELECT id, name, email, phone, role, created_at FROM users WHERE email = ?';

    connection = await pool.getConnection();

    // Check if user is admin
    const [adminRows] = await connection.execute(adminQuery, [email || username, username || email || '']);

    if (adminRows.length > 0) {
      // Admin found
      const admin = adminRows[0];

      // Verify password
      const isPasswordValid = await comparePassword(password, admin.password);

      if (!isPasswordValid) {
        connection.release();
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check if admin is active
      if (!admin.is_active) {
        connection.release();
        return res.status(403).json({
          success: false,
          message: 'Admin account is disabled'
        });
      }

      // Generate tokens
      const accessToken = generateAccessToken({
        id: admin.id,
        email: admin.email,
        username: admin.username,
        role: admin.role,
        type: 'admin'
      });

      const refreshToken = generateRefreshToken({
        id: admin.id,
        email: admin.email,
        type: 'admin'
      });

      connection.release();

      return res.status(200).json({
        success: true,
        message: 'Admin login successful!',
        data: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          username: admin.username,
          role: admin.role,
          type: 'admin'
        },
        accessToken,
        refreshToken
      });
    }

    // Check if user is customer
    const [userRows] = await connection.execute(userQuery, [email || username]);

    if (userRows.length > 0) {
      // Customer found
      const user = userRows[0];

      // Verify password
      const userPassword = await connection.execute('SELECT password FROM users WHERE id = ?', [user.id]);
      const storedPassword = userPassword[0][0].password;

      const isPasswordValid = await comparePassword(password, storedPassword);

      if (!isPasswordValid) {
        connection.release();
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check if user is active
      if (!user.is_active) {
        connection.release();
        return res.status(403).json({
          success: false,
          message: 'User account is disabled'
        });
      }

      // Generate tokens
      const accessToken = generateAccessToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        type: 'user'
      });

      const refreshToken = generateRefreshToken({
        id: user.id,
        email: user.email,
        type: 'user'
      });

      connection.release();

      return res.status(200).json({
        success: true,
        message: 'Customer login successful!',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          type: 'user'
        },
        accessToken,
        refreshToken
      });
    }

    connection.release();

    // User not found in either table
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// User Registration
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, address, city, postal_code } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    // Check if user already exists
    const connection = await pool.getConnection();
    const [existingUser] = await connection.execute('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUser.length > 0) {
      connection.release();
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user
    const [result] = await connection.execute(
      'INSERT INTO users (name, email, phone, password, address, city, postal_code, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, email, phone || null, hashedPassword, address || null, city || null, postal_code || null, 'user']
    );

    connection.release();

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: result.insertId,
        name,
        email,
        role: 'user'
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// Refresh Token
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required'
      });
    }

    const { verifyRefreshToken } = require('../utils/jwtUtils');
    const decoded = verifyRefreshToken(refreshToken);

    const newAccessToken = generateAccessToken({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      type: decoded.type
    });

    return res.status(200).json({
      success: true,
      accessToken: newAccessToken
    });

  } catch (error) {
    console.error('Token refresh error:', error);
    return res.status(403).json({
      success: false,
      message: 'Token refresh failed',
      error: error.message
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    // In a real-world scenario, you would add the token to a blacklist
    // For now, we'll just return success
    return res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message
    });
  }
};

module.exports = {
  login,
  registerUser,
  refreshAccessToken,
  logout
};
