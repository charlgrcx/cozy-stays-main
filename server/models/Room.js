const mongoose = require('mongoose');

// Singleton pattern - only one room document allowed
const roomSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 100,
    default: 'Mendoza Spring Residences',
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000,
    default: 'Welcome to Mendoza Spring Residences, a meticulously designed sanctuary.',
  },
  pricePerNight: {
    type: Number,
    required: true,
    min: 1,
    default: 150,
  },
  amenities: {
    type: [String],
    default: ['WiFi', 'Parking', 'Kitchen', 'TV'],
  },
  rules: {
    type: String,
    maxlength: 2000,
    default: 'Check-in: 3 PM, Check-out: 11 AM. No smoking. Maximum 2 guests.',
  },
  locationText: {
    type: String,
    maxlength: 500,
    default: 'Downtown District - Close to restaurants and attractions.',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure singleton
roomSchema.statics.getSingleton = async function() {
  let room = await this.findOne();
  if (!room) {
    room = await this.create({});
  }
  return room;
};

roomSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Room', roomSchema);
