const mongoose = require('mongoose');

const resourceRatingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EducationalResource',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  review: {
    type: String,
    trim: true,
    maxlength: [1000, 'Review cannot exceed 1000 characters']
  }
}, {
  timestamps: true
});

// Prevent duplicate ratings from same user
resourceRatingSchema.index({ user: 1, resource: 1 }, { unique: true });
resourceRatingSchema.index({ resource: 1, rating: 1 });

module.exports = mongoose.model('ResourceRating', resourceRatingSchema);

