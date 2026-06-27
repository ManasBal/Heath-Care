'use strict';

const Hospital = require('../models/Hospital');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated, getPagination } = require('../utils/apiResponse');

// @desc    Get all hospitals
// @route   GET /api/v1/hospitals
// @access  Public
exports.getHospitals = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const filter = { isApproved: true, isActive: true };

  if (req.query.city) filter['address.city'] = new RegExp(req.query.city, 'i');
  if (req.query.type) filter.type = req.query.type;
  if (req.query.emergency) filter.emergencyServices = req.query.emergency === 'true';
  if (req.query.ambulance) filter.ambulanceService = req.query.ambulance === 'true';
  if (req.query.bloodBank) filter.bloodBank = req.query.bloodBank === 'true';
  if (req.query.specialization) filter.specializations = { $in: [new RegExp(req.query.specialization, 'i')] };

  let sortBy = {};
  if (req.query.sort === 'rating') sortBy = { rating: -1 };
  else if (req.query.sort === 'name') sortBy = { name: 1 };
  else if (req.query.sort === 'beds') sortBy = { 'beds.available': -1 };
  else sortBy = { isFeatured: -1, rating: -1, createdAt: -1 };

  const [hospitals, total] = await Promise.all([
    Hospital.find(filter)
      .select('-__v')
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .lean(),
    Hospital.countDocuments(filter),
  ]);

  sendPaginated(res, hospitals, getPagination(page, limit, total), 'Hospitals fetched successfully');
};

// @desc    Get hospital by ID or slug
// @route   GET /api/v1/hospitals/:id
// @access  Public
exports.getHospital = async (req, res, next) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const hospital = await Hospital.findOne({ ...query, isApproved: true })
    .populate({ path: 'doctors', select: 'name specialization photo rating consultationFee isAvailable', match: { isApproved: true } })
    .lean();

  if (!hospital) {
    return next(new AppError('Hospital not found.', 404));
  }

  sendSuccess(res, { hospital });
};

// @desc    Create hospital
// @route   POST /api/v1/hospitals
// @access  Private (Admin/Hospital Manager)
exports.createHospital = async (req, res, next) => {
  req.body.submittedBy = req.user.id;
  if (req.user.role === 'admin') req.body.isApproved = true;

  const hospital = await Hospital.create(req.body);
  sendSuccess(res, { hospital }, 'Hospital created successfully', 201);
};

// @desc    Update hospital
// @route   PUT /api/v1/hospitals/:id
// @access  Private (Admin/Hospital Manager)
exports.updateHospital = async (req, res, next) => {
  let hospital = await Hospital.findById(req.params.id);

  if (!hospital) return next(new AppError('Hospital not found.', 404));

  if (req.user.role !== 'admin' && hospital.managedBy?.toString() !== req.user.id) {
    return next(new AppError('You are not authorized to update this hospital.', 403));
  }

  hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, { hospital }, 'Hospital updated successfully');
};

// @desc    Delete hospital
// @route   DELETE /api/v1/hospitals/:id
// @access  Private (Admin)
exports.deleteHospital = async (req, res, next) => {
  const hospital = await Hospital.findById(req.params.id);
  if (!hospital) return next(new AppError('Hospital not found.', 404));

  await Hospital.findByIdAndDelete(req.params.id);
  sendSuccess(res, null, 'Hospital deleted successfully');
};

// @desc    Get nearby hospitals
// @route   GET /api/v1/hospitals/nearby
// @access  Public
exports.getNearbyHospitals = async (req, res, next) => {
  const { lat, lng, radius = 10 } = req.query;

  if (!lat || !lng) {
    return next(new AppError('Please provide latitude and longitude.', 400));
  }

  const hospitals = await Hospital.find({
    isApproved: true,
    isActive: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: parseFloat(radius) * 1000,
      },
    },
  }).limit(20).lean();

  sendSuccess(res, { hospitals, count: hospitals.length });
};

// @desc    Update bed availability
// @route   PATCH /api/v1/hospitals/:id/beds
// @access  Private (Hospital Manager/Admin)
exports.updateBeds = async (req, res, next) => {
  const hospital = await Hospital.findByIdAndUpdate(
    req.params.id,
    { $set: { beds: req.body } },
    { new: true, runValidators: true }
  );

  if (!hospital) return next(new AppError('Hospital not found.', 404));

  sendSuccess(res, { beds: hospital.beds }, 'Bed availability updated');
};

// @desc    Get hospital stats (Admin)
// @route   GET /api/v1/hospitals/stats
// @access  Private (Admin)
exports.getHospitalStats = async (req, res, next) => {
  const stats = await Hospital.aggregate([
    { $group: { _id: '$type', count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
  ]);

  const totals = await Hospital.aggregate([
    { $match: { isApproved: true } },
    {
      $group: {
        _id: null,
        totalBeds: { $sum: '$beds.total' },
        availableBeds: { $sum: '$beds.available' },
        totalICU: { $sum: '$beds.icu' },
        availableICU: { $sum: '$beds.icuAvailable' },
      },
    },
  ]);

  sendSuccess(res, { stats, totals: totals[0] });
};
