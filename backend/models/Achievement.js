const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'First Steps', 'Week Warrior', 'Month Master', 'Year Champion',
      'Vital Tracker', 'Consistent Logger', 'Goal Achiever',
      'Fitness Enthusiast', 'Health Advocate', 'Streak Master',
      'Perfect Week', 'Milestone', 'Early Bird', 'Night Owl',
      'Social Butterfly', 'Resource Seeker', 'Recommendation Follower'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🏆'
  },
  points: {
    type: Number,
    default: 10
  },
  unlockedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

achievementSchema.index({ user: 1, type: 1 }, { unique: true });
achievementSchema.index({ user: 1, unlockedAt: -1 });

module.exports = mongoose.model('Achievement', achievementSchema);

