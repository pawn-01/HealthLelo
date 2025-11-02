const mongoose = require('mongoose');

const newsFeedSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['Health Tip', 'Wellness News', 'Feature Update', 'Community Post', 'Achievement Spotlight'],
    required: true
  },
  imageUrl: {
    type: String
  },
  linkUrl: {
    type: String
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  targetAudience: {
    type: String,
    enum: ['All', 'New Users', 'Active Users', 'Fitness Enthusiasts', 'Health Conscious'],
    default: 'All'
  }
}, {
  timestamps: true
});

newsFeedSchema.index({ isActive: 1, publishedAt: -1 });
newsFeedSchema.index({ type: 1, priority: 1 });

module.exports = mongoose.model('NewsFeed', newsFeedSchema);

