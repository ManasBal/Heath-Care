'use strict';

const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated, getPagination } = require('../utils/apiResponse');

// @desc    Get all doctors
// @route   GET /api/v1/doctors
// @access  Public
exports.getDoctors = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const filter = { isApproved: true, isActive: true };

  if (req.query.specialization) filter.specialization = new RegExp(req.query.specialization, 'i');
  if (req.query.hospital) filter.hospital = req.query.hospital;
  if (req.query.available) filter.isAvailable = req.query.available === 'true';
  if (req.query.online) filter.acceptsOnlineConsultation = req.query.online === 'true';
  if (req.query.city) filter['address.city'] = new RegExp(req.query.city, 'i');

  if (req.query.minFee || req.query.maxFee) {
    filter.consultationFee = {};
    if (req.query.minFee) filter.consultationFee.$gte = parseInt(req.query.minFee);
    if (req.query.maxFee) filter.consultationFee.$lte = parseInt(req.query.maxFee);
  }

  let sortBy = {};
  if (req.query.sort === 'rating') sortBy = { rating: -1 };
  else if (req.query.sort === 'experience') sortBy = { experience: -1 };
  else if (req.query.sort === 'fee_asc') sortBy = { consultationFee: 1 };
  else if (req.query.sort === 'fee_desc') sortBy = { consultationFee: -1 };
  else sortBy = { isFeatured: -1, rating: -1 };

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .select('-__v')
      .populate('hospital', 'name address.city')
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .lean(),
    Doctor.countDocuments(filter),
  ]);

  sendPaginated(res, doctors, getPagination(page, limit, total), 'Doctors fetched successfully');
};

// @desc    Get doctor by ID or slug
// @route   GET /api/v1/doctors/:id
// @access  Public
exports.getDoctor = async (req, res, next) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const doctor = await Doctor.findOne({ ...query, isApproved: true })
    .populate('hospital', 'name address contact')
    .lean();

  if (!doctor) {
    return next(new AppError('Doctor not found.', 404));
  }

  sendSuccess(res, { doctor });
};

// @desc    Create doctor
// @route   POST /api/v1/doctors
// @access  Private (Admin/Doctor)
exports.createDoctor = async (req, res, next) => {
  req.body.submittedBy = req.user.id;
  if (req.user.role === 'admin') req.body.isApproved = true;

  const doctor = await Doctor.create(req.body);
  sendSuccess(res, { doctor }, 'Doctor profile created successfully', 201);
};

// @desc    Update doctor
// @route   PUT /api/v1/doctors/:id
// @access  Private (Admin/Doctor)
exports.updateDoctor = async (req, res, next) => {
  let doctor = await Doctor.findById(req.params.id);
  if (!doctor) return next(new AppError('Doctor not found.', 404));

  if (req.user.role !== 'admin' && doctor.user?.toString() !== req.user.id) {
    return next(new AppError('You are not authorized to update this profile.', 403));
  }

  doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  sendSuccess(res, { doctor }, 'Doctor updated successfully');
};

// @desc    Delete doctor
// @route   DELETE /api/v1/doctors/:id
// @access  Private (Admin)
exports.deleteDoctor = async (req, res, next) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) return next(new AppError('Doctor not found.', 404));
  sendSuccess(res, null, 'Doctor deleted successfully');
};

// @desc    Get doctor time slots
// @route   GET /api/v1/doctors/:id/slots
// @access  Public
exports.getDoctorSlots = async (req, res, next) => {
  const { date } = req.query;
  if (!date) return next(new AppError('Please provide a date.', 400));

  const doctor = await Doctor.findById(req.params.id).select('timeSlots');
  if (!doctor) return next(new AppError('Doctor not found.', 404));

  const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
  const daySlots = doctor.timeSlots.find((s) => s.day === dayName);

  if (!daySlots || !daySlots.isAvailable) {
    return sendSuccess(res, { slots: [], date, day: dayName, message: 'Not available on this day' });
  }

  // Get booked appointments for this date
  const bookedSlots = await Appointment.find({
    doctor: req.params.id,
    appointmentDate: {
      $gte: new Date(date),
      $lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000),
    },
    status: { $nin: ['cancelled'] },
  }).select('timeSlot');

  const bookedTimes = bookedSlots.map((a) => a.timeSlot);

  // Generate slots from startTime to endTime in 30-min intervals
  const slots = [];
  const [startH, startM] = daySlots.startTime.split(':').map(Number);
  const [endH, endM] = daySlots.endTime.split(':').map(Number);
  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current < end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const displayTime = `${h > 12 ? h - 12 : h}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;

    slots.push({
      time: timeStr,
      displayTime,
      isBooked: bookedTimes.includes(timeStr),
    });
    current += 30;
  }

  sendSuccess(res, { slots, date, day: dayName });
};

// @desc    Get specializations list
// @route   GET /api/v1/doctors/specializations
// @access  Public
exports.getSpecializations = async (req, res, next) => {
  const specializations = await Doctor.distinct('specialization', { isApproved: true });
  sendSuccess(res, { specializations });
};
