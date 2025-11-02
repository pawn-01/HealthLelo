const Appointment = require('../models/Appointment');
const HealthcareProvider = require('../models/HealthcareProvider');
const Message = require('../models/Message');

// @desc    Create appointment
// @route   POST /api/v1/appointments
// @access  Private
exports.createAppointment = async (req, res, next) => {
  try {
    const { providerId, type, scheduledDate, duration, notes, dataShared, sharedDataTypes } = req.body;

    // Validation
    if (!providerId || !type || !scheduledDate) {
      return res.status(400).json({
        error: 'Provider ID, type, and scheduled date are required'
      });
    }

    // Check if provider exists
    const provider = await HealthcareProvider.findById(providerId);
    if (!provider) {
      return res.status(404).json({
        error: 'Healthcare provider not found'
      });
    }

    // Check if scheduled date is in the future
    const scheduled = new Date(scheduledDate);
    if (scheduled < new Date()) {
      return res.status(400).json({
        error: 'Scheduled date cannot be in the past'
      });
    }

    // Set reminder date (1 day before)
    const reminderDate = new Date(scheduled);
    reminderDate.setDate(reminderDate.getDate() - 1);

    const appointment = await Appointment.create({
      user: req.user._id,
      provider: providerId,
      type,
      scheduledDate: scheduled,
      duration: duration || 30,
      notes,
      dataShared: dataShared || false,
      sharedDataTypes: sharedDataTypes || [],
      reminderDate
    });

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments
// @route   GET /api/v1/appointments
// @access  Private
exports.getAppointments = async (req, res, next) => {
  try {
    const { status, startDate, endDate, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.scheduledDate = {};
      if (startDate) query.scheduledDate.$gte = new Date(startDate);
      if (endDate) query.scheduledDate.$lte = new Date(endDate);
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const appointments = await Appointment.find(query)
      .populate('provider', 'name type specialty email phone')
      .sort({ scheduledDate: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);

    res.status(200).json({
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment
// @route   GET /api/v1/appointments/:id
// @access  Private
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('provider', 'name type specialty email phone address');

    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found'
      });
    }

    res.status(200).json({
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment
// @route   PUT /api/v1/appointments/:id
// @access  Private
exports.updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found'
      });
    }

    const { type, scheduledDate, duration, status, notes, dataShared, sharedDataTypes } = req.body;

    if (type) appointment.type = type;
    if (scheduledDate) {
      const scheduled = new Date(scheduledDate);
      if (scheduled < new Date()) {
        return res.status(400).json({
          error: 'Scheduled date cannot be in the past'
        });
      }
      appointment.scheduledDate = scheduled;
      // Update reminder date
      const reminderDate = new Date(scheduled);
      reminderDate.setDate(reminderDate.getDate() - 1);
      appointment.reminderDate = reminderDate;
    }
    if (duration) appointment.duration = duration;
    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    if (dataShared !== undefined) appointment.dataShared = dataShared;
    if (sharedDataTypes) appointment.sharedDataTypes = sharedDataTypes;

    await appointment.save();

    res.status(200).json({
      message: 'Appointment updated successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete appointment
// @route   DELETE /api/v1/appointments/:id
// @access  Private
exports.deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found'
      });
    }

    await appointment.deleteOne();

    res.status(200).json({
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message to provider
// @route   POST /api/v1/appointments/:id/messages
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { subject, message, attachments } = req.body;

    if (!message) {
      return res.status(400).json({
        error: 'Message content is required'
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('provider');

    if (!appointment) {
      return res.status(404).json({
        error: 'Appointment not found'
      });
    }

    const newMessage = await Message.create({
      user: req.user._id,
      provider: appointment.provider._id,
      sender: 'user',
      subject,
      message,
      attachments: attachments || []
    });

    res.status(201).json({
      message: 'Message sent successfully',
      data: newMessage
    });
  } catch (error) {
    next(error);
  }
};

