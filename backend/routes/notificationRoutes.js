const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getNotifications,
  getAlerts,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  acknowledgeAlert,
  deleteNotification
} = require('../controllers/notificationController');

router.use(protect); // All routes require authentication

router.route('/')
  .get(getNotifications);

router.route('/read-all')
  .put(markAllNotificationsAsRead);

router.route('/:id/read')
  .put(markNotificationAsRead);

router.route('/:id')
  .delete(deleteNotification);

// Alerts routes
router.get('/alerts/list', getAlerts);
router.put('/alerts/:id/acknowledge', acknowledgeAlert);

module.exports = router;

