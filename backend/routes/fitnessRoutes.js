const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  logActivity,
  getActivities,
  getActivity,
  updateActivity,
  deleteActivity
} = require('../controllers/fitnessController');

router.use(protect); // All routes require authentication

router.route('/')
  .post(logActivity)
  .get(getActivities);

router.route('/:id')
  .get(getActivity)
  .put(updateActivity)
  .delete(deleteActivity);

module.exports = router;

