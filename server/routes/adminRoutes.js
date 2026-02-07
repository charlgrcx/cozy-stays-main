const express = require('express');
const router = express.Router();

const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

const { updateRoom } = require('../controllers/roomController');
const { upload, uploadPhoto, deletePhoto } = require('../controllers/photoController');
const { getBookings, updateBookingStatus } = require('../controllers/bookingController');
const { getBlockedDates, addBlockedDate, deleteBlockedDate } = require('../controllers/blockedDateController');
const { getUsers, createUser, getAuditLogs } = require('../controllers/userController');

// All admin routes require authentication
router.use(requireAuth);

// Room
router.put('/room', validate(schemas.roomUpdate), updateRoom);

// Photos
router.post('/photos', upload.single('image'), uploadPhoto);
router.delete('/photos/:id', deletePhoto);

// Bookings
router.get('/bookings', getBookings);
router.patch('/bookings/:id/status', validate(schemas.statusUpdate), updateBookingStatus);

// Blocked Dates
router.get('/blocked-dates', getBlockedDates);
router.post('/blocked-dates', validate(schemas.blockedDate), addBlockedDate);
router.delete('/blocked-dates/:id', deleteBlockedDate);

// Admin-only routes
router.get('/users', requireAdmin, getUsers);
router.post('/users', requireAdmin, validate(schemas.createUser), createUser);
router.get('/audit-logs', requireAdmin, getAuditLogs);

module.exports = router;
