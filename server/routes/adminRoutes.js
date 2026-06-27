'use strict';
const express = require('express');
const router = express.Router();
const { adminCtrl } = require('../controllers/adminChatbotControllers');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect, restrictTo('admin'));

router.get('/dashboard', adminCtrl.getDashboardStats);

// Users
router.get('/users', adminCtrl.getUsers);
router.put('/users/:id', adminCtrl.updateUser);
router.delete('/users/:id', adminCtrl.deleteUser);

// Approval
router.patch('/approve/:type/:id', adminCtrl.approveEntity);

// Contributions
router.get('/contributions', adminCtrl.getContributions);
router.patch('/contributions/:id', adminCtrl.reviewContribution);

// Emergency contacts
router.get('/emergency-contacts', adminCtrl.getEmergencyContacts);
router.post('/emergency-contacts', adminCtrl.createEmergencyContact);
router.put('/emergency-contacts/:id', adminCtrl.updateEmergencyContact);
router.delete('/emergency-contacts/:id', adminCtrl.deleteEmergencyContact);

// Reviews
router.get('/reviews', adminCtrl.getReviews);
router.delete('/reviews/:id', adminCtrl.deleteReview);

module.exports = router;
