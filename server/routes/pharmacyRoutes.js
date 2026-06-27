// server/routes/pharmacyRoutes.js
'use strict';
const express = require('express');
const router = express.Router();
const { pharmacyCtrl } = require('../controllers/combinedControllers');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/nearby', pharmacyCtrl.getNearby);
router.get('/', pharmacyCtrl.getAll);
router.get('/:id', pharmacyCtrl.getOne);
router.use(protect);
router.post('/', restrictTo('admin', 'pharmacy_owner'), pharmacyCtrl.create);
router.put('/:id', restrictTo('admin', 'pharmacy_owner'), pharmacyCtrl.update);
router.delete('/:id', restrictTo('admin'), pharmacyCtrl.delete);

module.exports = router;
