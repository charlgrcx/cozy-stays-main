const Room = require('../models/Room');
const RoomImage = require('../models/RoomImage');
const BlockedDate = require('../models/BlockedDate');
const BookingRequest = require('../models/BookingRequest');
const { v4: uuidv4 } = require('uuid');

/**
 * GET /api/room
 */
async function getRoom(req, res, next) {
  try {
    const room = await Room.getSingleton();
    res.json(room);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/photos
 */
async function getPhotos(req, res, next) {
  try {
    const photos = await RoomImage.find().sort({ createdAt: 1 });
    res.json(photos);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/availability
 */
async function getAvailability(req, res, next) {
  try {
    const blockedDates = await BlockedDate.find({
      endDate: { $gte: new Date() },
    }).sort({ startDate: 1 });
    
    res.json(blockedDates);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/booking
 */
async function submitBooking(req, res, next) {
  try {
    const { checkIn, checkOut, guests, fullName, email, phone, message } = req.body;

    // Validate dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    // Check for date conflicts
    const conflicts = await BlockedDate.findOne({
      $or: [
        { startDate: { $lte: checkOutDate }, endDate: { $gte: checkInDate } },
      ],
    });

    if (conflicts) {
      return res.status(409).json({ 
        message: 'Selected dates are not available. Please choose different dates.' 
      });
    }

    // Create booking request
    const booking = await BookingRequest.create({
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      fullName,
      email,
      phone,
      message,
    });

    // Return confirmation (don't expose internal ID)
    res.status(201).json({
      message: 'Booking request submitted successfully',
      confirmationId: uuidv4().slice(0, 8).toUpperCase(),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getRoom, getPhotos, getAvailability, submitBooking };
