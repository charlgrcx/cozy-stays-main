const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { logAction } = require('../services/auditService');

/**
 * GET /api/admin/users
 */
async function getUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/users
 */
async function createUser(req, res, next) {
  try {
    const { email, password, role } = req.body;

    // Check if user exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash: password, // Will be hashed by pre-save hook
      role,
    });

    // Audit log
    await logAction(req.session.userId, 'CREATE_USER', 'User', user._id, req.ip);

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/audit-logs
 */
async function getAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('userId', 'email');

    // Transform to include userEmail
    const transformedLogs = logs.map((log) => ({
      _id: log._id,
      userId: log.userId?._id,
      userEmail: log.userId?.email,
      action: log.action,
      targetCollection: log.targetCollection,
      targetId: log.targetId,
      ip: log.ip,
      createdAt: log.createdAt,
    }));

    res.json(transformedLogs);
  } catch (error) {
    next(error);
  }
}

module.exports = { getUsers, createUser, getAuditLogs };
