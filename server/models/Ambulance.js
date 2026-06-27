'use strict';

const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema({
  serviceName: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  providerType: {
    type: String,
    enum: ['government', 'private', 'ngo', 'hospital'],
    required: true,
  },
  contact: {
    phone: [{ type: String, required: true }],
    email: String,
    whatsapp: String,
  },
  address: {
    city: { type: String, required: true },
    state: String,
    street: String,
    pincode: String,
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number] },
  },
  ambulanceTypes: [{
    type: {
      type: String,
      enum: ['basic', 'advanced', 'icu', 'neonatal', 'mortuary'],
    },
    count: Number,
    available: Number,
    pricePerKm: Number,
  }],
  serviceArea: [String],
  isAvailable24x7: { type: Boolean, default: false },
  averageResponseTime: String,
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  freeService: { type: Boolean, default: false },
  description: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

ambulanceSchema.index({ location: '2dsphere' });
ambulanceSchema.index({ 'address.city': 1 });
ambulanceSchema.index({ isApproved: 1, isActive: 1 });

module.exports = mongoose.model('Ambulance', ambulanceSchema);
