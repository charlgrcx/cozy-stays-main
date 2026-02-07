const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    maxlength: 50,
  },
  targetCollection: {
    type: String,
    required: true,
    maxlength: 50,
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  ip: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Add user email when querying
auditLogSchema.virtual('userEmail', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
