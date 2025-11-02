const FitnessActivity = require('../models/FitnessActivity');
const Profile = require('../models/Profile');
const calculateCalories = require('../utils/calculateCalories');

// @desc    Log fitness activity
// @route   POST /api/v1/fitness-activities
// @access  Private
exports.logActivity = async (req, res, next) => {
  try {
    const { activityType, duration, distance, intensity, notes, date } = req.body;

    // Validation
    if (!activityType || !duration || !intensity) {
      return res.status(400).json({
        error: 'Activity type, duration, and intensity are required'
      });
    }

    // Validate duration
    const durationMinutes = duration.unit === 'hours' 
      ? duration.value * 60 
      : duration.value;

    if (durationMinutes <= 0) {
      return res.status(400).json({
        error: 'Duration must be greater than 0'
      });
    }

    // Validate unrealistic duration (more than 12 hours)
    if (durationMinutes > 720) {
      return res.status(400).json({
        error: 'Duration cannot exceed 12 hours. Please enter a realistic value.'
      });
    }

    // Validate distance and duration combination if distance is provided
    if (distance && distance.value > 0) {
      const distanceKm = distance.unit === 'km'
        ? distance.value
        : distance.unit === 'miles'
        ? distance.value * 1.60934
        : distance.value / 1000;

      const avgSpeedKmh = distanceKm / (durationMinutes / 60);

      // Unrealistic speeds validation
      if (activityType === 'Running' && avgSpeedKmh > 30) {
        return res.status(400).json({
          error: 'Distance and duration combination is unrealistic for running. Average speed cannot exceed 30 km/h.'
        });
      }
      if (activityType === 'Cycling' && avgSpeedKmh > 50) {
        return res.status(400).json({
          error: 'Distance and duration combination is unrealistic for cycling. Average speed cannot exceed 50 km/h.'
        });
      }
      if (activityType === 'Walking' && avgSpeedKmh > 8) {
        return res.status(400).json({
          error: 'Distance and duration combination is unrealistic for walking. Average speed cannot exceed 8 km/h.'
        });
      }
      if (activityType === 'Swimming' && avgSpeedKmh > 8) {
        return res.status(400).json({
          error: 'Distance and duration combination is unrealistic for swimming.'
        });
      }
    }

    // Validate date
    const activityDate = date ? new Date(date) : new Date();
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (activityDate > today) {
      return res.status(400).json({
        error: 'Date cannot be in the future'
      });
    }

    // Validate date not too far in past (more than 1 year)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (activityDate < oneYearAgo) {
      return res.status(400).json({
        error: 'Date cannot be more than 1 year in the past'
      });
    }

    // Get user profile for weight (for calorie calculation)
    const profile = await Profile.findOne({ user: req.user._id });
    const weightKg = profile?.weight?.unit === 'kg' 
      ? profile.weight.value 
      : profile?.weight?.value ? profile.weight.value * 0.453592 : 70;

    // Calculate calories
    const calories = calculateCalories(activityType, durationMinutes, intensity, weightKg);

    // Validate calories are reasonable (not negative or extremely high)
    if (calories < 0 || calories > 10000) {
      return res.status(400).json({
        error: 'Calculated calories are unrealistic. Please check your input values.'
      });
    }

    // Create activity
    const activity = await FitnessActivity.create({
      user: req.user._id,
      activityType,
      duration,
      distance,
      intensity,
      calories,
      notes,
      date: activityDate
    });

    res.status(201).json({
      message: 'Fitness activity logged successfully',
      activity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all fitness activities
// @route   GET /api/v1/fitness-activities
// @access  Private
exports.getActivities = async (req, res, next) => {
  try {
    const { activityType, startDate, endDate, page = 1, limit = 1000 } = req.query;

    // Build query
    const query = { user: req.user._id };

    if (activityType) {
      query.activityType = activityType;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Pagination - use high limit by default to show all activities
    const limitNum = parseInt(limit) || 1000;
    const skip = (parseInt(page) - 1) * limitNum;

    const activities = await FitnessActivity.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await FitnessActivity.countDocuments(query);

    // Calculate summaries
    const totalCalories = activities.reduce((sum, act) => sum + (act.calories || 0), 0);
    const totalDuration = activities.reduce((sum, act) => {
      const minutes = act.duration.unit === 'hours' ? act.duration.value * 60 : act.duration.value;
      return sum + minutes;
    }, 0);

    res.status(200).json({
      activities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      summaries: {
        totalActivities: activities.length,
        totalCalories,
        totalDurationMinutes: totalDuration
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single fitness activity
// @route   GET /api/v1/fitness-activities/:id
// @access  Private
exports.getActivity = async (req, res, next) => {
  try {
    const activity = await FitnessActivity.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!activity) {
      return res.status(404).json({
        error: 'Activity not found'
      });
    }

    res.status(200).json({
      activity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update fitness activity
// @route   PUT /api/v1/fitness-activities/:id
// @access  Private
exports.updateActivity = async (req, res, next) => {
  try {
    let activity = await FitnessActivity.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!activity) {
      return res.status(404).json({
        error: 'Activity not found'
      });
    }

    const { activityType, duration, distance, intensity, notes, date } = req.body;

    // Update fields
    if (activityType) activity.activityType = activityType;
    if (duration) activity.duration = duration;
    if (distance !== undefined) activity.distance = distance;
    if (intensity) activity.intensity = intensity;
    if (notes !== undefined) activity.notes = notes;
    if (date) activity.date = date;

    // Recalculate calories if relevant fields changed
    if (activityType || duration || intensity) {
      const profile = await Profile.findOne({ user: req.user._id });
      const weightKg = profile?.weight?.unit === 'kg' 
        ? profile.weight.value 
        : profile?.weight?.value ? profile.weight.value * 0.453592 : 70;
      
      const durationMinutes = activity.duration.unit === 'hours' 
        ? activity.duration.value * 60 
        : activity.duration.value;
      
      activity.calories = calculateCalories(
        activity.activityType, 
        durationMinutes, 
        activity.intensity, 
        weightKg
      );
    }

    await activity.save();

    res.status(200).json({
      message: 'Activity updated successfully',
      activity
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete fitness activity
// @route   DELETE /api/v1/fitness-activities/:id
// @access  Private
exports.deleteActivity = async (req, res, next) => {
  try {
    const activity = await FitnessActivity.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!activity) {
      return res.status(404).json({
        error: 'Activity not found'
      });
    }

    await activity.deleteOne();

    res.status(200).json({
      message: 'Activity deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

