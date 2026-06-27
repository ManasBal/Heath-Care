// server/routes/searchRoutes.js
'use strict';
const express = require('express');
const router = express.Router();
const { searchCtrl } = require('../controllers/combinedControllers');

router.get('/', searchCtrl.globalSearch);

module.exports = router;
