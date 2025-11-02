const Notification = require('../models/Notification');
const Alert = require('../models/Alert');

/**
 * Create an in-app notification
 */
exports.createNotification = async (userId, notificationData) => {
  try {
    const notification = await Notification.create({
      user: userId,
      ...notificationData,
      channel: notificationData.channel || ['InApp'],
      sentAt: new Date()
    });
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Create an alert for abnormal vital sign
 */
exports.createAbnormalVitalSignAlert = async (userId, vitalSign, vitalSignData) => {
  try {
    // Determine severity based on how far outside normal range
    let severity = 'Medium';
    const value = vitalSign.value || vitalSignData.value;
    const type = vitalSign.type || vitalSignData.type;

    // Get normal ranges
    const normalRanges = {
      'Heart Rate': { min: 50, max: 120 },
      'Blood Pressure': { minSystolic: 90, maxSystolic: 140, minDiastolic: 60, maxDiastolic: 90 },
      'Blood Sugar': { min: 70, max: 140 },
      'Cholesterol': { min: 0, max: 200 },
      'Temperature': { min: 97, max: 99 },
      'Weight': { min: 0, max: 300 } // No specific abnormal range, just for structure
    };

    const range = normalRanges[type] || { min: 0, max: 100 };
    
    // Calculate severity (this is simplified - you can make it more sophisticated)
    if (type === 'Blood Pressure') {
      const systolic = vitalSign.systolic || vitalSignData.systolic;
      const diastolic = vitalSign.diastolic || vitalSignData.diastolic;
      if (systolic >= 180 || diastolic >= 120) severity = 'Critical';
      else if (systolic >= 160 || diastolic >= 100) severity = 'High';
    } else {
      if (value >= (range.max * 1.5) || value <= (range.min * 0.5)) severity = 'Critical';
      else if (value >= (range.max * 1.3) || value <= (range.min * 0.7)) severity = 'High';
    }

    // Create alert
    const alert = await Alert.create({
      user: userId,
      vitalSign: vitalSign._id || vitalSign.id,
      vitalSignType: type,
      severity,
      value,
      normalRange: range,
      message: `${type} reading is ${value}${vitalSign.unit || vitalSignData.unit || ''}, which is outside the normal range. Please consult with your healthcare provider.`
    });

    // Create notification
    const notification = await Notification.create({
      user: userId,
      type: 'AbnormalVitalSign',
      title: `Abnormal ${type} Reading Detected`,
      message: alert.message,
      relatedTo: 'VitalSign',
      relatedId: vitalSign._id || vitalSign.id,
      priority: severity === 'Critical' ? 'Critical' : severity === 'High' ? 'High' : 'Medium',
      channel: ['InApp', 'Email'],
      metadata: {
        vitalSignType: type,
        value: value,
        severity: severity
      }
    });

    // TODO: Send email notification (implement email service)
    // await sendEmailNotification(userId, notification);

    return { alert, notification };
  } catch (error) {
    console.error('Error creating alert:', error);
    throw error;
  }
};

/**
 * Create reminder notification
 */
exports.createReminderNotification = async (userId, reminder) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type: 'Reminder',
      title: `Time to measure your ${reminder.vitalSignType}`,
      message: `It's time to record your ${reminder.vitalSignType} reading.`,
      relatedTo: null,
      priority: 'Medium',
      channel: ['InApp', 'Email'],
      metadata: {
        reminderId: reminder._id,
        vitalSignType: reminder.vitalSignType,
        time: reminder.time
      }
    });

    // TODO: Send email/push notification
    // await sendEmailNotification(userId, notification);

    return notification;
  } catch (error) {
    console.error('Error creating reminder notification:', error);
    throw error;
  }
};

/**
 * Get user notifications
 */
exports.getUserNotifications = async (userId, options = {}) => {
  try {
    const { limit = 50, unreadOnly = false, type } = options;
    
    const query = { user: userId };
    if (unreadOnly) query.isRead = false;
    if (type) query.type = type;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return notifications;
  } catch (error) {
    console.error('Error getting notifications:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 */
exports.markAsRead = async (userId, notificationId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    return notification;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for user
 */
exports.markAllAsRead = async (userId) => {
  try {
    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  } catch (error) {
    console.error('Error marking all as read:', error);
    throw error;
  }
};

/**
 * Check and send reminder notifications (to be called by scheduler)
 */
exports.processReminders = async () => {
  try {
    const VitalSignReminder = require('../models/VitalSignReminder');
    const User = require('../models/User');
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
    const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.

    // Find active reminders that should be sent now
    const reminders = await VitalSignReminder.find({
      isActive: true,
      time: currentTime
    }).populate('user', 'email name');

    for (const reminder of reminders) {
      // Check if reminder should be sent based on frequency
      let shouldSend = false;

      switch (reminder.frequency) {
        case 'Daily':
          shouldSend = true;
          break;
        case 'Weekly':
          // Send on the same day of week when reminder was created
          const reminderDay = new Date(reminder.createdAt).getDay();
          shouldSend = currentDay === reminderDay;
          break;
        case 'Monthly':
          // Send on the same day of month when reminder was created
          const reminderDate = new Date(reminder.createdAt).getDate();
          shouldSend = now.getDate() === reminderDate;
          break;
        default:
          shouldSend = false;
      }

      if (shouldSend) {
        // Check if already sent today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const lastSent = reminder.lastReminderSent;
        
        if (!lastSent || lastSent < today) {
          // Create and send notification
          await exports.createReminderNotification(reminder.user._id, reminder);
          
          // Update reminder last sent date
          reminder.lastReminderSent = now;
          reminder.nextReminderDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
          await reminder.save();
        }
      }
    }
  } catch (error) {
    console.error('Error processing reminders:', error);
  }
};

