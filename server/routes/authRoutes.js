// ═══════════════════════════════════════════════════════════════
// AUTH ROUTES - server/routes/authRoutes.js
// ═══════════════════════════════════════════════════════════════
'use strict';
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

router.post('/register', validate(schemas.register), authController.register);
router.post('/login', validate(schemas.login), authController.login);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);
router.patch('/update-password', protect, authController.updatePassword);
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/forgot-password', validate(schemas.forgotPassword), authController.forgotPassword);
router.patch('/reset-password/:token', validate(schemas.resetPassword), authController.resetPassword);
router.post('/resend-verification', protect, authController.resendVerification);

module.exports = router;
