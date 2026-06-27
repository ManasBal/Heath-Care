// server/routes/contributionRoutes.js
'use strict';
const express = require('express');
const router = express.Router();
const { contributionCtrl } = require('../controllers/adminChatbotControllers');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', contributionCtrl.submit);
router.get('/my', contributionCtrl.getMyContributions);

module.exports = router;
