const User = require('../models/User');
const { logAction } = require('../services/auditService');

/**
 * POST /api/admin/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Regenerate session on login (security best practice)
    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.userId = user._id;
      req.session.userRole = user.role;

      // Log login action
      logAction(user._id, 'LOGIN', 'User', user._id, req.ip);

      res.json({ user: user.toJSON() });
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/logout
 */
async function logout(req, res, next) {
  try {
    const userId = req.session.userId;
    
    req.session.destroy((err) => {
      if (err) return next(err);
      
      if (userId) {
        logAction(userId, 'LOGOUT', 'User', userId, req.ip);
      }

      res.clearCookie('connect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/me
 */
async function me(req, res, next) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    res.json(user.toJSON());
  } catch (error) {
    next(error);
  }
}

module.exports = { login, logout, me };
