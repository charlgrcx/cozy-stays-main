const mongoose = require('mongoose');

const blockedDateSchema = new mongoose.Schema({
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  reason: {
    type: String,
    maxlength: 200,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Validate endDate >= startDate
blockedDateSchema.pre('save', function(next) {
  if (this.endDate < this.startDate) {
    return next(new Error('End date must be on or after start date'));
  }
  next();
});

module.exports = mongoose.model('BlockedDate', blockedDateSchema);
