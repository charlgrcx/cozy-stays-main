const AuditLog = require('../models/AuditLog');

/**
 * Log an admin action to the audit trail
 */
async function logAction(userId, action, targetCollection, targetId, ip) {
  try {
    await AuditLog.create({
      userId,
      action,
      targetCollection,
      targetId,
      ip: ip || 'unknown',
    });
  } catch (error) {
    console.error('Failed to log audit action:', error);
    // Don't throw - audit logging should not break main operation
  }
}

module.exports = { logAction };
