const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getRecommendations,
  generateRecommendations,
  updateRecommendation,
  deleteRecommendation
} = require('../controllers/recommendationController');

router.use(protect); // All routes require authentication

router.route('/')
  .get(getRecommendations);

router.post('/generate', generateRecommendations);

router.route('/:id')
  .put(updateRecommendation)
  .delete(deleteRecommendation);

module.exports = router;

