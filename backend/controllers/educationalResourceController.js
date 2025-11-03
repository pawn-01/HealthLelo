const EducationalResource = require('../models/EducationalResource');
const SavedResource = require('../models/SavedResource');
const ResourceRating = require('../models/ResourceRating');
const Discussion = require('../models/Discussion');
const Profile = require('../models/Profile');
const HealthRecommendation = require('../models/HealthRecommendation');

// @desc    Get all educational resources
// @route   GET /api/v1/educational-resources
// @access  Private
exports.getResources = async (req, res, next) => {
  try {
    const { type, category, search, featured, page = 1, limit = 10 } = req.query;

    // Build query
    const query = {};

    if (type) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    if (search) {
      // Use text search if available, otherwise use regex
      try {
        query.$text = { $search: search };
      } catch (e) {
        // Fallback to regex search if text index not available
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let resources;
    let total;

    if (search) {
      resources = await EducationalResource.find(query, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(parseInt(limit));
      total = await EducationalResource.countDocuments(query);
    } else {
      resources = await EducationalResource.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      total = await EducationalResource.countDocuments(query);
    }

    res.status(200).json({
      resources,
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

// @desc    Get single educational resource
// @route   GET /api/v1/educational-resources/:id
// @access  Private
exports.getResource = async (req, res, next) => {
  try {
    const resource = await EducationalResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        error: 'Educational resource not found'
      });
    }

    // Increment view count
    resource.views += 1;
    await resource.save();

    res.status(200).json({
      resource
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save resource to personal library
// @route   POST /api/v1/educational-resources/:id/save
// @access  Private
exports.saveResource = async (req, res, next) => {
  try {
    const resource = await EducationalResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        error: 'Educational resource not found'
      });
    }

    // Check if already saved
    const existingSave = await SavedResource.findOne({
      user: req.user._id,
      resource: req.params.id
    });

    if (existingSave) {
      return res.status(400).json({
        error: 'Resource already saved'
      });
    }

    const { notes } = req.body;

    const savedResource = await SavedResource.create({
      user: req.user._id,
      resource: req.params.id,
      notes
    });

    res.status(201).json({
      message: 'Resource saved successfully',
      savedResource
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get saved resources
// @route   GET /api/v1/educational-resources/saved
// @access  Private
exports.getSavedResources = async (req, res, next) => {
  try {
    const savedResources = await SavedResource.find({ user: req.user._id })
      .populate('resource')
      .sort({ createdAt: -1 });

    res.status(200).json({
      savedResources
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove saved resource
// @route   DELETE /api/v1/educational-resources/:id/save
// @access  Private
exports.removeSavedResource = async (req, res, next) => {
  try {
    const savedResource = await SavedResource.findOne({
      user: req.user._id,
      resource: req.params.id
    });

    if (!savedResource) {
      return res.status(404).json({
        error: 'Saved resource not found'
      });
    }

    await savedResource.deleteOne();

    res.status(200).json({
      message: 'Resource removed from saved list'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Rate and review resource
// @route   POST /api/v1/educational-resources/:id/rate
// @access  Private
exports.rateResource = async (req, res, next) => {
  try {
    const resource = await EducationalResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        error: 'Educational resource not found'
      });
    }

    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        error: 'Rating must be between 1 and 5'
      });
    }

    // Check if user already rated this resource
    let resourceRating = await ResourceRating.findOne({
      user: req.user._id,
      resource: req.params.id
    });

    if (resourceRating) {
      // Update existing rating
      resourceRating.rating = rating;
      resourceRating.review = review || '';
      await resourceRating.save();
    } else {
      // Create new rating
      resourceRating = await ResourceRating.create({
        user: req.user._id,
        resource: req.params.id,
        rating,
        review: review || ''
      });
    }

    // Update resource's average rating
    const allRatings = await ResourceRating.find({ resource: req.params.id });
    const average = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
    
    resource.rating.average = Math.round(average * 10) / 10; // Round to 1 decimal
    resource.rating.count = allRatings.length;
    await resource.save();

    res.status(200).json({
      message: 'Resource rated successfully',
      rating: resourceRating,
      resourceRating: {
        average: resource.rating.average,
        count: resource.rating.count
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get resource reviews
// @route   GET /api/v1/educational-resources/:id/reviews
// @access  Private
exports.getResourceReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await ResourceRating.find({ resource: req.params.id })
      .populate('user', 'email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ResourceRating.countDocuments({ resource: req.params.id });

    res.status(200).json({
      reviews,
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

// @desc    Get user's rating for a resource
// @route   GET /api/v1/educational-resources/:id/my-rating
// @access  Private
exports.getMyRating = async (req, res, next) => {
  try {
    const rating = await ResourceRating.findOne({
      user: req.user._id,
      resource: req.params.id
    });

    res.status(200).json({
      rating: rating || null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create discussion post
// @route   POST /api/v1/educational-resources/:id/discussions
// @access  Private
exports.createDiscussion = async (req, res, next) => {
  try {
    const resource = await EducationalResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        error: 'Educational resource not found'
      });
    }

    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        error: 'Discussion content is required'
      });
    }

    const discussion = await Discussion.create({
      user: req.user._id,
      resource: req.params.id,
      content: content.trim()
    });

    await discussion.populate('user', 'email');

    res.status(201).json({
      message: 'Discussion created successfully',
      discussion
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get discussions for a resource
// @route   GET /api/v1/educational-resources/:id/discussions
// @access  Private
exports.getDiscussions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const discussions = await Discussion.find({ resource: req.params.id })
      .populate('user', 'email')
      .populate('likes', 'email')
      .populate('replies.user', 'email')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Discussion.countDocuments({ resource: req.params.id });

    res.status(200).json({
      discussions,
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

// @desc    Reply to discussion
// @route   POST /api/v1/educational-resources/discussions/:id/reply
// @access  Private
exports.replyToDiscussion = async (req, res, next) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({
        error: 'Discussion not found'
      });
    }

    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        error: 'Reply content is required'
      });
    }

    discussion.replies.push({
      user: req.user._id,
      content: content.trim()
    });

    await discussion.save();
    await discussion.populate('replies.user', 'email');

    res.status(201).json({
      message: 'Reply added successfully',
      discussion
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Like/unlike discussion
// @route   POST /api/v1/educational-resources/discussions/:id/like
// @access  Private
exports.likeDiscussion = async (req, res, next) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({
        error: 'Discussion not found'
      });
    }

    const userId = req.user._id;
    const userIdStr = userId.toString();
    const likeIndex = discussion.likes.findIndex(likeId => likeId.toString() === userIdStr);

    if (likeIndex > -1) {
      // Unlike
      discussion.likes.splice(likeIndex, 1);
    } else {
      // Like
      discussion.likes.push(userId);
    }

    await discussion.save();

    res.status(200).json({
      message: likeIndex > -1 ? 'Discussion unliked' : 'Discussion liked',
      likes: discussion.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personalized resource recommendations
// @route   GET /api/v1/educational-resources/recommended
// @access  Private
exports.getRecommendedResources = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const recommendations = await HealthRecommendation.find({ 
      user: req.user._id, 
      status: 'Active' 
    }).limit(10);

    // Get categories from active health recommendations
    const categories = [...new Set(recommendations.map(r => r.category))];

    // If no recommendations, use profile data
    let relevantCategories = categories;
    if (relevantCategories.length === 0) {
      if (profile && profile.medicalConditions && profile.medicalConditions.length > 0) {
        relevantCategories = ['Medical', 'Wellness'];
      } else if (profile && profile.fitnessGoals && profile.fitnessGoals.length > 0) {
        relevantCategories = ['Exercise', 'Nutrition'];
      } else {
        relevantCategories = ['General', 'Wellness'];
      }
    }

    // Get resources matching these categories or high-rated resources
    const allRecommendedResources = await EducationalResource.find({
      $or: [
        { category: { $in: relevantCategories } },
        { isFeatured: true },
        { 'rating.average': { $gte: 4 } }
      ]
    })
    .sort({ 'rating.average': -1, views: -1, createdAt: -1 })
    .limit(30); // Get more to randomize selection

    // Randomize the selection and take 8-10 resources
    const shuffled = allRecommendedResources.sort(() => Math.random() - 0.5);
    const recommendedResources = shuffled.slice(0, Math.min(10, shuffled.length));

    res.status(200).json({
      resources: recommendedResources,
      basedOn: relevantCategories.length > 0 ? 'your health profile and recommendations' : 'popular resources'
    });
  } catch (error) {
    next(error);
  }
};

