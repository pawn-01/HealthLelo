const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  setGoals,
  getGoals,
  updateGoals,
  deleteGoals
} = require('../controllers/fitnessGoalController');

router.use(protect); // All routes require authentication

router.route('/')
  .post(setGoals)
  .get(getGoals)
  .put(updateGoals)
  .delete(deleteGoals);

module.exports = router;

