// server/routes/userRoutes.js
'use strict';
const express = require('express');
const router = express.Router();
const { userCtrl } = require('../controllers/adminChatbotControllers');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.use(protect);
router.put('/profile', userCtrl.updateProfile);
router.post('/avatar', upload.single('avatar'), userCtrl.uploadAvatar);
router.delete('/deactivate', userCtrl.deactivateAccount);

module.exports = router;
