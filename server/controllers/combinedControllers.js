'use strict';

// ───────────────────────────────────────────────────────────────────────
// PHARMACY CONTROLLER
// ───────────────────────────────────────────────────────────────────────

const Pharmacy = require('../models/Pharmacy');
const Ambulance = require('../models/Ambulance');
const Review = require('../models/Review');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated, getPagination } = require('../utils/apiResponse');

// Pharmacy
const pharmacyCtrl = {
  getAll: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const filter = { isApproved: true, isActive: true };
    if (req.query.city) filter['address.city'] = new RegExp(req.query.city, 'i');
    if (req.query.delivery) filter.homeDelivery = req.query.delivery === 'true';
    if (req.query.open24x7) filter.isOpen24x7 = req.query.open24x7 === 'true';

    const [pharmacies, total] = await Promise.all([
      Pharmacy.find(filter).sort({ isFeatured: -1, rating: -1 }).skip(skip).limit(limit).lean(),
      Pharmacy.countDocuments(filter),
    ]);
    sendPaginated(res, pharmacies, getPagination(page, limit, total));
  },

  getOne: async (req, res, next) => {
    const query = req.params.id.match(/^[0-9a-fA-F]{24}$/) ? { _id: req.params.id } : { slug: req.params.id };
    const pharmacy = await Pharmacy.findOne({ ...query, isApproved: true }).lean();
    if (!pharmacy) return next(new AppError('Pharmacy not found.', 404));
    sendSuccess(res, { pharmacy });
  },

  create: async (req, res, next) => {
    req.body.submittedBy = req.user.id;
    if (req.user.role === 'admin') req.body.isApproved = true;
    const pharmacy = await Pharmacy.create(req.body);
    sendSuccess(res, { pharmacy }, 'Pharmacy created', 201);
  },

  update: async (req, res, next) => {
    const pharmacy = await Pharmacy.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pharmacy) return next(new AppError('Pharmacy not found.', 404));
    sendSuccess(res, { pharmacy }, 'Pharmacy updated');
  },

  delete: async (req, res, next) => {
    await Pharmacy.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Pharmacy deleted');
  },

  getNearby: async (req, res, next) => {
    const { lat, lng, radius = 5 } = req.query;
    if (!lat || !lng) return next(new AppError('Provide lat and lng.', 400));
    const pharmacies = await Pharmacy.find({
      isApproved: true,
      isActive: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000,
        },
      },
    }).limit(20).lean();
    sendSuccess(res, { pharmacies, count: pharmacies.length });
  },
};

// Ambulance
const ambulanceCtrl = {
  getAll: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    const filter = { isApproved: true, isActive: true };
    if (req.query.city) filter['address.city'] = new RegExp(req.query.city, 'i');
    if (req.query.free) filter.freeService = req.query.free === 'true';
    if (req.query.available24x7) filter.isAvailable24x7 = req.query.available24x7 === 'true';

    const [ambulances, total] = await Promise.all([
      Ambulance.find(filter).sort({ isFeatured: -1 }).skip(skip).limit(limit).lean(),
      Ambulance.countDocuments(filter),
    ]);
    sendPaginated(res, ambulances, getPagination(page, limit, total));
  },

  getOne: async (req, res, next) => {
    const ambulance = await Ambulance.findById(req.params.id).lean();
    if (!ambulance) return next(new AppError('Ambulance service not found.', 404));
    sendSuccess(res, { ambulance });
  },

  create: async (req, res, next) => {
    req.body.submittedBy = req.user.id;
    if (req.user.role === 'admin') req.body.isApproved = true;
    const ambulance = await Ambulance.create(req.body);
    sendSuccess(res, { ambulance }, 'Ambulance service added', 201);
  },

  update: async (req, res, next) => {
    const ambulance = await Ambulance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ambulance) return next(new AppError('Not found.', 404));
    sendSuccess(res, { ambulance }, 'Updated successfully');
  },

  delete: async (req, res, next) => {
    await Ambulance.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Deleted');
  },
};

// Review
const reviewCtrl = {
  create: async (req, res, next) => {
    const { entityType, entityId, rating, comment, title, isAnonymous, aspects } = req.body;

    // Check for duplicate
    const existingFilter = { user: req.user.id, [`${entityType}`]: entityId };
    const existing = await Review.findOne(existingFilter);
    if (existing) return next(new AppError('You have already reviewed this.', 400));

    const reviewData = {
      user: req.user.id,
      entityType,
      [`${entityType}`]: entityId,
      rating,
      comment,
      title,
      isAnonymous,
      aspects,
    };

    const review = await Review.create(reviewData);
    await review.populate('user', 'name avatar');
    sendSuccess(res, { review }, 'Review submitted', 201);
  },

  getForEntity: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const filter = { [`${req.params.type}`]: req.params.id, isApproved: true };

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('user', 'name avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
    ]);
    sendPaginated(res, reviews, getPagination(page, limit, total));
  },

  delete: async (req, res, next) => {
    const review = await Review.findById(req.params.id);
    if (!review) return next(new AppError('Review not found.', 404));
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized.', 403));
    }
    await Review.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Review deleted');
  },
};

// Search
const searchCtrl = {
  globalSearch: async (req, res, next) => {
    const { q, type } = req.query;
    if (!q || q.length < 2) return next(new AppError('Search query must be at least 2 characters.', 400));

    const regex = new RegExp(q, 'i');
    const commonFilter = { isApproved: true, isActive: true };

    const searches = [];

    if (!type || type === 'hospital') {
      searches.push(
        Hospital.find({ ...commonFilter, $text: { $search: q } }, { score: { $meta: 'textScore' } })
          .sort({ score: { $meta: 'textScore' } })
          .select('name type address.city rating images')
          .limit(5)
          .lean()
          .then((r) => r.map((i) => ({ ...i, _type: 'hospital' })))
      );
    }

    if (!type || type === 'doctor') {
      searches.push(
        Doctor.find({ ...commonFilter, $text: { $search: q } }, { score: { $meta: 'textScore' } })
          .sort({ score: { $meta: 'textScore' } })
          .select('name specialization photo rating consultationFee')
          .populate('hospital', 'name address.city')
          .limit(5)
          .lean()
          .then((r) => r.map((i) => ({ ...i, _type: 'doctor' })))
      );
    }

    if (!type || type === 'pharmacy') {
      searches.push(
        Pharmacy.find({ ...commonFilter, name: regex })
          .select('name address.city rating')
          .limit(5)
          .lean()
          .then((r) => r.map((i) => ({ ...i, _type: 'pharmacy' })))
      );
    }

    if (!type || type === 'ambulance') {
      searches.push(
        Ambulance.find({ ...commonFilter, $or: [{ serviceName: regex }, { 'address.city': regex }] })
          .select('serviceName contact address.city')
          .limit(5)
          .lean()
          .then((r) => r.map((i) => ({ ...i, _type: 'ambulance' })))
      );
    }

    const results = await Promise.all(searches);
    const merged = results.flat().slice(0, 20);

    sendSuccess(res, { results: merged, total: merged.length, query: q });
  },
};

module.exports = { pharmacyCtrl, ambulanceCtrl, reviewCtrl, searchCtrl };
