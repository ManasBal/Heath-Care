'use strict';

const mongoose = require('mongoose');

const pharmacySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pharmacy name is required'],
    trim: true,
  },
  slug: { type: String, unique: true },
  description: String,
  images: [{ public_id: String, url: String }],
  logo: { public_id: String, url: String },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
  },
  contact: {
    phone: [String],
    email: String,
    website: String,
  },
  timings: {
    weekdays: String,
    saturday: String,
    sunday: String,
  },
  isOpen24x7: { type: Boolean, default: false },
  homeDelivery: { type: Boolean, default: false },
  deliveryRadius: { type: Number, default: 0 },
  onlineOrderAccepted: { type: Boolean, default: false },
  services: [String],
  brands: [String],
  licenseNumber: String,
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  managedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  googleMapsUrl: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

pharmacySchema.index({ location: '2dsphere' });
pharmacySchema.index({ name: 'text', description: 'text' });
pharmacySchema.index({ isApproved: 1, isActive: 1 });
pharmacySchema.index({ 'address.city': 1 });

pharmacySchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'pharmacy',
  localField: '_id',
});

pharmacySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    const slugify = require('slugify');
    this.slug = slugify(`${this.name}-${this._id.toString().slice(-6)}`, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Pharmacy', pharmacySchema);
