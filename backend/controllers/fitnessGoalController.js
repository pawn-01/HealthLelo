const Profile = require('../models/Profile');
const FitnessActivity = require('../models/FitnessActivity');

// @desc    Set fitness goals
// @route   POST /api/v1/fitness-goals
// @access  Private
exports.setGoals = async (req, res, next) => {
  try {
    const { goals } = req.body;

    if (!goals || !Array.isArray(goals) || goals.length === 0) {
      return res.status(400).json({
        error: 'Please provide an array of goals'
      });
    }

    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    // Add new goals
    const newGoals = goals.map(goal => ({
      goal: goal.goal,
      progress: goal.progress || 0
    }));

    profile.fitnessGoals = [...(profile.fitnessGoals || []), ...newGoals];
    await profile.save();

    res.status(200).json({
      message: 'Fitness goals set successfully',
      goals: profile.fitnessGoals
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get fitness goals
// @route   GET /api/v1/fitness-goals
// @access  Private
exports.getGoals = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    // Calculate progress for goals based on activities
    const goals = await Promise.all(
      (profile.fitnessGoals || []).map(async (goal) => {
        let progress = goal.progress;

        // Auto-calculate progress for certain goal types
        if (goal.goal.toLowerCase().includes('steps')) {
          // Get recent activities and calculate steps (approximation)
          const recentActivities = await FitnessActivity.find({
            user: req.user._id,
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
          });
          // Rough estimate: 1 km walking ≈ 1250 steps
          const totalDistance = recentActivities.reduce((sum, act) => {
            if (act.distance && act.activityType === 'Walking') {
              const distanceKm = act.distance.unit === 'km' 
                ? act.distance.value 
                : act.distance.unit === 'miles' 
                ? act.distance.value * 1.60934 
                : act.distance.value / 1000;
              return sum + distanceKm;
            }
            return sum;
          }, 0);
          progress = Math.round(totalDistance * 1250);
        } else if (goal.goal.toLowerCase().includes('calories') || goal.goal.toLowerCase().includes('burn')) {
          const recentActivities = await FitnessActivity.find({
            user: req.user._id,
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          });
          progress = recentActivities.reduce((sum, act) => sum + (act.calories || 0), 0);
        }

        return {
          _id: goal._id,
          goal: goal.goal,
          progress,
          createdAt: goal.createdAt
        };
      })
    );

    res.status(200).json({
      goals
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update fitness goals
// @route   PUT /api/v1/fitness-goals
// @access  Private
exports.updateGoals = async (req, res, next) => {
  try {
    const { goals } = req.body;

    if (!goals || !Array.isArray(goals)) {
      return res.status(400).json({
        error: 'Please provide an array of goals'
      });
    }

    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    // Replace all goals
    profile.fitnessGoals = goals.map(goal => ({
      goal: goal.goal,
      progress: goal.progress || 0
    }));

    await profile.save();

    res.status(200).json({
      message: 'Fitness goals updated successfully',
      goals: profile.fitnessGoals
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete fitness goals
// @route   DELETE /api/v1/fitness-goals
// @access  Private
exports.deleteGoals = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({
        error: 'Profile not found'
      });
    }

    profile.fitnessGoals = [];
    await profile.save();

    res.status(200).json({
      message: 'Fitness goals deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

