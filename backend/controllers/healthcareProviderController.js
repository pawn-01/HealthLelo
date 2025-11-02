const HealthcareProvider = require('../models/HealthcareProvider');

// @desc    Get all healthcare providers
// @route   GET /api/v1/healthcare-providers
// @access  Private
exports.getProviders = async (req, res, next) => {
  try {
    const { type, specialty, search, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { isVerified: true }; // Only show verified providers

    if (type) {
      query.type = type;
    }

    if (specialty) {
      query.specialty = { $regex: specialty, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const providers = await HealthcareProvider.find(query)
      .sort({ rating: -1, reviewCount: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await HealthcareProvider.countDocuments(query);

    res.status(200).json({
      providers,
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

// @desc    Get single healthcare provider
// @route   GET /api/v1/healthcare-providers/:id
// @access  Private
exports.getProvider = async (req, res, next) => {
  try {
    const provider = await HealthcareProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        error: 'Healthcare provider not found'
      });
    }

    res.status(200).json({
      provider
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages with provider
// @route   GET /api/v1/healthcare-providers/:id/messages
// @access  Private
exports.getMessages = async (req, res, next) => {
  try {
    const Message = require('../models/Message');
    
    const messages = await Message.find({
      user: req.user._id,
      provider: req.params.id
    }).sort({ createdAt: 1 }); // Sort ascending for chronological order

    res.status(200).json({
      messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message to provider
// @route   POST /api/v1/healthcare-providers/:id/messages
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const Message = require('../models/Message');
    const HealthcareProvider = require('../models/HealthcareProvider');
    const { subject, message, attachments } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: 'Message content is required'
      });
    }

    // Verify provider exists
    const provider = await HealthcareProvider.findById(req.params.id);
    if (!provider) {
      return res.status(404).json({
        error: 'Provider not found'
      });
    }

    const newMessage = await Message.create({
      user: req.user._id,
      provider: req.params.id,
      sender: 'user',
      subject,
      message: message.trim(),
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

