const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getResources,
  getResource,
  saveResource,
  getSavedResources,
  removeSavedResource,
  rateResource,
  getResourceReviews,
  getMyRating,
  createDiscussion,
  getDiscussions,
  replyToDiscussion,
  likeDiscussion,
  getRecommendedResources
} = require('../controllers/educationalResourceController');

router.use(protect); // All routes require authentication

router.route('/')
  .get(getResources);

router.get('/saved', getSavedResources);
router.get('/recommended', getRecommendedResources);

router.route('/:id')
  .get(getResource);

router.post('/:id/save', saveResource);
router.delete('/:id/save', removeSavedResource);

// Rating and reviews
router.post('/:id/rate', rateResource);
router.get('/:id/reviews', getResourceReviews);
router.get('/:id/my-rating', getMyRating);

// Discussions
router.post('/:id/discussions', createDiscussion);
router.get('/:id/discussions', getDiscussions);
router.post('/discussions/:id/reply', replyToDiscussion);
router.post('/discussions/:id/like', likeDiscussion);

module.exports = router;

