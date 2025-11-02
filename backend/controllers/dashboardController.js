const Profile = require('../models/Profile');
const FitnessActivity = require('../models/FitnessActivity');
const VitalSign = require('../models/VitalSign');
const HealthRecommendation = require('../models/HealthRecommendation');
const Appointment = require('../models/Appointment');
const UserPreference = require('../models/UserPreference');
const UserStats = require('../models/UserStats');
const Achievement = require('../models/Achievement');
const NewsFeed = require('../models/NewsFeed');

// @desc    Get dashboard data
// @route   GET /api/v1/dashboard
// @access  Private
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get profile
    let profile = await Profile.findOne({ user: userId });
    if (!profile) {
      profile = await Profile.create({ user: userId });
    }

    // Get recent fitness activities (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivities = await FitnessActivity.find({
      user: userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: -1 }).limit(10);

    const totalCalories = recentActivities.reduce((sum, act) => sum + (act.calories || 0), 0);
    const totalDuration = recentActivities.reduce((sum, act) => {
      const minutes = act.duration.unit === 'hours' ? act.duration.value * 60 : act.duration.value;
      return sum + minutes;
    }, 0);

    // Get recent vital signs - use createdAt to ensure we get the latest by time, not just date
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get recent vital signs sorted by creation time (most recent first)
    const recentVitalSigns = await VitalSign.find({
      user: userId,
      createdAt: { $gte: thirtyDaysAgo } // Use createdAt for time-based filtering
    }).sort({ createdAt: -1, date: -1 }).limit(10);

    const abnormalVitalSigns = recentVitalSigns.filter(vs => vs.isAbnormal);

    // Get active recommendations
    const activeRecommendations = await HealthRecommendation.find({
      user: userId,
      status: 'Active'
    }).sort({ priority: 1, createdAt: -1 }).limit(5);

    // Get upcoming appointments
    const upcomingAppointments = await Appointment.find({
      user: userId,
      scheduledDate: { $gte: new Date() },
      status: { $in: ['Scheduled', 'Confirmed'] }
    })
      .populate('provider', 'name type specialty')
      .sort({ scheduledDate: 1 })
      .limit(5);

    // Get fitness goals progress
    const goals = profile.fitnessGoals || [];

    // Calculate activity statistics by type
    const activityStats = await FitnessActivity.aggregate([
      { $match: { user: userId, date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: '$activityType',
          count: { $sum: 1 },
          totalCalories: { $sum: '$calories' },
          totalDuration: { $sum: '$duration.value' }
        }
      }
    ]);

    // Get vital signs trends - get latest for each type by creation time
    // First, get the absolute latest vital sign for each type (regardless of date range)
    const vitalTypes = await VitalSign.distinct('type', { user: userId });
    const latestVitalsByType = {};
    
    for (const type of vitalTypes) {
      // Get the most recent vital sign by createdAt (creation time)
      const latestVital = await VitalSign.findOne({ user: userId, type })
        .sort({ createdAt: -1, date: -1 })
        .lean();
      if (latestVital) {
        latestVitalsByType[type] = latestVital;
      }
    }
    
    // Get aggregated trends for the last 30 days (for averages, min, max, abnormal count)
    const vitalSignsTrends = await VitalSign.aggregate([
      { $match: { user: userId, createdAt: { $gte: thirtyDaysAgo } } }, // Use createdAt for time-based filtering
      { $sort: { createdAt: -1, date: -1 } }, // Sort by creation time first, then date
      {
        $group: {
          _id: '$type',
          latestValue: { $first: '$value' },
          latestCreatedAt: { $first: '$createdAt' },
          latestDate: { $first: '$date' },
          averageValue: { $avg: '$value' },
          minValue: { $min: '$value' },
          maxValue: { $max: '$value' },
          abnormalCount: {
            $sum: { $cond: ['$isAbnormal', 1, 0] }
          }
        }
      }
    ]);
    
    // Update trends with absolute latest values for each type (not limited to 30 days)
    vitalSignsTrends.forEach(trend => {
      if (latestVitalsByType[trend._id]) {
        const latest = latestVitalsByType[trend._id];
        // Always use the absolute latest (most recent by createdAt)
        trend.latestValue = latest.value;
        trend.latestCreatedAt = latest.createdAt;
        trend.latestDate = latest.date;
      }
    });
    
    // Also ensure types with latest vitals but no 30-day data are included
    for (const type of vitalTypes) {
      if (latestVitalsByType[type] && !vitalSignsTrends.find(t => t._id === type)) {
        const latest = latestVitalsByType[type];
        vitalSignsTrends.push({
          _id: type,
          latestValue: latest.value,
          latestCreatedAt: latest.createdAt,
          latestDate: latest.date,
          averageValue: latest.value,
          minValue: latest.value,
          maxValue: latest.value,
          abnormalCount: latest.isAbnormal ? 1 : 0
        });
      }
    }

    // Get user preferences
    let preferences = await UserPreference.findOne({ user: userId });
    if (!preferences) {
      preferences = await UserPreference.create({ user: userId });
    }

    // Get or create user stats
    let userStats = await UserStats.findOne({ user: userId });
    if (!userStats) {
      userStats = await UserStats.create({ user: userId });
    }

    // Update streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastActivityDate = userStats.lastActivityDate ? new Date(userStats.lastActivityDate) : null;
    if (lastActivityDate) {
      lastActivityDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today - lastActivityDate) / (1000 * 60 * 60 * 24));
      if (daysDiff === 1) {
        // Continue streak
        userStats.currentStreak += 1;
      } else if (daysDiff > 1) {
        // Reset streak
        userStats.currentStreak = 1;
      }
      // Update longest streak
      if (userStats.currentStreak > userStats.longestStreak) {
        userStats.longestStreak = userStats.currentStreak;
      }
    } else {
      userStats.currentStreak = 1;
    }
    userStats.lastActivityDate = today;
    await userStats.save();

    // Get achievements
    const achievements = await Achievement.find({ user: userId })
      .sort({ unlockedAt: -1 })
      .limit(10);

    // Get news feed
    const newsFeed = await NewsFeed.find({
      isActive: true,
      $or: [
        { expiresAt: { $gte: new Date() } },
        { expiresAt: null }
      ]
    })
      .sort({ priority: -1, publishedAt: -1 })
      .limit(10);

    // Enhanced alerts with specific vital sign details - use absolute latest abnormal vitals
    const alerts = [];
    
    // Get the latest abnormal vital sign for each type (by creation time, regardless of date)
    for (const type of vitalTypes) {
      // Check if the latest vital for this type is abnormal
      if (latestVitalsByType[type] && latestVitalsByType[type].isAbnormal) {
        const latest = latestVitalsByType[type];
        alerts.push({
          type: 'unhealthy_range',
          severity: 'warning',
          title: `${type} Out of Normal Range`,
          message: `Your latest ${type} reading (${latest.value} ${latest.unit || ''}) recorded on ${new Date(latest.date).toLocaleDateString()} is outside the normal range. Please consult your healthcare provider.`,
          vitalSignId: latest._id,
          vitalSignType: type
        });
      }
    }

    // Progress data for charts
    const progressData = {
      fitness: {
        weekly: [],
        monthly: []
      },
      vitals: {}
    };

    // Weekly fitness progress (last 7 days)
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayActivities = await FitnessActivity.find({
        user: userId,
        date: { $gte: date, $lt: nextDate }
      });

      const dayCalories = dayActivities.reduce((sum, act) => sum + (act.calories || 0), 0);
      const dayDuration = dayActivities.reduce((sum, act) => {
        const minutes = act.duration.unit === 'hours' ? act.duration.value * 60 : act.duration.value;
        return sum + minutes;
      }, 0);

      progressData.fitness.weekly.push({
        date: date.toISOString(),
        day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
        calories: dayCalories,
        duration: dayDuration,
        activities: dayActivities.length
      });
    }

    // Monthly fitness progress (last 30 days grouped by week)
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7 + 7));
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekActivities = await FitnessActivity.find({
        user: userId,
        date: { $gte: weekStart, $lt: weekEnd }
      });

      const weekCalories = weekActivities.reduce((sum, act) => sum + (act.calories || 0), 0);
      const weekDuration = weekActivities.reduce((sum, act) => {
        const minutes = act.duration.unit === 'hours' ? act.duration.value * 60 : act.duration.value;
        return sum + minutes;
      }, 0);

      progressData.fitness.monthly.push({
        week: `Week ${4 - i}`,
        calories: weekCalories,
        duration: weekDuration,
        activities: weekActivities.length
      });
    }

    // Vitals progress by type (last 30 days) - sorted by createdAt and date for latest
    // Note: vitalTypes was already fetched above, reuse it
    for (const type of vitalTypes) {
      // Get all vital signs for this type, sorted by creation time (latest first)
      // Use createdAt for time-based filtering to ensure we get recent data
      const allVitalData = await VitalSign.find({
        user: userId,
        type,
        createdAt: { $gte: thirtyDaysAgo } // Use createdAt for time-based filtering
      })
      .sort({ createdAt: -1, date: -1 })
      .limit(30)
      .lean();
      
      // Reverse to show chronological order for charts (oldest to newest for time-series)
      const vitalData = allVitalData.reverse();

      progressData.vitals[type] = vitalData.map(vs => ({
        date: vs.date.toISOString(),
        value: vs.value,
        unit: vs.unit,
        isAbnormal: vs.isAbnormal
      }));
    }

    res.status(200).json({
      profile: {
        name: profile.name,
        age: profile.age,
        gender: profile.gender,
        height: profile.height,
        weight: profile.weight,
        medicalConditions: profile.medicalConditions
      },
      fitness: {
        recentActivities,
        summary: {
          totalActivities: recentActivities.length,
          totalCalories,
          totalDurationMinutes: totalDuration
        },
        activityStats,
        goals
      },
      vitalSigns: {
        recent: recentVitalSigns,
        abnormalCount: abnormalVitalSigns.length,
        alerts: abnormalVitalSigns.length > 0 ? [
          'Warning: Some of your recent vital sign readings are outside normal ranges. Please consult with your healthcare provider.'
        ] : [],
        trends: vitalSignsTrends
      },
      recommendations: {
        active: activeRecommendations.length,
        recent: activeRecommendations
      },
      appointments: {
        upcoming: upcomingAppointments.length,
        nextAppointments: upcomingAppointments
      },
      preferences: preferences.dashboard,
      stats: {
        points: userStats.points,
        level: userStats.level,
        currentStreak: userStats.currentStreak,
        longestStreak: userStats.longestStreak,
        totalActivities: userStats.totalActivities,
        totalVitalLogs: userStats.totalVitalLogs,
        totalRecommendationsCompleted: userStats.totalRecommendationsCompleted,
        weeklyStats: userStats.weeklyStats,
        monthlyStats: userStats.monthlyStats,
        badges: userStats.badges
      },
      achievements: achievements,
      newsFeed: newsFeed,
      alerts: alerts,
      progress: progressData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update dashboard preferences
// @route   PUT /api/v1/dashboard/preferences
// @access  Private
exports.updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { widgets, layout } = req.body;

    let preferences = await UserPreference.findOne({ user: userId });
    if (!preferences) {
      preferences = await UserPreference.create({ user: userId });
    }

    if (widgets) {
      preferences.dashboard.widgets = { ...preferences.dashboard.widgets, ...widgets };
    }
    if (layout) {
      preferences.dashboard.layout = layout;
    }

    await preferences.save();

    res.status(200).json({
      message: 'Preferences updated successfully',
      preferences: preferences.dashboard
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user stats
// @route   GET /api/v1/dashboard/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    let userStats = await UserStats.findOne({ user: userId });
    if (!userStats) {
      userStats = await UserStats.create({ user: userId });
    }

    const achievements = await Achievement.find({ user: userId })
      .sort({ unlockedAt: -1 });

    res.status(200).json({
      stats: userStats,
      achievements: achievements,
      totalAchievements: achievements.length
    });
  } catch (error) {
    next(error);
  }
};

