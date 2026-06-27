'use strict';

const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const Pharmacy = require('../models/Pharmacy');
const Ambulance = require('../models/Ambulance');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const Contribution = require('../models/Contribution');
const EmergencyContact = require('../models/EmergencyContact');
const AppError = require('../utils/AppError');
const { sendSuccess, sendPaginated, getPagination } = require('../utils/apiResponse');

// ─── ADMIN CONTROLLER ─────────────────────────────────────────────────
const adminCtrl = {
  // Dashboard stats
  getDashboardStats: async (req, res, next) => {
    const [
      totalUsers,
      totalHospitals,
      totalDoctors,
      totalPharmacies,
      totalAmbulances,
      totalAppointments,
      totalReviews,
      pendingContributions,
      recentAppointments,
      appointmentsByStatus,
      usersByRole,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Hospital.countDocuments({ isApproved: true }),
      Doctor.countDocuments({ isApproved: true }),
      Pharmacy.countDocuments({ isApproved: true }),
      Ambulance.countDocuments({ isApproved: true }),
      Appointment.countDocuments(),
      Review.countDocuments(),
      Contribution.countDocuments({ status: 'pending' }),
      Appointment.find().sort({ createdAt: -1 }).limit(5)
        .populate('patient', 'name').populate('doctor', 'name specialization').lean(),
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt').lean(),
    ]);

    // Monthly appointment data for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyAppointments = await Appointment.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    sendSuccess(res, {
      stats: {
        totalUsers,
        totalHospitals,
        totalDoctors,
        totalPharmacies,
        totalAmbulances,
        totalAppointments,
        totalReviews,
        pendingContributions,
      },
      charts: {
        appointmentsByStatus,
        usersByRole,
        monthlyAppointments,
      },
      recentAppointments,
      recentUsers,
    });
  },

  // User management
  getUsers: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) filter.$or = [
      { name: new RegExp(req.query.search, 'i') },
      { email: new RegExp(req.query.search, 'i') },
    ];

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    sendPaginated(res, users, getPagination(page, limit, total));
  },

  updateUser: async (req, res, next) => {
    const { isActive, isBanned, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive, isBanned, role },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) return next(new AppError('User not found.', 404));
    sendSuccess(res, { user }, 'User updated');
  },

  deleteUser: async (req, res, next) => {
    await User.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'User deleted');
  },

  // Approval
  approveEntity: async (req, res, next) => {
    const { type, id } = req.params;
    const { action } = req.body; // 'approve' | 'reject'

    const ModelMap = { hospital: Hospital, doctor: Doctor, pharmacy: Pharmacy, ambulance: Ambulance };
    const Model = ModelMap[type];
    if (!Model) return next(new AppError('Invalid entity type.', 400));

    const entity = await Model.findByIdAndUpdate(
      id,
      { isApproved: action === 'approve' },
      { new: true }
    );
    if (!entity) return next(new AppError('Entity not found.', 404));
    sendSuccess(res, { entity }, `${type} ${action}d successfully`);
  },

  // Contributions management
  getContributions: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;

    const [contributions, total] = await Promise.all([
      Contribution.find(filter)
        .populate('submittedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Contribution.countDocuments(filter),
    ]);
    sendPaginated(res, contributions, getPagination(page, limit, total));
  },

  reviewContribution: async (req, res, next) => {
    const { status, adminNote } = req.body;
    const contribution = await Contribution.findById(req.params.id);
    if (!contribution) return next(new AppError('Contribution not found.', 404));

    contribution.status = status;
    contribution.adminNote = adminNote;
    contribution.reviewedBy = req.user.id;
    contribution.reviewedAt = new Date();

    if (status === 'approved') {
      const ModelMap = { hospital: Hospital, doctor: Doctor, pharmacy: Pharmacy, ambulance: Ambulance };
      const Model = ModelMap[contribution.type];
     if (Model) {

  const data = { ...contribution.data };
  if (contribution.type === 'hospital') {
    delete data.location;
  }
  // Remove invalid location if coordinates are missing
  if (
    data.location &&
    (
      !Array.isArray(data.location.coordinates) ||
      data.location.coordinates.length !== 2
    )
  ) {
    delete data.location;
  }

  console.log("DATA GOING TO DB:");
  console.log(JSON.stringify(data, null, 2));

   const created = await Model.create({
  ...data,
  location: undefined,
  isApproved: true,
  submittedBy: contribution.submittedBy,
});
  contribution.createdEntityId = created._id;
}
    }

    await contribution.save();
    sendSuccess(res, { contribution }, `Contribution ${status}`);
  },

  // Emergency contacts
  getEmergencyContacts: async (req, res, next) => {
    const contacts = await EmergencyContact.find({ isActive: true }).sort({ order: 1 }).lean();
    sendSuccess(res, { contacts });
  },

  createEmergencyContact: async (req, res, next) => {
    const contact = await EmergencyContact.create(req.body);
    sendSuccess(res, { contact }, 'Emergency contact added', 201);
  },

  updateEmergencyContact: async (req, res, next) => {
    const contact = await EmergencyContact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contact) return next(new AppError('Contact not found.', 404));
    sendSuccess(res, { contact }, 'Updated');
  },

  deleteEmergencyContact: async (req, res, next) => {
    await EmergencyContact.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Deleted');
  },

  // Review management
  getReviews: async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments(),
    ]);
    sendPaginated(res, reviews, getPagination(page, limit, total));
  },

  deleteReview: async (req, res, next) => {
    await Review.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Review deleted');
  },
};

