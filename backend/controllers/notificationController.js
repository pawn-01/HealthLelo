const Notification = require('../models/Notification');
const Alert = require('../models/Alert');
const notificationService = require('../services/notificationService');

// @desc    Get user notifications
// @route   GET /api/v1/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const { limit = 50, unreadOnly, type } = req.query;

    const notifications = await notificationService.getUserNotifications(
      req.user._id,
      {
        limit: parseInt(limit),
        unreadOnly: unreadOnly === 'true',
        type
      }
    );

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      isRead: false
    });

    res.status(200).json({
      notifications,
      unreadCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user alerts
// @route   GET /api/v1/alerts
// @access  Private
exports.getAlerts = async (req, res, next) => {
  try {
    const { limit = 50, unacknowledgedOnly } = req.query;

    const query = { user: req.user._id };
    if (unacknowledgedOnly === 'true') {
      query.isAcknowledged = false;
    }

    const alerts = await Alert.find(query)
      .populate('vitalSign')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean();

    // Get unacknowledged count
    const unacknowledgedCount = await Alert.countDocuments({
      user: req.user._id,
      isAcknowledged: false
    });

    res.status(200).json({
      alerts,
      unacknowledgedCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
exports.markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(
      req.user._id,
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        error: 'Notification not found'
      });
    }

    res.status(200).json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
exports.markAllNotificationsAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);

    res.status(200).json({
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Acknowledge alert
// @route   PUT /api/v1/alerts/:id/acknowledge
// @access  Private
exports.acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isAcknowledged: true, acknowledgedAt: new Date() },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({
        error: 'Alert not found'
      });
    }

    res.status(200).json({
      message: 'Alert acknowledged',
      alert
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notification
// @route   DELETE /api/v1/notifications/:id
// @access  Private
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        error: 'Notification not found'
      });
    }

    res.status(200).json({
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

