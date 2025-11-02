const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    trim: true
  },
  age: {
    type: Number,
    min: [0, 'Age must be a positive number'],
    max: [150, 'Age must be a realistic number']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer not to say']
  },
  height: {
    value: {
      type: Number,
      min: [0, 'Height must be a positive number']
    },
    unit: {
      type: String,
      enum: ['cm', 'ft'],
      default: 'cm'
    }
  },
  weight: {
    value: {
      type: Number,
      min: [0, 'Weight must be a positive number']
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  medicalConditions: [{
    type: String,
    trim: true
  }],
  fitnessGoals: [{
    goal: {
      type: String,
      required: true,
      trim: true
    },
    progress: {
      type: Number,
      default: 0,
      min: 0
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Note: Vital signs are stored in separate VitalSign collection
  // This field is kept for backward compatibility with API responses
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
profileSchema.index({ user: 1 }, { unique: true });
profileSchema.index({ 'medicalConditions': 'text', 'name': 'text' });

module.exports = mongoose.model('Profile', profileSchema);