// ─── CHATBOT CONTROLLER ───────────────────────────────────────────────
const OpenAI = require('openai');

const chatbotCtrl = {
  chat: async (req, res, next) => {
    const { message, history = [] } = req.body;

    if (!message) return next(new AppError('Message is required.', 400));

     const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:5173",
    "X-Title": "Smart Healthcare Hub",
  },
});

    const systemPrompt = `You are HealthBot, an AI assistant for Smart Healthcare Hub — a healthcare platform serving patients in India. You help users with:
1. Finding the right hospital based on their condition or location
2. Recommending appropriate doctor specializations for symptoms
3. Explaining how to book appointments on the platform
4. Answering general health FAQs
5. Providing emergency guidance (always urge calling 108 for medical emergencies)
6. Information about pharmacies, medicines, and healthcare services

Important rules:
- Always recommend consulting a real doctor for diagnosis and treatment
- Never provide specific medical diagnoses
- For emergencies, always say "Call 108 immediately" in bold
- Keep responses concise, warm, and helpful
- If asked about specific doctors/hospitals, say you can search the platform
- Respond in the same language as the user (Hindi or English)`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-10),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model:'meta-llama/llama-3-8b-instruct',
      messages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || 'I apologize, I could not process your request.';

    sendSuccess(res, {
      reply,
      usage: completion.usage,
    });
  },
};

// ─── EMERGENCY CONTROLLER ─────────────────────────────────────────────
const emergencyCtrl = {
  getContacts: async (req, res, next) => {
    const contacts = await EmergencyContact.find({ isActive: true }).sort({ order: 1 }).lean();
    sendSuccess(res, { contacts });
  },

  requestAmbulance: async (req, res, next) => {
    const { location, contactPhone, notes } = req.body;
    // In production this would integrate with actual ambulance dispatch
    // For now, return emergency contacts
    const ambulanceContacts = await EmergencyContact.find({ type: 'ambulance', isActive: true }).lean();
    sendSuccess(res, {
      ambulanceContacts,
      message: 'Please call one of these numbers immediately. Help is on the way.',
      requestId: `EMR-${Date.now()}`,
    });
  },
};

// ─── USER CONTROLLER ─────────────────────────────────────────────────
const userCtrl = {
  updateProfile: async (req, res, next) => {
    const { name, phone, address, dateOfBirth, gender, bloodGroup, medicalHistory, allergies, emergencyContact } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, address, dateOfBirth, gender, bloodGroup, medicalHistory, allergies, emergencyContact },
      { new: true, runValidators: true }
    ).select('-password');
    sendSuccess(res, { user }, 'Profile updated');
  },

  uploadAvatar: async (req, res, next) => {
    if (!req.file) return next(new AppError('Please upload an image.', 400));
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: { public_id: req.file.public_id, url: req.file.path } },
      { new: true }
    ).select('-password');
    sendSuccess(res, { user }, 'Avatar updated');
  },

  deactivateAccount: async (req, res, next) => {
    await User.findByIdAndUpdate(req.user.id, { isActive: false });
    res.cookie('jwt', 'loggedout', { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
    sendSuccess(res, null, 'Account deactivated');
  },
};

// ─── CONTRIBUTION CONTROLLER ─────────────────────────────────────────
const contributionCtrl = {
  submit: async (req, res, next) => {
    const contribution = await Contribution.create({
      submittedBy: req.user.id,
      type: req.body.type,
      data: req.body.data,
    });
    sendSuccess(res, { contribution }, 'Contribution submitted for review', 201);
  },

  getMyContributions: async (req, res, next) => {
    const contributions = await Contribution.find({ submittedBy: req.user.id })
      .sort({ createdAt: -1 }).lean();
    sendSuccess(res, { contributions });
  },
};

module.exports = { adminCtrl, chatbotCtrl, emergencyCtrl, userCtrl, contributionCtrl };
