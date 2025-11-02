const mongoose = require('mongoose');

const fitnessActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['Running', 'Cycling', 'Gym Workout', 'Walking', 'Swimming', 'Yoga', 'Other'],
    required: [true, 'Activity type is required']
  },
  duration: {
    value: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [0, 'Duration must be a positive number']
    },
    unit: {
      type: String,
      enum: ['minutes', 'hours'],
      default: 'minutes'
    }
  },
  distance: {
    value: {
      type: Number,
      min: [0, 'Distance must be a positive number']
    },
    unit: {
      type: String,
      enum: ['km', 'miles', 'meters'],
      default: 'km'
    }
  },
  intensity: {
    type: String,
    enum: ['Low', 'Moderate', 'High', 'Very High'],
    required: [true, 'Intensity is required']
  },
  calories: {
    type: Number,
    min: [0, 'Calories must be a positive number'],
    default: 0
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
fitnessActivitySchema.index({ user: 1, date: -1 });
fitnessActivitySchema.index({ user: 1, activityType: 1, date: -1 });
fitnessActivitySchema.index({ user: 1, date: 1 }); // For date range queries

module.exports = mongoose.model('FitnessActivity', fitnessActivitySchema);

