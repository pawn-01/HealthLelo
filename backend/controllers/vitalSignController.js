const VitalSign = require('../models/VitalSign');
const checkVitalSignAbnormal = require('../utils/checkVitalSignAbnormal');
const notificationService = require('../services/notificationService');

// @desc    Record vital sign
// @route   POST /api/v1/vital-signs
// @access  Private
exports.recordVitalSign = async (req, res, next) => {
  try {
    const { type, value, systolic, diastolic, unit, notes, date } = req.body;

    // Validation
    if (!type || value === undefined) {
      return res.status(400).json({
        error: 'Type and value are required'
      });
    }

    // For blood pressure, both systolic and diastolic are required
    if (type === 'Blood Pressure' && (!systolic || !diastolic)) {
      return res.status(400).json({
        error: 'Systolic and diastolic values are required for blood pressure'
      });
    }

    // Enhanced validation for realistic ranges
    if (type === 'Blood Pressure') {
      if (systolic < 70 || systolic > 250) {
        return res.status(400).json({
          error: 'Systolic pressure must be between 70-250 mmHg'
        });
      }
      if (diastolic < 40 || diastolic > 150) {
        return res.status(400).json({
          error: 'Diastolic pressure must be between 40-150 mmHg'
        });
      }
    } else if (type === 'Heart Rate') {
      if (value < 40 || value > 200) {
        return res.status(400).json({
          error: 'Heart rate must be between 40-200 bpm'
        });
      }
    } else if (type === 'Weight') {
      if (value < 20 || value > 500) {
        return res.status(400).json({
          error: 'Weight must be between 20-500 kg'
        });
      }
    } else if (type === 'Blood Sugar') {
      if (value < 50 || value > 400) {
        return res.status(400).json({
          error: 'Blood sugar must be between 50-400 mg/dL'
        });
      }
    } else if (type === 'Cholesterol') {
      if (value < 100 || value > 400) {
        return res.status(400).json({
          error: 'Cholesterol must be between 100-400 mg/dL'
        });
      }
    } else if (type === 'Temperature') {
      const tempValue = value;
      const tempUnit = unit || '°F';
      
      // Validate based on unit
      if (tempUnit === '°C' || tempUnit === 'C') {
        if (tempValue < 34 || tempValue > 42) {
          return res.status(400).json({
            error: 'Temperature must be between 34-42°C'
          });
        }
      } else {
        if (tempValue < 93 || tempValue > 108) {
          return res.status(400).json({
            error: 'Temperature must be between 93-108°F'
          });
        }
      }
    }

    // Validate date is not in the future
    const recordDate = date ? new Date(date) : new Date();
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (recordDate > today) {
      return res.status(400).json({
        error: 'Cannot record vital signs for future dates'
      });
    }

    // Check if value is abnormal (pass unit for temperature conversion)
    const isAbnormal = checkVitalSignAbnormal(type, value, systolic, diastolic, unit);

    // Create vital sign record
    const vitalSign = await VitalSign.create({
      user: req.user._id,
      type,
      value,
      systolic,
      diastolic,
      unit,
      notes,
      isAbnormal,
      date: date || new Date()
    });

    // Populate the created vital sign to ensure all fields are returned
    const populatedVitalSign = await VitalSign.findById(vitalSign._id).lean();

    // Create alert and notification if abnormal
    if (isAbnormal) {
      try {
        await notificationService.createAbnormalVitalSignAlert(
          req.user._id,
          populatedVitalSign,
          { type, value, systolic, diastolic, unit }
        );
      } catch (alertError) {
        console.error('Error creating alert:', alertError);
        // Don't fail the vital sign creation if alert fails
      }
    }

    res.status(201).json({
      message: 'Vital sign recorded successfully',
      vitalSign: populatedVitalSign,
      alert: isAbnormal ? 'Warning: This reading is outside the normal range. An alert has been created and you will be notified.' : null,
      isAbnormal
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all vital signs
// @route   GET /api/v1/vital-signs
// @access  Private
exports.getVitalSigns = async (req, res, next) => {
  try {
    const { type, startDate, endDate, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: req.user._id };

    if (type) {
      query.type = type;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sort by createdAt first (most recent by creation time), then by date for consistency
    // This ensures the latest vitals by creation time are always returned first
    const vitalSigns = await VitalSign.find(query)
      .sort({ createdAt: -1, date: -1, _id: -1 }) // Add _id for consistent sorting
      .skip(skip)
      .limit(parseInt(limit))
      .lean(); // Use lean() for better performance

    const total = await VitalSign.countDocuments(query);

    // Get abnormal readings count
    const abnormalCount = await VitalSign.countDocuments({
      ...query,
      isAbnormal: true
    });

    // Calculate averages for each type
    const averages = {};
    const types = await VitalSign.distinct('type', { user: req.user._id });
    
    for (const vitalType of types) {
      const readings = await VitalSign.find({ user: req.user._id, type: vitalType });
      if (readings.length > 0) {
        const sum = readings.reduce((acc, reading) => acc + reading.value, 0);
        averages[vitalType] = (sum / readings.length).toFixed(2);
      }
    }

    res.status(200).json({
      vitalSigns,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      summary: {
        abnormalCount,
        averages
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vital sign
// @route   GET /api/v1/vital-signs/:id
// @access  Private
exports.getVitalSign = async (req, res, next) => {
  try {
    const vitalSign = await VitalSign.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vitalSign) {
      return res.status(404).json({
        error: 'Vital sign not found'
      });
    }

    res.status(200).json({
      vitalSign
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vital sign
// @route   PUT /api/v1/vital-signs/:id
// @access  Private
exports.updateVitalSign = async (req, res, next) => {
  try {
    let vitalSign = await VitalSign.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vitalSign) {
      return res.status(404).json({
        error: 'Vital sign not found'
      });
    }

    const { type, value, systolic, diastolic, unit, notes, date } = req.body;

    // Update fields
    if (type) vitalSign.type = type;
    if (value !== undefined) vitalSign.value = value;
    if (systolic !== undefined) vitalSign.systolic = systolic;
    if (diastolic !== undefined) vitalSign.diastolic = diastolic;
    if (unit) vitalSign.unit = unit;
    if (notes !== undefined) vitalSign.notes = notes;
    if (date) vitalSign.date = date;

    // Recheck if abnormal (pass unit for temperature conversion)
    vitalSign.isAbnormal = checkVitalSignAbnormal(
      vitalSign.type, 
      vitalSign.value, 
      vitalSign.systolic, 
      vitalSign.diastolic,
      vitalSign.unit
    );

    await vitalSign.save();

    res.status(200).json({
      message: 'Vital sign updated successfully',
      vitalSign,
      alert: vitalSign.isAbnormal ? 'Warning: This reading is outside the normal range. Please consult with your healthcare provider.' : null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vital sign
// @route   DELETE /api/v1/vital-signs/:id
// @access  Private
exports.deleteVitalSign = async (req, res, next) => {
  try {
    const vitalSign = await VitalSign.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vitalSign) {
      return res.status(404).json({
        error: 'Vital sign not found'
      });
    }

    await vitalSign.deleteOne();

    res.status(200).json({
      message: 'Vital sign deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

