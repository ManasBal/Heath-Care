'use strict';

const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/nearby', hospitalController.getNearbyHospitals);
router.get('/stats', protect, restrictTo('admin'), hospitalController.getHospitalStats);
router.get('/', hospitalController.getHospitals);
router.get('/:id', hospitalController.getHospital);

router.use(protect);
router.post('/', restrictTo('admin', 'hospital_manager'), hospitalController.createHospital);
router.put('/:id', restrictTo('admin', 'hospital_manager'), hospitalController.updateHospital);
router.delete('/:id', restrictTo('admin'), hospitalController.deleteHospital);
router.patch('/:id/beds', restrictTo('admin', 'hospital_manager'), hospitalController.updateBeds);

module.exports = router;
