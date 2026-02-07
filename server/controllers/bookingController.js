const BookingRequest = require('../models/BookingRequest');
const BlockedDate = require('../models/BlockedDate');
const { logAction } = require('../services/auditService');

/**
 * GET /api/admin/bookings
 */
async function getBookings(req, res, next) {
  try {
    const { status } = req.query;
    
    const filter = {};
    if (status && ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
      filter.status = status;
    }

    const bookings = await BookingRequest.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/bookings/:id/status
 */
async function updateBookingStatus(req, res, next) {
  try {
    const { status, adminNote } = req.body;
    
    const booking = await BookingRequest.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const previousStatus = booking.status;
    booking.status = status;
    if (adminNote !== undefined) {
      booking.adminNote = adminNote;
    }
    await booking.save();

    // If approved, automatically block the dates
    if (status === 'APPROVED' && previousStatus !== 'APPROVED') {
      await BlockedDate.create({
        startDate: booking.checkIn,
        endDate: booking.checkOut,
        reason: `Booked - Guest: ${booking.fullName}`,
      });
    }

    // Audit log
    const action = status === 'APPROVED' ? 'APPROVE_BOOKING' : 
                   status === 'REJECTED' ? 'REJECT_BOOKING' : 'UPDATE';
    await logAction(req.session.userId, action, 'BookingRequest', booking._id, req.ip);

    res.json(booking);
  } catch (error) {
    next(error);
  }
}

module.exports = { getBookings, updateBookingStatus };
