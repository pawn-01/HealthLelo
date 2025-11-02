const mongoose = require('mongoose');

const healthRecommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['Nutrition', 'Exercise', 'Lifestyle', 'Medical', 'Wellness'],
    required: [true, 'Category is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  actionableSteps: [{
    step: {
      type: String,
      required: true,
      trim: true
    }
  }],
  externalLinks: [{
    url: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    }
  }],
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Ignored'],
    default: 'Active'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  ignoredAt: Date
}, {
  timestamps: true
});

// Index for efficient queries
healthRecommendationSchema.index({ user: 1, status: 1, createdAt: -1 });
healthRecommendationSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('HealthRecommendation', healthRecommendationSchema);

