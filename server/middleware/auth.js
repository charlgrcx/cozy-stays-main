/**
 * Check if authenticated
 */
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
}

/**
 * Check if user is ADMIN
 */
function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (req.session.userRole !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}

/**
 * Attach user info to request
 */
async function attachUser(req, res, next) {
  if (req.session.userId) {
    req.userId = req.session.userId;
    req.userRole = req.session.userRole;
  }
  next();
}

module.exports = { requireAuth, requireAdmin, attachUser };
