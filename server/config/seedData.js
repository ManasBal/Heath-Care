'use strict';

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const Pharmacy = require('../models/Pharmacy');
const Ambulance = require('../models/Ambulance');
const EmergencyContact = require('../models/EmergencyContact');

const connectDB = require('./database');
const logger = require('../utils/logger');

const seed = async () => {
  await connectDB();
  logger.info('🌱 Starting database seed...');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Hospital.deleteMany({}),
    Doctor.deleteMany({}),
    Pharmacy.deleteMany({}),
    Ambulance.deleteMany({}),
    EmergencyContact.deleteMany({}),
  ]);
  logger.info('🗑️  Cleared existing data');

  // Create admin user
  const admin = await User.create({
    name: 'System Admin',
    email: process.env.ADMIN_EMAIL || 'admin@smarthealthcarehub.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'admin',
    isEmailVerified: true,
    isActive: true,
  });
  logger.info(`✅ Admin created: ${admin.email}`);

  // Create test users
  const testUser = await User.create({
    name: 'Test Patient',
    email: 'patient@test.com',
    password: 'Test@12345',
    role: 'user',
    isEmailVerified: true,
    phone: '+919876543210',
    gender: 'male',
    bloodGroup: 'O+',
  });

  // Seed Hospitals
  const hospitals = await Hospital.create([
    {
      name: 'City General Hospital',
      type: 'government',
      description: 'Premier government hospital providing quality healthcare to all citizens.',
      address: { street: '1 Hospital Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      location: { type: 'Point', coordinates: [72.8777, 19.0760] },
      contact: { phone: ['022-12345678', '022-87654321'], emergency: '022-11111111', email: 'info@cityhospital.gov.in' },
      beds: { total: 500, available: 120, icu: 50, icuAvailable: 15, emergency: 30 },
      services: ['Emergency', 'Surgery', 'ICU', 'Cardiology', 'Neurology', 'Orthopedics'],
      specializations: ['Cardiology', 'Neurology', 'Orthopedics', 'General Surgery'],
      facilities: ['24/7 Emergency', 'Blood Bank', 'Pharmacy', 'Radiology', 'Pathology'],
      emergencyServices: true,
      ambulanceService: true,
      bloodBank: true,
      pharmacy: true,
      isApproved: true,
      isActive: true,
      isFeatured: true,
      rating: 4.2,
      numReviews: 128,
      timings: { mondayToFriday: '8:00 AM - 8:00 PM', saturday: '9:00 AM - 5:00 PM', sunday: 'Emergency Only', emergency: '24/7' },
      submittedBy: admin._id,
    },
    {
      name: 'Apollo Multispecialty Hospital',
      type: 'private',
      description: 'World-class multispecialty hospital with cutting-edge technology.',
      address: { street: '25 Healthcare Avenue', city: 'Mumbai', state: 'Maharashtra', pincode: '400070' },
      location: { type: 'Point', coordinates: [72.8856, 19.1136] },
      contact: { phone: ['022-66667777'], emergency: '022-66660000', email: 'info@apollo-mumbai.com', website: 'https://apollohospitals.com' },
      beds: { total: 350, available: 85, icu: 40, icuAvailable: 12 },
      services: ['Cardiac Surgery', 'Neurosurgery', 'Organ Transplant', 'Cancer Care', 'Robotic Surgery'],
      specializations: ['Cardiology', 'Oncology', 'Neurosurgery', 'Transplant Surgery'],
      facilities: ['NABH Accredited', 'Robotic Surgery', 'PET Scan', 'NICU', 'Day Care'],
      emergencyServices: true,
      ambulanceService: true,
      bloodBank: true,
      isApproved: true,
      isActive: true,
      isFeatured: true,
      rating: 4.6,
      numReviews: 312,
      timings: { mondayToFriday: '24/7', saturday: '24/7', sunday: '24/7', emergency: '24/7' },
      isOpen24x7: true,
      submittedBy: admin._id,
    },
    {
      name: 'Lilavati Hospital',
      type: 'private',
      description: 'Leading private hospital known for excellence in patient care.',
      address: { street: 'A-791 Bandra Reclamation', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
      location: { type: 'Point', coordinates: [72.8287, 19.0596] },
      contact: { phone: ['022-26751000'], emergency: '022-26751111' },
      beds: { total: 320, available: 67, icu: 35, icuAvailable: 8 },
      services: ['Cardiology', 'Orthopedics', 'Neurology', 'IVF', 'Nephrology'],
      specializations: ['Cardiology', 'Orthopedics', 'IVF', 'Nephrology'],
      emergencyServices: true,
      isApproved: true,
      isActive: true,
      rating: 4.4,
      numReviews: 205,
      submittedBy: admin._id,
    },
  ]);
  logger.info(`✅ ${hospitals.length} hospitals seeded`);

  // Seed Doctors
  const doctors = await Doctor.create([
    {
      name: 'Dr. Priya Sharma',
      email: 'priya.sharma@cityhospital.gov.in',
      phone: '+919876000001',
      specialization: 'Cardiologist',
      experience: 15,
      consultationFee: 800,
      onlineConsultationFee: 500,
      acceptsOnlineConsultation: true,
      about: 'Senior Cardiologist with 15 years of experience in interventional cardiology. Specializes in complex cardiac procedures.',
      qualifications: [
        { degree: 'MBBS', institution: 'KEM Hospital Mumbai', year: 2002 },
        { degree: 'MD (Medicine)', institution: 'AIIMS New Delhi', year: 2006 },
        { degree: 'DM (Cardiology)', institution: 'AIIMS New Delhi', year: 2009 },
      ],
      hospital: hospitals[0]._id,
      languages: ['English', 'Hindi', 'Marathi'],
      isAvailable: true,
      isApproved: true,
      isActive: true,
      isFeatured: true,
      rating: 4.8,
      numReviews: 96,
      timeSlots: [
        { day: 'Monday', startTime: '09:00', endTime: '13:00', maxPatients: 20, isAvailable: true },
        { day: 'Wednesday', startTime: '09:00', endTime: '13:00', maxPatients: 20, isAvailable: true },
        { day: 'Friday', startTime: '14:00', endTime: '18:00', maxPatients: 20, isAvailable: true },
      ],
      'address.city': 'Mumbai',
      submittedBy: admin._id,
    },
    {
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh.kumar@apollo.com',
      phone: '+919876000002',
      specialization: 'Neurologist',
      experience: 12,
      consultationFee: 1200,
      about: 'Expert Neurologist specializing in stroke management and epilepsy treatment.',
      qualifications: [
        { degree: 'MBBS', institution: 'Grant Medical College', year: 2005 },
        { degree: 'MD (Neurology)', institution: 'NIMHANS Bangalore', year: 2012 },
      ],
      hospital: hospitals[1]._id,
      languages: ['English', 'Hindi'],
      isAvailable: true,
      isApproved: true,
      isActive: true,
      rating: 4.5,
      numReviews: 74,
      timeSlots: [
        { day: 'Tuesday', startTime: '10:00', endTime: '14:00', maxPatients: 15, isAvailable: true },
        { day: 'Thursday', startTime: '10:00', endTime: '14:00', maxPatients: 15, isAvailable: true },
        { day: 'Saturday', startTime: '09:00', endTime: '12:00', maxPatients: 10, isAvailable: true },
      ],
      'address.city': 'Mumbai',
      submittedBy: admin._id,
    },
    {
      name: 'Dr. Meera Patel',
      email: 'meera.patel@lilavati.com',
      phone: '+919876000003',
      specialization: 'Gynecologist',
      experience: 18,
      consultationFee: 600,
      onlineConsultationFee: 400,
      acceptsOnlineConsultation: true,
      about: 'Renowned Gynecologist and Obstetrician with expertise in high-risk pregnancies and minimally invasive surgery.',
      qualifications: [
        { degree: 'MBBS', institution: 'Seth GS Medical College', year: 2000 },
        { degree: 'MS (OBG)', institution: 'KEM Hospital', year: 2005 },
      ],
      hospital: hospitals[2]._id,
      languages: ['English', 'Hindi', 'Gujarati', 'Marathi'],
      isAvailable: true,
      isApproved: true,
      isActive: true,
      isFeatured: true,
      rating: 4.9,
      numReviews: 187,
      timeSlots: [
        { day: 'Monday', startTime: '08:00', endTime: '12:00', maxPatients: 25, isAvailable: true },
        { day: 'Wednesday', startTime: '14:00', endTime: '18:00', maxPatients: 25, isAvailable: true },
        { day: 'Friday', startTime: '08:00', endTime: '12:00', maxPatients: 25, isAvailable: true },
        { day: 'Saturday', startTime: '10:00', endTime: '13:00', maxPatients: 15, isAvailable: true },
      ],
      'address.city': 'Mumbai',
      submittedBy: admin._id,
    },
    {
      name: 'Dr. Arjun Singh',
      email: 'arjun.singh@apollo.com',
      phone: '+919876000004',
      specialization: 'Orthopedic Surgeon',
      experience: 10,
      consultationFee: 1000,
      about: 'Orthopedic Surgeon specializing in joint replacement and sports medicine.',
      qualifications: [
        { degree: 'MBBS', institution: 'AIIMS New Delhi', year: 2008 },
        { degree: 'MS (Orthopedics)', institution: 'AIIMS New Delhi', year: 2013 },
      ],
      hospital: hospitals[1]._id,
      languages: ['English', 'Hindi', 'Punjabi'],
      isAvailable: true,
      isApproved: true,
      isActive: true,
      rating: 4.3,
      numReviews: 52,
      timeSlots: [
        { day: 'Monday', startTime: '14:00', endTime: '18:00', maxPatients: 20, isAvailable: true },
        { day: 'Thursday', startTime: '09:00', endTime: '13:00', maxPatients: 20, isAvailable: true },
      ],
      'address.city': 'Mumbai',
      submittedBy: admin._id,
    },
  ]);
  logger.info(`✅ ${doctors.length} doctors seeded`);

  // Seed Pharmacies
  const pharmacies = await Pharmacy.create([
    {
      name: 'MedPlus Pharmacy',
      address: { street: '12 Market Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      location: { type: 'Point', coordinates: [72.8800, 19.0760] },
      contact: { phone: ['022-44556677'], email: 'info@medplus.com' },
      timings: { weekdays: '8:00 AM - 10:00 PM', saturday: '8:00 AM - 8:00 PM', sunday: '10:00 AM - 6:00 PM' },
      homeDelivery: true,
      deliveryRadius: 5,
      onlineOrderAccepted: true,
      services: ['Home Delivery', 'Online Orders', 'Generic Medicines', 'Healthcare Products'],
      isApproved: true,
      isActive: true,
      isFeatured: true,
      rating: 4.3,
      numReviews: 89,
      submittedBy: admin._id,
    },
    {
      name: 'Apollo Pharmacy',
      address: { street: 'Near Apollo Hospital, Healthcare Avenue', city: 'Mumbai', state: 'Maharashtra', pincode: '400070' },
      location: { type: 'Point', coordinates: [72.8860, 19.1140] },
      contact: { phone: ['022-55667788'], website: 'https://apollopharmacy.in' },
      timings: { weekdays: '24 Hours', saturday: '24 Hours', sunday: '24 Hours' },
      isOpen24x7: true,
      homeDelivery: true,
      deliveryRadius: 10,
      onlineOrderAccepted: true,
      services: ['24/7 Service', 'Home Delivery', 'Online Orders', 'Healthcare Products', 'Diagnostics'],
      isApproved: true,
      isActive: true,
      rating: 4.5,
      numReviews: 156,
      submittedBy: admin._id,
    },
    {
      name: 'Jan Aushadhi Kendra',
      address: { street: '5 Government Colony', city: 'Mumbai', state: 'Maharashtra', pincode: '400020' },
      location: { type: 'Point', coordinates: [72.8700, 19.0500] },
      contact: { phone: ['022-33445566'] },
      timings: { weekdays: '9:00 AM - 6:00 PM', saturday: '9:00 AM - 2:00 PM', sunday: 'Closed' },
      homeDelivery: false,
      services: ['Generic Medicines', 'Government Schemes', 'Subsidized Medicines'],
      isApproved: true,
      isActive: true,
      rating: 4.0,
      numReviews: 43,
      submittedBy: admin._id,
    },
  ]);
  logger.info(`✅ ${pharmacies.length} pharmacies seeded`);

  // Seed Ambulances
  const ambulances = await Ambulance.create([
    {
      serviceName: 'MHADA Emergency Ambulance',
      providerType: 'government',
      contact: { phone: ['108', '022-12340001'] },
      address: { city: 'Mumbai', state: 'Maharashtra' },
      location: { type: 'Point', coordinates: [72.8777, 19.0760] },
      ambulanceTypes: [
        { type: 'basic', count: 20, available: 15, pricePerKm: 0 },
        { type: 'advanced', count: 10, available: 8, pricePerKm: 0 },
        { type: 'icu', count: 5, available: 3, pricePerKm: 0 },
      ],
      isAvailable24x7: true,
      freeService: true,
      averageResponseTime: '10-15 minutes',
      serviceArea: ['Mumbai', 'Thane', 'Navi Mumbai'],
      isApproved: true,
      isActive: true,
      isFeatured: true,
      description: 'Government free ambulance service available 24/7. Call 108 for immediate response.',
      submittedBy: admin._id,
    },
    {
      serviceName: 'Apollo Emergency Services',
      providerType: 'hospital',
      contact: { phone: ['022-66660000', '+919876543210'], whatsapp: '+919876543210' },
      address: { city: 'Mumbai', state: 'Maharashtra' },
      hospital: hospitals[1]._id,
      ambulanceTypes: [
        { type: 'advanced', count: 8, available: 6, pricePerKm: 25 },
        { type: 'icu', count: 4, available: 3, pricePerKm: 50 },
        { type: 'neonatal', count: 2, available: 1, pricePerKm: 75 },
      ],
      isAvailable24x7: true,
      freeService: false,
      averageResponseTime: '8-12 minutes',
      serviceArea: ['Mumbai', 'Thane'],
      isApproved: true,
      isActive: true,
      description: 'Advanced life support ambulances with trained paramedics.',
      submittedBy: admin._id,
    },
  ]);
  logger.info(`✅ ${ambulances.length} ambulances seeded`);

  // Seed Emergency Contacts
  await EmergencyContact.create([
    { name: 'National Ambulance', number: '108', type: 'ambulance', isNational: true, order: 1, description: 'Free government ambulance service' },
    { name: 'Police Emergency', number: '100', type: 'police', isNational: true, order: 2 },
    { name: 'Fire Brigade', number: '101', type: 'fire', isNational: true, order: 3 },
    { name: 'National Emergency', number: '112', type: 'other', isNational: true, order: 4, description: 'Unified emergency number' },
    { name: 'Women Helpline', number: '1091', type: 'women_helpline', isNational: true, order: 5 },
    { name: 'Child Helpline', number: '1098', type: 'child_helpline', isNational: true, order: 6 },
    { name: 'Disaster Management', number: '1070', type: 'disaster', isNational: true, order: 7 },
    { name: 'NDRF Helpline', number: '011-24363260', type: 'disaster', isNational: true, order: 8 },
    { name: 'Mumbai City Hospital Emergency', number: '022-12345678', type: 'hospital', city: 'Mumbai', order: 9 },
  ]);
  logger.info('✅ Emergency contacts seeded');

  logger.info('🎉 Database seeded successfully!');
  logger.info('='.repeat(50));
  logger.info(`Admin Email: ${admin.email}`);
  logger.info(`Admin Password: ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);
  logger.info(`Test User: patient@test.com / Test@12345`);
  logger.info('='.repeat(50));

  process.exit(0);
};

seed().catch((err) => {
  logger.error('Seed failed:', err);
  process.exit(1);
});
