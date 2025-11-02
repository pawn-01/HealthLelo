const HealthRecommendation = require('../models/HealthRecommendation');
const generateRecommendations = require('../utils/generateRecommendations');

// @desc    Get health recommendations
// @route   GET /api/v1/recommendations
// @access  Private
exports.getRecommendations = async (req, res, next) => {
  try {
    const { category, status, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: req.user._id };

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fetch all matching recommendations first for proper sorting
    const allRecommendations = await HealthRecommendation.find(query).lean();
    
    // Sort: High priority first, then by creation date (newest first)
    const priorityOrder = { High: 1, Medium: 2, Low: 3 };
    const sortedRecommendations = allRecommendations.sort((a, b) => {
      const priorityDiff = (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    
    // Apply pagination
    const recommendations = sortedRecommendations.slice(skip, skip + parseInt(limit));

    const total = await HealthRecommendation.countDocuments(query);

    res.status(200).json({
      recommendations,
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

// @desc    Generate new recommendations
// @route   POST /api/v1/recommendations/generate
// @access  Private
exports.generateRecommendations = async (req, res, next) => {
  try {
    // Delete existing Active recommendations to get fresh personalized ones
    await HealthRecommendation.deleteMany({
      user: req.user._id,
      status: 'Active'
    });
    
    // Generate personalized recommendations (1-2 per category, total 10-15)
    // Prioritizes recommendations based on abnormal vitals and user profile
    const newRecommendations = await generateRecommendations(req.user._id);

    res.status(200).json({
      message: `Generated ${newRecommendations.length} personalized recommendations (10-15 total) based on your profile, vitals, and goals`,
      recommendations: newRecommendations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update recommendation status
// @route   PUT /api/v1/recommendations/:id
// @access  Private
exports.updateRecommendation = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['Active', 'Completed', 'Ignored'].includes(status)) {
      return res.status(400).json({
        error: 'Valid status is required (Active, Completed, or Ignored)'
      });
    }

    const recommendation = await HealthRecommendation.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!recommendation) {
      return res.status(404).json({
        error: 'Recommendation not found'
      });
    }

    recommendation.status = status;
    if (status === 'Completed') {
      recommendation.completedAt = new Date();
      recommendation.ignoredAt = undefined;
    } else if (status === 'Ignored') {
      recommendation.ignoredAt = new Date();
      recommendation.completedAt = undefined;
    } else {
      recommendation.completedAt = undefined;
      recommendation.ignoredAt = undefined;
    }

    await recommendation.save();

    res.status(200).json({
      message: 'Recommendation updated successfully',
      recommendation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete recommendation
// @route   DELETE /api/v1/recommendations/:id
// @access  Private
exports.deleteRecommendation = async (req, res, next) => {
  try {
    const recommendation = await HealthRecommendation.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!recommendation) {
      return res.status(404).json({
        error: 'Recommendation not found'
      });
    }

    await recommendation.deleteOne();

    res.status(200).json({
      message: 'Recommendation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

