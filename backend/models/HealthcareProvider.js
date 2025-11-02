const mongoose = require('mongoose');

const healthcareProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Provider name is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['Doctor', 'Nurse', 'Insurance Company', 'Hospital', 'Clinic', 'Other'],
    required: [true, 'Provider type is required']
  },
  specialty: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  website: {
    type: String,
    trim: true
  },
  availability: {
    days: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }],
    startTime: String, // e.g., "09:00"
    endTime: String // e.g., "17:00"
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
healthcareProviderSchema.index({ isVerified: 1, type: 1, rating: -1 });
healthcareProviderSchema.index({ specialty: 'text', name: 'text' });
healthcareProviderSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('HealthcareProvider', healthcareProviderSchema);

