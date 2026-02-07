const BlockedDate = require('../models/BlockedDate');
const { logAction } = require('../services/auditService');

/**
 * GET /api/admin/blocked-dates
 */
async function getBlockedDates(req, res, next) {
  try {
    const blockedDates = await BlockedDate.find().sort({ startDate: 1 });
    res.json(blockedDates);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/blocked-dates
 */
async function addBlockedDate(req, res, next) {
  try {
    const { startDate, endDate, reason } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return res.status(400).json({ message: 'End date must be on or after start date' });
    }

    const blockedDate = await BlockedDate.create({
      startDate: start,
      endDate: end,
      reason,
    });

    // Audit log
    await logAction(req.session.userId, 'CREATE', 'BlockedDate', blockedDate._id, req.ip);

    res.status(201).json(blockedDate);
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/blocked-dates/:id
 */
async function deleteBlockedDate(req, res, next) {
  try {
    const blockedDate = await BlockedDate.findById(req.params.id);
    
    if (!blockedDate) {
      return res.status(404).json({ message: 'Blocked date not found' });
    }

    await blockedDate.deleteOne();

    // Audit log
    await logAction(req.session.userId, 'DELETE', 'BlockedDate', req.params.id, req.ip);

    res.json({ message: 'Blocked date removed successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = { getBlockedDates, addBlockedDate, deleteBlockedDate };
