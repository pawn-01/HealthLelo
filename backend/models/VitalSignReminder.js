const mongoose = require('mongoose');

const vitalSignReminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vitalSignType: {
    type: String,
    enum: ['Blood Pressure', 'Heart Rate', 'Weight', 'Blood Sugar', 'Cholesterol', 'Temperature'],
    required: [true, 'Vital sign type is required']
  },
  frequency: {
    type: String,
    enum: ['Daily', 'Weekly', 'Bi-weekly', 'Monthly', 'Custom'],
    required: true,
    default: 'Daily'
  },
  customDays: [{
    type: Number, // 0 = Sunday, 1 = Monday, etc.
    min: 0,
    max: 6
  }],
  time: {
    type: String, // e.g., "09:00"
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastReminderSent: Date,
  nextReminderDate: Date
}, {
  timestamps: true
});

// Index for efficient queries
vitalSignReminderSchema.index({ user: 1, isActive: 1, nextReminderDate: 1 });
vitalSignReminderSchema.index({ user: 1, vitalSignType: 1 });

module.exports = mongoose.model('VitalSignReminder', vitalSignReminderSchema);

