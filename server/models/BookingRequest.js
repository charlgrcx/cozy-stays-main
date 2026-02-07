const mongoose = require('mongoose');

const bookingRequestSchema = new mongoose.Schema({
  checkIn: {
    type: Date,
    required: true,
  },
  checkOut: {
    type: Date,
    required: true,
  },
  guests: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
  },
  fullName: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    maxlength: 255,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    maxlength: 20,
    trim: true,
  },
  message: {
    type: String,
    maxlength: 1000,
    trim: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
    default: 'PENDING',
  },
  adminNote: {
    type: String,
    maxlength: 500,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Validate checkOut > checkIn
bookingRequestSchema.pre('save', function(next) {
  if (this.checkOut <= this.checkIn) {
    return next(new Error('Check-out must be after check-in'));
  }
  next();
});

module.exports = mongoose.model('BookingRequest', bookingRequestSchema);
