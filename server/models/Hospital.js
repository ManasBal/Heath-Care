'use strict';

const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Hospital name is required'],
    trim: true,
    maxlength: [100, 'Hospital name cannot exceed 100 characters'],
  },
  slug: { type: String, unique: true },
  description: { type: String, maxlength: [2000, 'Description cannot exceed 2000 characters'] },
  type: {
    type: String,
    enum: ['government', 'private', 'trust', 'clinic', 'multispecialty', 'super_specialty'],
    required: true,
  },
  images: [{
    public_id: String,
    url: String,
  }],
  logo: {
    public_id: String,
    url: String,
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
 
  contact: {
    phone: [String],
    emergency: String,
    fax: String,
    email: String,
    website: String,
  },
  beds: {
    total: { type: Number, default: 0 },
    available: { type: Number, default: 0 },
    icu: { type: Number, default: 0 },
    icuAvailable: { type: Number, default: 0 },
    emergency: { type: Number, default: 0 },
    general: { type: Number, default: 0 },
  },
  services: [String],
  specializations: [String],
  facilities: [String],
  emergencyServices: { type: Boolean, default: false },
  ambulanceService: { type: Boolean, default: false },
  bloodBank: { type: Boolean, default: false },
  pharmacy: { type: Boolean, default: false },
  labServices: { type: Boolean, default: false },
  timings: {
    mondayToFriday: String,
    saturday: String,
    sunday: String,
    emergency: { type: String, default: '24/7' },
  },
  isOpen24x7: { type: Boolean, default: false },
  accreditations: [String],
  establishedYear: Number,
  totalDoctors: { type: Number, default: 0 },
  insuranceAccepted: [String],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  managedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  googleMapsUrl: String,
  googlePlaceId: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ─── Indexes ──────────────────────────────────────────────────────────
 
hospitalSchema.index({ name: 'text', description: 'text', specializations: 'text' });
hospitalSchema.index({ isApproved: 1, isActive: 1 });
hospitalSchema.index({ 'address.city': 1 });
hospitalSchema.index({ rating: -1 });

// ─── Virtual: Doctors ─────────────────────────────────────────────────
hospitalSchema.virtual('doctors', {
  ref: 'Doctor',
  foreignField: 'hospital',
  localField: '_id',
});

hospitalSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'hospital',
  localField: '_id',
});

// ─── Pre-save: Create slug ─────────────────────────────────────────────
hospitalSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    const slugify = require('slugify');
    this.slug = slugify(`${this.name}-${this._id.toString().slice(-6)}`, {
      lower: true,
      strict: true,
    });
  }
  next();
});

module.exports = mongoose.model('Hospital', hospitalSchema);
