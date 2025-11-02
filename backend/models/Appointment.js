const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HealthcareProvider',
    required: true
  },
  type: {
    type: String,
    enum: ['Consultation', 'Follow-up', 'Check-up', 'Emergency', 'Video Chat', 'Phone Call'],
    required: [true, 'Appointment type is required']
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required']
  },
  duration: {
    type: Number,
    default: 30, // minutes
    min: [5, 'Duration must be at least 5 minutes']
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  reminderDate: Date,
  dataShared: {
    type: Boolean,
    default: false
  },
  sharedDataTypes: [{
    type: String,
    enum: ['Fitness Activities', 'Vital Signs', 'Medical Conditions', 'Profile', 'All']
  }]
}, {
  timestamps: true
});

// Index for efficient queries
appointmentSchema.index({ user: 1, scheduledDate: 1 });
appointmentSchema.index({ provider: 1, scheduledDate: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);

