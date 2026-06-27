'use strict';

const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['hospital', 'doctor', 'pharmacy', 'ambulance'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  adminNote: String,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
  createdEntityId: { type: mongoose.Schema.Types.ObjectId },
}, {
  timestamps: true,
});

contributionSchema.index({ submittedBy: 1 });
contributionSchema.index({ status: 1 });
contributionSchema.index({ type: 1 });

module.exports = mongoose.model('Contribution', contributionSchema);
