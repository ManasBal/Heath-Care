'use strict';
const express = require('express');
const router = express.Router();
const { reviewCtrl } = require('../controllers/combinedControllers');
const { protect, restrictTo } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

router.get('/:type/:id', reviewCtrl.getForEntity);
router.use(protect);
router.post('/', validate(schemas.review), reviewCtrl.create);
router.delete('/:id', reviewCtrl.delete);

module.exports = router;
