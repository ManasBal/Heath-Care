'use strict';
const express = require('express');
const router = express.Router();
const { ambulanceCtrl } = require('../controllers/combinedControllers');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', ambulanceCtrl.getAll);
router.get('/:id', ambulanceCtrl.getOne);
router.use(protect);
router.post('/', restrictTo('admin'), ambulanceCtrl.create);
router.put('/:id', restrictTo('admin'), ambulanceCtrl.update);
router.delete('/:id', restrictTo('admin'), ambulanceCtrl.delete);

module.exports = router;
