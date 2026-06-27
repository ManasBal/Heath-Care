'use strict';

const Joi = require('joi');
const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, allowUnknown: false });
  if (error) {
    const messages = error.details.map((d) => d.message.replace(/"/g, "'")).join('; ');
    return next(new AppError(`Validation Error: ${messages}`, 400));
  }
  next();
};

// ─── Auth Validators ──────────────────────────────────────────────────
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/).optional(),
  password: Joi.string().min(8).max(50).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
  }),
  role: Joi.string().valid('user', 'doctor', 'hospital_manager', 'pharmacy_owner').optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  password: Joi.string().min(8).max(50).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
});

// ─── Appointment Validators ───────────────────────────────────────────
const appointmentSchema = Joi.object({
  doctor: Joi.string().required(),
  hospital: Joi.string().optional(),
  appointmentDate: Joi.date().min('now').required(),
  timeSlot: Joi.string().required(),
  type: Joi.string().valid('in_person', 'online').default('in_person'),
  symptoms: Joi.string().max(500).optional(),
  notes: Joi.string().max(500).optional(),
  patientInfo: Joi.object({
    name: Joi.string().optional(),
    phone: Joi.string().optional(),
    age: Joi.number().min(0).max(150).optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    bloodGroup: Joi.string().optional(),
  }).optional(),
});

// ─── Review Validators ────────────────────────────────────────────────
const reviewSchema = Joi.object({
  entityType: Joi.string().valid('doctor', 'hospital', 'pharmacy', 'ambulance').required(),
  entityId: Joi.string().required(),
  rating: Joi.number().min(1).max(5).required(),
  title: Joi.string().max(100).optional(),
  comment: Joi.string().min(10).max(500).required(),
  isAnonymous: Joi.boolean().optional(),
  aspects: Joi.object({
    cleanliness: Joi.number().min(1).max(5).optional(),
    staff: Joi.number().min(1).max(5).optional(),
    treatment: Joi.number().min(1).max(5).optional(),
    facilities: Joi.number().min(1).max(5).optional(),
    value: Joi.number().min(1).max(5).optional(),
  }).optional(),
});

module.exports = {
  validate,
  schemas: {
    register: registerSchema,
    login: loginSchema,
    forgotPassword: forgotPasswordSchema,
    resetPassword: resetPasswordSchema,
    appointment: appointmentSchema,
    review: reviewSchema,
  },
};
