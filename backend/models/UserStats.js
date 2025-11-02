const mongoose = require('mongoose');

const userStatsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  points: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivityDate: {
    type: Date
  },
  totalActivities: {
    type: Number,
    default: 0
  },
  totalVitalLogs: {
    type: Number,
    default: 0
  },
  totalRecommendationsCompleted: {
    type: Number,
    default: 0
  },
  badges: [{
    type: String
  }],
  weeklyStats: {
    activities: { type: Number, default: 0 },
    calories: { type: Number, default: 0 },
    vitalLogs: { type: Number, default: 0 }
  },
  monthlyStats: {
    activities: { type: Number, default: 0 },
    calories: { type: Number, default: 0 },
    vitalLogs: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('UserStats', userStatsSchema);

