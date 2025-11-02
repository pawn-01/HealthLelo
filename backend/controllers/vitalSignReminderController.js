const VitalSignReminder = require('../models/VitalSignReminder');

// @desc    Create reminder
// @route   POST /api/v1/vital-sign-reminders
// @access  Private
exports.createReminder = async (req, res, next) => {
  try {
    const { vitalSignType, frequency, time, customDays, isActive } = req.body;

    if (!vitalSignType || !frequency || !time) {
      return res.status(400).json({
        error: 'Vital sign type, frequency, and time are required'
      });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({
        error: 'Time must be in HH:MM format (24-hour)'
      });
    }

    const reminder = await VitalSignReminder.create({
      user: req.user._id,
      vitalSignType,
      frequency,
      time,
      customDays: customDays || [],
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      message: 'Reminder created successfully',
      reminder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reminders
// @route   GET /api/v1/vital-sign-reminders
// @access  Private
exports.getReminders = async (req, res, next) => {
  try {
    const reminders = await VitalSignReminder.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      reminders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single reminder
// @route   GET /api/v1/vital-sign-reminders/:id
// @access  Private
exports.getReminder = async (req, res, next) => {
  try {
    const reminder = await VitalSignReminder.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        error: 'Reminder not found'
      });
    }

    res.status(200).json({
      reminder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update reminder
// @route   PUT /api/v1/vital-sign-reminders/:id
// @access  Private
exports.updateReminder = async (req, res, next) => {
  try {
    let reminder = await VitalSignReminder.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        error: 'Reminder not found'
      });
    }

    const { vitalSignType, frequency, time, customDays, isActive } = req.body;

    if (vitalSignType) reminder.vitalSignType = vitalSignType;
    if (frequency) reminder.frequency = frequency;
    if (time) {
      // Validate time format
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
      if (!timeRegex.test(time)) {
        return res.status(400).json({
          error: 'Time must be in HH:MM format (24-hour)'
        });
      }
      reminder.time = time;
    }
    if (customDays !== undefined) reminder.customDays = customDays;
    if (isActive !== undefined) reminder.isActive = isActive;

    await reminder.save();

    res.status(200).json({
      message: 'Reminder updated successfully',
      reminder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete reminder
// @route   DELETE /api/v1/vital-sign-reminders/:id
// @access  Private
exports.deleteReminder = async (req, res, next) => {
  try {
    const reminder = await VitalSignReminder.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!reminder) {
      return res.status(404).json({
        error: 'Reminder not found'
      });
    }

    await reminder.deleteOne();

    res.status(200).json({
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

