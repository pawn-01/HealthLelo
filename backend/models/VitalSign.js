const mongoose = require('mongoose');

const vitalSignSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['Blood Pressure', 'Heart Rate', 'Weight', 'Blood Sugar', 'Cholesterol', 'Temperature'],
    required: [true, 'Vital sign type is required']
  },
  systolic: {
    type: Number,
    min: [0, 'Systolic pressure must be a positive number']
  },
  diastolic: {
    type: Number,
    min: [0, 'Diastolic pressure must be a positive number']
  },
  value: {
    type: Number,
    required: [true, 'Value is required'],
    min: [0, 'Value must be a positive number']
  },
  unit: {
    type: String,
    required: true,
    default: function() {
      const unitMap = {
        'Blood Pressure': 'mmHg',
        'Heart Rate': 'bpm',
        'Weight': 'kg',
        'Blood Sugar': 'mg/dL',
        'Cholesterol': 'mg/dL',
        'Temperature': '°F'
      };
      return unitMap[this.type] || '';
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  isAbnormal: {
    type: Boolean,
    default: false
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
vitalSignSchema.index({ user: 1, date: -1 });
vitalSignSchema.index({ user: 1, type: 1, date: -1 });

module.exports = mongoose.model('VitalSign', vitalSignSchema);

