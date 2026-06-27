'use strict';
const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

router.use(protect);

router.post('/', validate(schemas.appointment), appointmentController.bookAppointment);
router.get('/my', appointmentController.getMyAppointments);
router.get('/', restrictTo('admin'), appointmentController.getAllAppointments);
router.get('/:id', appointmentController.getAppointment);
router.patch('/:id/cancel', appointmentController.cancelAppointment);
router.patch('/:id/status', restrictTo('admin', 'doctor'), appointmentController.updateStatus);

module.exports = router;
