const mongoose = require('mongoose');

const roomImageSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
    maxlength: 255,
  },
  mimeType: {
    type: String,
    required: true,
    enum: ['image/jpeg', 'image/png', 'image/webp'],
  },
  size: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Virtual for URL
roomImageSchema.virtual('url').get(function() {
  return `/uploads/${this.filename}`;
});

roomImageSchema.set('toJSON', { virtuals: true });
roomImageSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('RoomImage', roomImageSchema);
