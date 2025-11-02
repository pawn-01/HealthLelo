const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vitalSign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VitalSign',
    required: true
  },
  vitalSignType: {
    type: String,
    required: true
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  value: {
    type: Number,
    required: true
  },
  normalRange: {
    min: Number,
    max: Number
  },
  message: {
    type: String,
    required: true
  },
  isAcknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: {
    type: Date
  },
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationSentAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
alertSchema.index({ user: 1, isAcknowledged: 1, createdAt: -1 });
alertSchema.index({ user: 1, vitalSignType: 1 });

module.exports = mongoose.model('Alert', alertSchema);

