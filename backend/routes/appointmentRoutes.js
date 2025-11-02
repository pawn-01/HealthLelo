const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  deleteAppointment,
  sendMessage
} = require('../controllers/appointmentController');

router.use(protect); // All routes require authentication

router.route('/')
  .post(createAppointment)
  .get(getAppointments);

router.route('/:id')
  .get(getAppointment)
  .put(updateAppointment)
  .delete(deleteAppointment);

router.post('/:id/messages', sendMessage);

module.exports = router;

