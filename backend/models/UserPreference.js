const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  dashboard: {
    widgets: {
      personalInfo: { type: Boolean, default: true },
      fitnessSummary: { type: Boolean, default: true },
      vitalsOverview: { type: Boolean, default: true },
      recommendations: { type: Boolean, default: true },
      appointments: { type: Boolean, default: true },
      progressCharts: { type: Boolean, default: true },
      alerts: { type: Boolean, default: true },
      socialFeed: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true }
    },
    layout: {
      type: String,
      enum: ['grid', 'list', 'compact'],
      default: 'grid'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('UserPreference', userPreferenceSchema);

