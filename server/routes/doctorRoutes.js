'use strict';

const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/specializations', doctorController.getSpecializations);
router.get('/', doctorController.getDoctors);
router.get('/:id', doctorController.getDoctor);
router.get('/:id/slots', doctorController.getDoctorSlots);

router.use(protect);
router.post('/', restrictTo('admin', 'doctor'), doctorController.createDoctor);
router.put('/:id', restrictTo('admin', 'doctor'), doctorController.updateDoctor);
router.delete('/:id', restrictTo('admin'), doctorController.deleteDoctor);

module.exports = router;
