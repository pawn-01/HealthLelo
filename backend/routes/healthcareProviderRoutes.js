const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getProviders,
  getProvider,
  getMessages,
  sendMessage
} = require('../controllers/healthcareProviderController');

router.use(protect); // All routes require authentication

router.route('/')
  .get(getProviders);

router.route('/:id')
  .get(getProvider);

router.get('/:id/messages', getMessages);
router.post('/:id/messages', sendMessage);

module.exports = router;

