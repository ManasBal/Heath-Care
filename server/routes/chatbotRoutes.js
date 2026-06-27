// server/routes/chatbotRoutes.js
'use strict';
const express = require('express');
const router = express.Router();
const { chatbotCtrl } = require('../controllers/adminChatbotControllers');
const { optionalAuth } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const chatLimiter = rateLimit({ windowMs: 60 * 1000, max: 20, message: { success: false, message: 'Too many chat requests. Please wait.' } });

router.post('/', chatLimiter, optionalAuth, chatbotCtrl.chat);

module.exports = router;
