const mongoose = require('mongoose');

const savedResourceSchema = new mongoose.Schema({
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
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

// Prevent duplicate saves
savedResourceSchema.index({ user: 1, resource: 1 }, { unique: true });

module.exports = mongoose.model('SavedResource', savedResourceSchema);

