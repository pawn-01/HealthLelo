const mongoose = require('mongoose');

const activityGoalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['Running', 'Cycling', 'Gym Workout', 'Walking', 'Swimming', 'Yoga', 'Other'],
    required: true
  },
  targetMetric: {
    type: String,
    enum: ['duration', 'distance', 'calories', 'frequency'],
    required: true
  },
  targetValue: {
    type: Number,
    required: true,
    min: [0, 'Target value must be positive']
  },
  unit: String,
  period: {
    type: String,
    enum: ['Daily', 'Weekly', 'Monthly'],
    required: true,
    default: 'Weekly'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
activityGoalSchema.index({ user: 1, isActive: 1 });
activityGoalSchema.index({ user: 1, activityType: 1, isActive: 1 });

module.exports = mongoose.model('ActivityGoal', activityGoalSchema);

