'use strict';

const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentId: {
    type: String,
    unique: true,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient is required'],
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: [true, 'Doctor is required'],
  },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required'],
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
    default: 'pending',
  },
  type: {
    type: String,
    enum: ['in_person', 'online'],
    default: 'in_person',
  },
  symptoms: String,
  notes: String,
  patientInfo: {
    name: String,
    phone: String,
    age: Number,
    gender: String,
    bloodGroup: String,
  },
  prescription: {
    medicines: [{
      name: String,
      dosage: String,
      duration: String,
      instructions: String,
    }],
    diagnosis: String,
    advice: String,
    followUpDate: Date,
  },
  fee: {
    amount: Number,
    currency: { type: String, default: 'INR' },
    isPaid: { type: Boolean, default: false },
    paymentMethod: String,
    transactionId: String,
    paidAt: Date,
  },
  meetingLink: String,
  cancelReason: String,
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reminderSent: { type: Boolean, default: false },
  reviewGiven: { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ─── Indexes ──────────────────────────────────────────────────────────
appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentDate: 1, timeSlot: 1, doctor: 1 });

// ─── Pre-save: Generate appointment ID ───────────────────────────────
appointmentSchema.pre('save', function (next) {
  if (this.isNew && !this.appointmentId) {
    const date = new Date();
    this.appointmentId = `SHH-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
