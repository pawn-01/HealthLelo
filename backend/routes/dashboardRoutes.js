const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getDashboard, updatePreferences, getStats } = require('../controllers/dashboardController');

router.use(protect); // All routes require authentication

router.route('/').get(getDashboard);
router.put('/preferences', updatePreferences);
router.get('/stats', getStats);

module.exports = router;

