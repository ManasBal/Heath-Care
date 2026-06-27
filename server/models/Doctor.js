'use strict';

const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  startTime: String,
  endTime: String,
  maxPatients: { type: Number, default: 20 },
  isAvailable: { type: Boolean, default: true },
});

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: {
    type: String,
    required: [true, 'Doctor name is required'],
    trim: true,
  },
  slug: { type: String, unique: true },
  email: { type: String, required: true },
  phone: String,
  photo: {
    public_id: String,
    url: { type: String, default: 'https://res.cloudinary.com/demo/image/upload/v1/default-doctor.png' },
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
  },
  qualifications: [{
    degree: String,
    institution: String,
    year: Number,
  }],
  experience: {
    type: Number,
    required: [true, 'Experience is required'],
    min: 0,
  },
  registrationNumber: { type: String, unique: true, sparse: true },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  consultationFee: {
    type: Number,
    required: true,
    min: 0,
  },
  onlineConsultationFee: { type: Number, min: 0 },
  about: { type: String, maxlength: 2000 },
  languages: [String],
  awards: [String],
  publications: [String],
  timeSlots: [timeSlotSchema],
  isAvailable: { type: Boolean, default: true },
  acceptsOnlineConsultation: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  totalAppointments: { type: Number, default: 0 },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  address: {
    city: String,
    state: String,
  },
  tags: [String],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ─── Indexes ──────────────────────────────────────────────────────────
doctorSchema.index({ name: 'text', specialization: 'text', about: 'text' });
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ hospital: 1 });
doctorSchema.index({ isApproved: 1, isActive: 1 });
doctorSchema.index({ rating: -1 });
doctorSchema.index({ consultationFee: 1 });

doctorSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'doctor',
  localField: '_id',
});

doctorSchema.virtual('appointments', {
  ref: 'Appointment',
  foreignField: 'doctor',
  localField: '_id',
});

doctorSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    const slugify = require('slugify');
    this.slug = slugify(`${this.name}-${this._id.toString().slice(-6)}`, {
      lower: true,
      strict: true,
    });
  }
  next();
});

module.exports = mongoose.model('Doctor', doctorSchema);
