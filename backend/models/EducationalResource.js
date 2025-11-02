const mongoose = require('mongoose');

const educationalResourceSchema = new mongoose.Schema({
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
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['Article', 'Video', 'Podcast', 'Infographic', 'E-book'],
    required: [true, 'Resource type is required']
  },
  category: {
    type: String,
    enum: ['Nutrition', 'Exercise', 'Mental Health', 'Chronic Disease', 'Prevention', 'Wellness', 'Medical', 'General'],
    required: [true, 'Category is required']
  },
  content: {
    url: {
      type: String,
      required: [true, 'Content URL is required'],
      trim: true
    },
    duration: Number, // For video/podcast in minutes
    author: String,
    source: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  views: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  publishDate: {
    type: Date,
    default: Date.now
  },
  language: {
    type: String,
    default: 'en'
  }
}, {
  timestamps: true
});

// Indexes for search and filtering
educationalResourceSchema.index({ category: 1, type: 1, createdAt: -1 });
educationalResourceSchema.index({ isFeatured: 1, createdAt: -1 });

// Text search index for search functionality
educationalResourceSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text'
});

module.exports = mongoose.model('EducationalResource', educationalResourceSchema);

