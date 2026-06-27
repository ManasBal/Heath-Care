'use strict';

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  pharmacy: { type: mongoose.Schema.Types.ObjectId, ref: 'Pharmacy' },
  ambulance: { type: mongoose.Schema.Types.ObjectId, ref: 'Ambulance' },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  entityType: {
    type: String,
    enum: ['doctor', 'hospital', 'pharmacy', 'ambulance'],
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  title: { type: String, maxlength: 100 },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    minlength: [10, 'Comment must be at least 10 characters'],
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
  aspects: {
    cleanliness: { type: Number, min: 1, max: 5 },
    staff: { type: Number, min: 1, max: 5 },
    treatment: { type: Number, min: 1, max: 5 },
    facilities: { type: Number, min: 1, max: 5 },
    value: { type: Number, min: 1, max: 5 },
  },
  images: [{ public_id: String, url: String }],
  isApproved: { type: Boolean, default: true },
  isAnonymous: { type: Boolean, default: false },
  helpfulVotes: { type: Number, default: 0 },
  helpfulVoters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reportCount: { type: Number, default: 0 },
  adminNote: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Prevent duplicate reviews
reviewSchema.index({ user: 1, doctor: 1 }, { unique: true, sparse: true });
reviewSchema.index({ user: 1, hospital: 1 }, { unique: true, sparse: true });
reviewSchema.index({ user: 1, pharmacy: 1 }, { unique: true, sparse: true });
reviewSchema.index({ entityType: 1 });
reviewSchema.index({ isApproved: 1 });

// ─── Static: Update entity rating ─────────────────────────────────────
reviewSchema.statics.calcAverageRating = async function (entityId, entityType) {
  const stats = await this.aggregate([
    { $match: { [`${entityType}`]: entityId, isApproved: true } },
    { $group: { _id: `$${entityType}`, nRating: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
  ]);

  const Model = require(`./${entityType.charAt(0).toUpperCase() + entityType.slice(1)}`);

  if (stats.length > 0) {
    await Model.findByIdAndUpdate(entityId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].nRating,
    });
  } else {
    await Model.findByIdAndUpdate(entityId, { rating: 0, numReviews: 0 });
  }
};

reviewSchema.post('save', async function () {
  if (this.entityType && this[this.entityType]) {
    await this.constructor.calcAverageRating(this[this.entityType], this.entityType);
  }
});

reviewSchema.post('remove', async function () {
  if (this.entityType && this[this.entityType]) {
    await this.constructor.calcAverageRating(this[this.entityType], this.entityType);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
