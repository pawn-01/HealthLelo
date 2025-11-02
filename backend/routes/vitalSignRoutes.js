const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  recordVitalSign,
  getVitalSigns,
  getVitalSign,
  updateVitalSign,
  deleteVitalSign
} = require('../controllers/vitalSignController');

router.use(protect); // All routes require authentication

router.route('/')
  .post(recordVitalSign)
  .get(getVitalSigns);

router.route('/:id')
  .get(getVitalSign)
  .put(updateVitalSign)
  .delete(deleteVitalSign);

module.exports = router;

