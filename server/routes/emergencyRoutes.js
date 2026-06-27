'use strict';
const express = require('express');
const router = express.Router();
const { emergencyCtrl } = require('../controllers/adminChatbotControllers');
const { protect } = require('../middleware/auth');

router.get('/contacts', emergencyCtrl.getContacts);
router.post('/ambulance-request', protect, emergencyCtrl.requestAmbulance);

module.exports = router;
