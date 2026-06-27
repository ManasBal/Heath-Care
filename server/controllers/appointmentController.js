'use strict';

const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated, getPagination } = require('../utils/apiResponse');
const { sendAppointmentConfirmation } = require('../utils/emailService');

// @desc    Book appointment
// @route   POST /api/v1/appointments
// @access  Private
exports.bookAppointment = async (req, res, next) => {
  const { doctor: doctorId, hospital, appointmentDate, timeSlot, type, symptoms, notes, patientInfo } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isApproved || !doctor.isActive) {
    return next(new AppError('Doctor not found or unavailable.', 404));
  }

  // Check slot availability
  const existingAppointment = await Appointment.findOne({
    doctor: doctorId,
    appointmentDate: new Date(appointmentDate),
    timeSlot,
    status: { $nin: ['cancelled'] },
  });

  if (existingAppointment) {
    return next(new AppError('This time slot is already booked. Please choose another slot.', 400));
  }

  const appointment = await Appointment.create({
    patient: req.user.id,
    doctor: doctorId,
    hospital: hospital || doctor.hospital,
    appointmentDate: new Date(appointmentDate),
    timeSlot,
    type: type || 'in_person',
    symptoms,
    notes,
    patientInfo: patientInfo || {
      name: req.user.name,
      phone: req.user.phone,
      gender: req.user.gender,
      bloodGroup: req.user.bloodGroup,
    },
    fee: {
      amount: type === 'online' ? doctor.onlineConsultationFee : doctor.consultationFee,
    },
  });

  await appointment.populate([
    { path: 'doctor', select: 'name specialization photo' },
    { path: 'hospital', select: 'name address.city' },
  ]);

  // Update doctor appointment count
  await Doctor.findByIdAndUpdate(doctorId, { $inc: { totalAppointments: 1 } });

  // Send confirmation email
  try {
    await sendAppointmentConfirmation(req.user, appointment);
  } catch (err) {
    // Non-blocking
  }

  sendSuccess(res, { appointment }, 'Appointment booked successfully!', 201);
};

// @desc    Get my appointments
// @route   GET /api/v1/appointments/my
// @access  Private
exports.getMyAppointments = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = { patient: req.user.id };
  if (req.query.status) filter.status = req.query.status;

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('doctor', 'name specialization photo')
      .populate('hospital', 'name address.city')
      .sort({ appointmentDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  sendPaginated(res, appointments, getPagination(page, limit, total));
};

// @desc    Get single appointment
// @route   GET /api/v1/appointments/:id
// @access  Private
exports.getAppointment = async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('doctor', 'name specialization photo contact')
    .populate('hospital', 'name address contact')
    .populate('patient', 'name email phone');

  if (!appointment) return next(new AppError('Appointment not found.', 404));

  if (
    appointment.patient._id.toString() !== req.user.id &&
    req.user.role !== 'admin'
  ) {
    return next(new AppError('You are not authorized to view this appointment.', 403));
  }

  sendSuccess(res, { appointment });
};

// @desc    Cancel appointment
// @route   PATCH /api/v1/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return next(new AppError('Appointment not found.', 404));

  if (appointment.patient.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to cancel this appointment.', 403));
  }

  if (['cancelled', 'completed'].includes(appointment.status)) {
    return next(new AppError(`Appointment is already ${appointment.status}.`, 400));
  }

  const appointmentTime = new Date(appointment.appointmentDate);
  if (appointmentTime < new Date() && req.user.role !== 'admin') {
    return next(new AppError('Cannot cancel past appointments.', 400));
  }

  appointment.status = 'cancelled';
  appointment.cancelReason = req.body.reason || 'Cancelled by user';
  appointment.cancelledBy = req.user.id;
  await appointment.save();

  sendSuccess(res, { appointment }, 'Appointment cancelled successfully');
};

// @desc    Update appointment status (Doctor/Admin)
// @route   PATCH /api/v1/appointments/:id/status
// @access  Private (Admin/Doctor)
exports.updateStatus = async (req, res, next) => {
  const { status, prescription } = req.body;
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return next(new AppError('Appointment not found.', 404));

  appointment.status = status;
  if (prescription) appointment.prescription = prescription;
  await appointment.save();

  sendSuccess(res, { appointment }, 'Appointment status updated');
};

// @desc    Get all appointments (Admin)
// @route   GET /api/v1/appointments
// @access  Private (Admin)
exports.getAllAppointments = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.doctor) filter.doctor = req.query.doctor;

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .populate('hospital', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  sendPaginated(res, appointments, getPagination(page, limit, total));
};
