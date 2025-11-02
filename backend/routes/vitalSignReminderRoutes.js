const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createReminder,
  getReminders,
  getReminder,
  updateReminder,
  deleteReminder
} = require('../controllers/vitalSignReminderController');

router.use(protect); // All routes require authentication

router.route('/')
  .post(createReminder)
  .get(getReminders);

router.route('/:id')
  .get(getReminder)
  .put(updateReminder)
  .delete(deleteReminder);

module.exports = router;

