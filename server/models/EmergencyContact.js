'use strict';

const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  number: { type: String, required: true },
  type: {
    type: String,
    enum: ['ambulance', 'police', 'fire', 'hospital', 'disaster', 'women_helpline', 'child_helpline', 'other'],
    required: true,
  },
  city: String,
  state: String,
  isNational: { type: Boolean, default: false },
  description: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, {
  timestamps: true,
});

emergencyContactSchema.index({ type: 1 });
emergencyContactSchema.index({ isNational: 1 });

module.exports = mongoose.model('EmergencyContact', emergencyContactSchema);
